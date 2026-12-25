// Penulis XLSX mandiri tanpa dependensi pihak ketiga. Menghasilkan zip OOXML
// minimal (inline string, bukan sharedStrings) yang dibuka Excel, LibreOffice,
// dan pembaca spreadsheet lain. Modul bebas React: aman dimuat di Node polos.
import { buildExportTable } from './grid-export.js';

const MAX_ROWS = 1048576;
const MAX_COLS = 16384;
const CELL_TEXT_MAX = 32767; // batas panjang isi sel menurut spec Excel
const DATE_NUMFMT = 164; // numFmtId kustom untuk formatCode yyyy-mm-dd

const XML_HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const NS_MAIN = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
const NS_REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const NS_PKG_REL = 'http://schemas.openxmlformats.org/package/2006/relationships';
const XLSX_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

const encoder = new TextEncoder();

const escXml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escAttr = (s) => escXml(s).replace(/"/g, '&quot;');

// Buang karakter ilegal XML 1.0 dan perbaiki surrogate yang tidak berpasangan;
// sekaligus potong ke batas sel. Dikerjakan per karakter agar pasangan
// surrogate tidak terpotong di tengah.
function cleanText(value, max = CELL_TEXT_MAX) {
  const s = String(value);
  let out = '';
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    if (c >= 0xd800 && c <= 0xdbff) {
      const n = s.charCodeAt(i + 1);
      if (n >= 0xdc00 && n <= 0xdfff) {
        if (out.length + 2 > max) break;
        out += s[i] + s[i + 1];
        i++;
      } else out += '�';
      continue;
    }
    if (c >= 0xdc00 && c <= 0xdfff) { out += '�'; continue; }
    if (out.length >= max) break;
    if (c === 0x9 || c === 0xa || c === 0xd || (c >= 0x20 && c !== 0xfffe && c !== 0xffff)) out += s[i];
  }
  return out;
}

// Nama sheet melarang []:*?/\\, maksimal 31 karakter, tak boleh diawali/diakhiri
// apostrof, dan tak boleh kosong.
function cleanSheetName(name) {
  const s = cleanText(name ?? '')
    .replace(/[[\]:*?/\\]/g, '')
    .trim()
    .slice(0, 31)
    .replace(/^['\s]+|['\s]+$/g, ''); // setelah dipotong, karena potongan bisa berakhir di apostrof
  return s || 'Sheet1';
}

function colLetter(index) {
  let s = '';
  for (let i = index + 1; i > 0; i = Math.floor((i - 1) / 26)) {
    s = String.fromCharCode(65 + ((i - 1) % 26)) + s;
  }
  return s;
}

// Lebar kolom Excel dihitung dalam satuan karakter; lebar Grid dalam piksel
// dikonversi dengan perkiraan digit Calibri 11 (~7px + padding 5px).
function excelWidth(px) {
  const w = Math.max(1, ((Number(px) || 120) - 5) / 7);
  return Math.min(255, Math.round(w * 100) / 100);
}

// Serial tanggal Excel = hari sejak 1899-12-30 UTC. Memakai komponen kalender
// lokal Date (bukan epoch) supaya tengah malam lokal tidak bergeser sehari.
function serialFromDate(d) {
  return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes(), d.getSeconds(), d.getMilliseconds()) / 86400000 + 25569;
}

function serialFromYMD(y, m, d) {
  const t = Date.UTC(y, m - 1, d);
  const check = new Date(t);
  if (check.getUTCFullYear() !== y || check.getUTCMonth() !== m - 1 || check.getUTCDate() !== d) return null;
  return t / 86400000 + 25569;
}

// Klasifikasi nilai sel menurut tipe nilai (bukan teks tampilan) supaya angka
// tetap angka dan teks yang tampak seperti rumus/angka tetap string inline.
function cellKind(cell, colType) {
  const v = cell.value;
  if (typeof v === 'boolean') return 'b';
  if (typeof v === 'number') return Number.isFinite(v) ? 'n' : 't';
  if (v instanceof Date) return Number.isNaN(v.getTime()) ? 't' : 'd';
  if (typeof v === 'string' && colType === 'date' && /^\d{4}-\d{2}-\d{2}$/.test(v)) return 's';
  return 't';
}

// Registri xf: gaya sel dibuat sekali per kombinasi (tebal, format angka,
// indentasi pohon, perataan kolom) agar styles.xml tetap kecil.
function makeStyles() {
  const xfs = [{ font: 0, numFmt: 0, indent: 0, align: null }];
  const ids = new Map([['0|0|0|', 0]]);
  return {
    xfs,
    get({ bold = false, numFmt = 0, indent = 0, align = null }) {
      const key = `${bold ? 1 : 0}|${numFmt}|${indent}|${align || ''}`;
      let id = ids.get(key);
      if (id == null) {
        id = xfs.length;
        ids.set(key, id);
        xfs.push({ font: bold ? 1 : 0, numFmt, indent, align });
      }
      return id;
    },
  };
}

function stylesXml(xfs) {
  const cellXfs = xfs.map((x) => {
    const align = x.align || x.indent
      ? `<alignment${x.align ? ` horizontal="${x.align}"` : ''}${x.indent ? ` indent="${x.indent}"` : ''}/>`
      : '';
    return `<xf numFmtId="${x.numFmt}" fontId="${x.font}" fillId="0" borderId="0" xfId="0"` +
      `${x.numFmt ? ' applyNumberFormat="1"' : ''}${x.font ? ' applyFont="1"' : ''}${align ? ' applyAlignment="1"' : ''}>${align}</xf>`;
  });
  return `${XML_HEAD}<styleSheet xmlns="${NS_MAIN}">` +
    `<numFmts count="1"><numFmt numFmtId="${DATE_NUMFMT}" formatCode="yyyy\\-mm\\-dd"/></numFmts>` +
    '<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts>' +
    '<fills count="2"><fill><patternFill/></fill><fill><patternFill patternType="gray125"/></fill></fills>' +
    '<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>' +
    '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
    `<cellXfs count="${xfs.length}">${cellXfs.join('')}</cellXfs>` +
    '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>' +
    '</styleSheet>';
}

function inlineStr(ref, xfId, text) {
  // Excel membaca _xHHHH_ sebagai kode karakter; garis bawah awalnya di-escape.
  const clean = cleanText(text).replace(/_(?=x[0-9A-Fa-f]{4}_)/g, '_x005F_');
  const preserve = clean !== clean.trim() ? ' xml:space="preserve"' : '';
  return `<c r="${ref}"${xfId ? ` s="${xfId}"` : ''} t="inlineStr"><is><t${preserve}>${escXml(clean)}</t></is></c>`;
}

function cellXml(ref, cell, col, rowStyle, styles) {
  const kind = cellKind(cell, col.type);
  const bold = rowStyle.bold;
  const indent = rowStyle.indent && col.isTree ? rowStyle.indent : 0;
  if (kind === 'n') {
    const xf = styles.get({ bold, align: col.align });
    return `<c r="${ref}"${xf ? ` s="${xf}"` : ''}><v>${cell.value}</v></c>`;
  }
  if (kind === 'b') {
    const xf = styles.get({ bold, align: col.align });
    return `<c r="${ref}"${xf ? ` s="${xf}"` : ''} t="b"><v>${cell.value ? 1 : 0}</v></c>`;
  }
  if (kind === 'd' || kind === 's') {
    const serial = kind === 'd' ? serialFromDate(cell.value)
      : serialFromYMD(+cell.value.slice(0, 4), +cell.value.slice(5, 7), +cell.value.slice(8, 10));
    // Excel salah menghitung tanggal sebelum 1 Maret 1900: tulis sebagai teks.
    if (serial >= 61) {
      const xf = styles.get({ bold, numFmt: DATE_NUMFMT, indent, align: col.align });
      return `<c r="${ref}" s="${xf}"><v>${serial}</v></c>`;
    }
  }
  const text = cell.text;
  if (text === '' || text == null) return ''; // sel kosong dihilangkan; posisi dijaga atribut r=
  const xf = styles.get({ bold, indent, align: col.align });
  return inlineStr(ref, xf, text);
}

function sheetXml(table, options, styles) {
  const ncols = table.columns.length;
  const title = options.title != null && options.title !== '' ? String(options.title) : null;
  const headerRow = title ? 2 : 1;
  const totalRows = headerRow + table.body.length;
  const lastCol = colLetter(Math.max(0, ncols - 1));
  const indentCol = Math.max(0, table.columns.findIndex((c) => c.id === options.treeColumn));

  const parts = [`${XML_HEAD}<worksheet xmlns="${NS_MAIN}">`,
    `<dimension ref="A1:${lastCol}${Math.max(totalRows, 1)}"/>`,
    // Header (dan judul bila ada) dibekukan di tepi atas.
    `<sheetViews><sheetView workbookViewId="0"><pane ySplit="${headerRow}" topLeftCell="A${headerRow + 1}" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft" activeCell="A${headerRow + 1}" sqref="A${headerRow + 1}"/></sheetView></sheetViews>`,
  ];
  if (ncols) parts.push('<cols>');
  table.columns.forEach((c, i) => {
    parts.push(`<col min="${i + 1}" max="${i + 1}" width="${excelWidth(c.width)}" customWidth="1"/>`);
  });
  if (ncols) parts.push('</cols>');
  parts.push('<sheetData>');

  if (title) {
    const xf = styles.get({ bold: true });
    parts.push(`<row r="1">${inlineStr('A1', xf, title)}</row>`);
  }
  {
    const cells = table.header.map((h, i) => {
      const col = table.columns[i];
      return inlineStr(`${colLetter(i)}${headerRow}`, styles.get({ bold: true, align: col?.align }), h);
    }).join('');
    parts.push(`<row r="${headerRow}">${cells}</row>`);
  }

  const cols = table.columns.map((c, i) => ({ ...c, isTree: i === indentCol }));
  const EMPTY_CELL = { value: null, text: '' };
  table.body.forEach((row, bi) => {
    const rn = headerRow + 1 + bi;
    const style = { bold: row.kind !== 'row', indent: row.level };
    const cells = [];
    for (let i = 0; i < ncols; i++) {
      const x = cellXml(`${colLetter(i)}${rn}`, row.cells[i] || EMPTY_CELL, cols[i], style, styles);
      if (x) cells.push(x);
    }
    parts.push(`<row r="${rn}">${cells.join('')}</row>`);
  });
  parts.push('</sheetData>');
  // Autofilter mencakup header + data, tidak termasuk baris total.
  const lastDataRow = headerRow + table.body.length - (table.body.at(-1)?.kind === 'total' ? 1 : 0);
  if (lastDataRow > headerRow && ncols) parts.push(`<autoFilter ref="A${headerRow}:${lastCol}${lastDataRow}"/>`);
  if (title && ncols) parts.push(`<mergeCells count="1"><mergeCell ref="A1:${lastCol}1"/></mergeCells>`);
  parts.push('</worksheet>');
  return { parts, totalRows };
}

/* ---------- CRC32 + zip ---------- */

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
})();

function crc32(bytes) {
  let c = ~0;
  for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 255] ^ (c >>> 8);
  return ~c >>> 0;
}

// deflate-raw mentah cocok dengan metode zip 8; tanpa CompressionStream
// (browser lama) berkas disimpan apa adanya (metode 0) dan tetap valid.
async function shrink(data) {
  if (typeof CompressionStream !== 'function') return { method: 0, data };
  const source = new ReadableStream({ start(c) { c.enqueue(data); c.close(); } });
  const stream = source.pipeThrough(new CompressionStream('deflate-raw'));
  return { method: 8, data: new Uint8Array(await new Response(stream).arrayBuffer()) };
}

async function makeZip(entries) {
  const payloads = await Promise.all(entries.map((e) => shrink(e.data)));
  const chunks = [];
  const central = [];
  const dosTime = 0;
  const dosDate = ((2024 - 1980) << 9) | (1 << 5) | 1;
  let offset = 0;
  entries.forEach((entry, i) => {
    const name = encoder.encode(entry.name);
    const { method, data: payload } = payloads[i];
    const crc = crc32(entry.data);
    const head = new Uint8Array(30 + name.length);
    const h = new DataView(head.buffer);
    h.setUint32(0, 0x04034b50, true);
    h.setUint16(4, 20, true);
    h.setUint16(6, 0x0800, true); // flag UTF-8 untuk nama berkas
    h.setUint16(8, method, true);
    h.setUint16(10, dosTime, true);
    h.setUint16(12, dosDate, true);
    h.setUint32(14, crc, true);
    h.setUint32(18, payload.length, true);
    h.setUint32(22, entry.data.length, true);
    h.setUint16(26, name.length, true);
    head.set(name, 30);
    chunks.push(head, payload);
    central.push({ name, crc, method, csize: payload.length, usize: entry.data.length, offset });
    offset += head.length + payload.length;
  });
  const cdStart = offset;
  central.forEach((e) => {
    const rec = new Uint8Array(46 + e.name.length);
    const d = new DataView(rec.buffer);
    d.setUint32(0, 0x02014b50, true);
    d.setUint16(4, 20, true);
    d.setUint16(6, 20, true);
    d.setUint16(8, 0x0800, true);
    d.setUint16(10, e.method, true);
    d.setUint16(12, dosTime, true);
    d.setUint16(14, dosDate, true);
    d.setUint32(16, e.crc, true);
    d.setUint32(20, e.csize, true);
    d.setUint32(24, e.usize, true);
    d.setUint16(28, e.name.length, true);
    d.setUint32(42, e.offset, true);
    rec.set(e.name, 46);
    chunks.push(rec);
    offset += rec.length;
  });
  const eocd = new Uint8Array(22);
  const v = new DataView(eocd.buffer);
  v.setUint32(0, 0x06054b50, true);
  v.setUint16(8, central.length, true);
  v.setUint16(10, central.length, true);
  v.setUint32(12, offset - cdStart, true);
  v.setUint32(16, cdStart, true);
  chunks.push(eocd);
  return new Blob(chunks, { type: XLSX_MIME });
}

/**
 * Ubah snapshot getExportData() (atau { columns, rows } polos) menjadi berkas
 * XLSX. options: { sheetName, totals, title }. Mengembalikan Promise<Blob>.
 */
export async function gridToXLSX(data, options = {}) {
  // Batas Excel diverifikasi sebelum tabel dibangun agar daftar raksasa
  // langsung ditolak tanpa menghabiskan memori.
  const ncols = (data?.columns || []).filter((c) => c && !c.hidden).length;
  if (ncols > MAX_COLS) throw new Error(`XLSX supports at most ${MAX_COLS} columns (got ${ncols})`);
  const title = options.title != null && options.title !== '' ? String(options.title) : null;
  const hasTotal = options.totals !== false && data?.columns?.some((c) => c && !c.hidden && c.summary);
  const totalRows = 1 + (title ? 1 : 0) + (data?.rows?.length || 0) + (hasTotal ? 1 : 0);
  if (totalRows > MAX_ROWS) throw new Error(`XLSX supports at most ${MAX_ROWS} rows (got ${totalRows})`);

  const table = buildExportTable(data, { totals: options.totals });
  const styles = makeStyles();
  const { parts } = sheetXml(table, { ...options, title, treeColumn: data?.treeColumn }, styles);
  const sheetBytes = encoder.encode(parts.join(''));
  const pack = (text) => encoder.encode(text);

  const sheetName = cleanSheetName(options.sheetName ?? 'Sheet1');
  return makeZip([
    { name: '[Content_Types].xml', data: pack(`${XML_HEAD}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`) },
    { name: '_rels/.rels', data: pack(`${XML_HEAD}<Relationships xmlns="${NS_PKG_REL}"><Relationship Id="rId1" Type="${NS_REL}/officeDocument" Target="xl/workbook.xml"/></Relationships>`) },
    { name: 'xl/workbook.xml', data: pack(`${XML_HEAD}<workbook xmlns="${NS_MAIN}" xmlns:r="${NS_REL}"><sheets><sheet name="${escAttr(sheetName)}" sheetId="1" r:id="rId1"/></sheets></workbook>`) },
    { name: 'xl/_rels/workbook.xml.rels', data: pack(`${XML_HEAD}<Relationships xmlns="${NS_PKG_REL}"><Relationship Id="rId1" Type="${NS_REL}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${NS_REL}/styles" Target="styles.xml"/></Relationships>`) },
    { name: 'xl/styles.xml', data: pack(stylesXml(styles.xfs)) },
    { name: 'xl/worksheets/sheet1.xml', data: sheetBytes },
  ]);
}
