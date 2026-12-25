import { describe, it, expect, vi, afterEach } from 'vitest';
import { inflateRawSync, crc32 as zlibCrc32 } from 'node:zlib';
import { gridToXLSX } from '../../src/grid-xlsx.js';

const NS = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
const PARTS = [
  '[Content_Types].xml', '_rels/.rels', 'xl/workbook.xml',
  'xl/_rels/workbook.xml.rels', 'xl/styles.xml', 'xl/worksheets/sheet1.xml',
];

// Membaca zip lewat central directory: memverifikasi metode, ukuran, dan CRC
// tiap entri, lalu mengembalikan Map nama -> isi (Uint8Array).
function unzip(bytes) {
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let eocd = -1;
  for (let i = bytes.length - 22; i >= 0; i--) {
    if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  }
  expect(eocd).toBeGreaterThanOrEqual(0);
  const count = dv.getUint16(eocd + 10, true);
  let p = dv.getUint32(eocd + 16, true);
  const files = new Map();
  const methods = [];
  for (let i = 0; i < count; i++) {
    expect(dv.getUint32(p, true)).toBe(0x02014b50);
    const method = dv.getUint16(p + 10, true);
    const crc = dv.getUint32(p + 16, true);
    const csize = dv.getUint32(p + 20, true);
    const usize = dv.getUint32(p + 24, true);
    const nlen = dv.getUint16(p + 28, true);
    const elen = dv.getUint16(p + 30, true);
    const clen = dv.getUint16(p + 32, true);
    const offset = dv.getUint32(p + 42, true);
    const name = new TextDecoder().decode(bytes.subarray(p + 46, p + 46 + nlen));
    const lnlen = dv.getUint16(offset + 26, true);
    const lelen = dv.getUint16(offset + 28, true);
    const raw = bytes.subarray(offset + 30 + lnlen + lelen, offset + 30 + lnlen + lelen + csize);
    const data = method === 8 ? inflateRawSync(Buffer.from(raw)) : Buffer.from(raw);
    expect(data.length).toBe(usize);
    // CRC dari implementasi independen (zlib Node), bukan tabel milik penulis.
    expect(zlibCrc32(data)).toBe(crc);
    files.set(name, data);
    methods.push(method);
    p += 46 + nlen + elen + clen;
  }
  return { files, methods };
}

// jsdom belum menyediakan Blob.arrayBuffer(); FileReader jalan di dua lingkungan.
const blobBytes = (blob) => new Promise((yes, no) => {
  const fr = new FileReader();
  fr.onload = () => yes(new Uint8Array(fr.result));
  fr.onerror = () => no(fr.error);
  fr.readAsArrayBuffer(blob);
});

function parseXml(buf) {
  const doc = new DOMParser().parseFromString(new TextDecoder().decode(buf), 'application/xml');
  expect(doc.getElementsByTagName('parsererror')).toHaveLength(0);
  return doc;
}
const els = (doc, name) => [...doc.getElementsByTagNameNS(NS, name)];
const cell = (doc, ref) => els(doc, 'c').find((c) => c.getAttribute('r') === ref);
const cellText = (c) => c?.getElementsByTagNameNS(NS, 't')[0]?.textContent ?? null;
const cellV = (c) => c?.getElementsByTagNameNS(NS, 'v')[0]?.textContent ?? null;
// xf sel ke-i di registry cellXfs, sesuai atribut s pada elemen <c>.
function xfOf(stylesDoc, c) {
  const xfs = els(stylesDoc, 'cellXfs')[0];
  return [...xfs.getElementsByTagNameNS(NS, 'xf')][Number(c.getAttribute('s') || 0)];
}
const isBold = (stylesDoc, c) => xfOf(stylesDoc, c).getAttribute('fontId') === '1';

const COLUMNS = [
  { id: 'nama', header: 'Nama', width: 140 },
  { id: 'qty', header: 'Jml', type: 'number', width: 80, summary: 'sum' },
  { id: 'aktif', header: 'Aktif', type: 'check', width: 60 },
];
const ROWS = [
  { id: 1, nama: 'Duku', qty: 200, aktif: true },
  { id: 2, nama: 'Ceri', qty: 90, aktif: false },
];

async function build(data = { columns: COLUMNS, rows: ROWS }, options) {
  const blob = await gridToXLSX(data, options);
  expect(blob.type).toBe('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  const { files, methods } = unzip(await blobBytes(blob));
  return { files, methods, sheet: parseXml(files.get('xl/worksheets/sheet1.xml')), styles: parseXml(files.get('xl/styles.xml')) };
}

afterEach(() => vi.unstubAllGlobals());

describe('gridToXLSX: kemasan zip', () => {
  it('menghasilkan enam part OOXML, semua XML valid dan CRC cocok', async () => {
    const { files, methods } = await build();
    expect([...files.keys()].sort()).toEqual([...PARTS].sort());
    for (const name of PARTS) parseXml(files.get(name)); // lempar bila XML rusak
    expect(methods).toContain(8); // deflate tersedia di Node
    const workbook = parseXml(files.get('xl/workbook.xml'));
    expect(workbook.getElementsByTagNameNS(NS, 'sheet')[0].getAttribute('name')).toBe('Sheet1');
  });

  it('mundur ke stored entries tanpa CompressionStream dan tetap valid', async () => {
    vi.stubGlobal('CompressionStream', undefined);
    const { files, methods } = await build();
    expect(methods.every((m) => m === 0)).toBe(true);
    for (const name of PARTS) parseXml(files.get(name));
  });
});

describe('gridToXLSX: sel', () => {
  it('angka nyata, boolean, dan string tetap pada tipe masing-masing', async () => {
    const { sheet } = await build();
    const qty = cell(sheet, 'B2');
    expect(qty.getAttribute('t')).toBeNull();
    expect(cellV(qty)).toBe('200');
    const aktif = cell(sheet, 'C2');
    expect(aktif.getAttribute('t')).toBe('b');
    expect(cellV(aktif)).toBe('1');
    expect(cellV(cell(sheet, 'C3'))).toBe('0');
    const nama = cell(sheet, 'A2');
    expect(nama.getAttribute('t')).toBe('inlineStr');
    expect(cellText(nama)).toBe('Duku');
  });

  it('teks yang tampak seperti rumus atau angka tidak pernah jadi formula/angka', async () => {
    const data = { columns: [{ id: 'v', header: 'V' }], rows: [
      { v: '=1+1' }, { v: '00123' }, { v: '3201234567890123' },
    ] };
    const { sheet } = await build(data);
    expect(els(sheet, 'f')).toHaveLength(0);
    expect(cellText(cell(sheet, 'A2'))).toBe('=1+1');
    expect(cellText(cell(sheet, 'A3'))).toBe('00123');
    expect(cellText(cell(sheet, 'A4'))).toBe('3201234567890123');
    // Bila benar-benar jadi angka, 00123 akan tertulis 123.
    expect(cellV(cell(sheet, 'A3'))).toBeNull();
  });

  it('kolom tanggal: Date dan "YYYY-MM-DD" jadi serial Excel dengan gaya tanggal', async () => {
    const columns = [{ id: 't', header: 'Tanggal', type: 'date' }];
    const rows = [{ t: new Date(2024, 2, 5) }, { t: '2024-03-05' }, { t: 'bukan tanggal' }];
    const { sheet, styles } = await build({ columns, rows });
    const serial = String(Date.UTC(2024, 2, 5) / 86400000 + 25569);
    expect(cellV(cell(sheet, 'A2'))).toBe(serial); // Date lokal, tanpa geser zona
    expect(cellV(cell(sheet, 'A3'))).toBe(serial); // string ISO
    for (const ref of ['A2', 'A3']) {
      expect(xfOf(styles, cell(sheet, ref)).getAttribute('numFmtId')).toBe('164');
    }
    // String non-tanggal pada kolom date tetap teks.
    expect(cellText(cell(sheet, 'A4'))).toBe('bukan tanggal');
    // numFmt kustom didaftarkan di styles.xml.
    const numFmt = els(styles, 'numFmt')[0];
    expect(numFmt.getAttribute('numFmtId')).toBe('164');
    expect(numFmt.getAttribute('formatCode')).toContain('yyyy');
  });

  it('NaN, Infinity, null, dan undefined menghasilkan sel kosong', async () => {
    const columns = [{ id: 'v', header: 'V', type: 'number' }];
    const rows = [{ v: NaN }, { v: Infinity }, { v: null }, {}];
    const { sheet } = await build({ columns, rows });
    for (const ref of ['A2', 'A3', 'A4', 'A5']) {
      const c = cell(sheet, ref);
      // Tidak ada sel, atau sel tanpa angka tak valid seperti <v>NaN</v>.
      if (c) expect(cellV(c) ?? '').not.toMatch(/NaN|Infinity/);
    }
  });

  it('membersihkan karakter ilegal XML, surrogate tunggal, dan memotong teks panjang', async () => {
    const long = 'x'.repeat(40000);
    const data = { columns: [{ id: 'v', header: 'V' }], rows: [
      { v: 'a\x07b\x00c' }, { v: 'lonely�end' }, { v: '�awal' }, { v: long },
    ] };
    const { sheet } = await build(data);
    expect(cellText(cell(sheet, 'A2'))).toBe('abc');
    expect(cellText(cell(sheet, 'A3'))).toBe('lonely�end');
    expect(cellText(cell(sheet, 'A4'))).toBe('�awal');
    expect(cellText(cell(sheet, 'A5'))).toHaveLength(32767);
  });

  it('spasi tepi dipertahankan lewat xml:space="preserve"', async () => {
    const { sheet } = await build({ columns: [{ id: 'v', header: 'V' }], rows: [{ v: '  pad  ' }] });
    const t = cell(sheet, 'A2').getElementsByTagNameNS(NS, 't')[0];
    expect(t.getAttribute('xml:space')).toBe('preserve');
    expect(t.textContent).toBe('  pad  ');
    // Teks tanpa spasi tepi tidak menandai preserve.
    const plain = await build({ columns: [{ id: 'v', header: 'V' }], rows: [{ v: 'rapi' }] });
    expect(cell(plain.sheet, 'A2').getElementsByTagNameNS(NS, 't')[0].getAttribute('xml:space')).toBeNull();
  });
});

describe('gridToXLSX: struktur sheet', () => {
  it('header tebal + dibekukan, autofilter, lebar kolom dari piksel', async () => {
    const { sheet, styles } = await build();
    const pane = els(sheet, 'pane')[0];
    expect(pane.getAttribute('state')).toBe('frozen');
    expect(pane.getAttribute('ySplit')).toBe('1');
    const filter = els(sheet, 'autoFilter')[0];
    expect(filter.getAttribute('ref')).toBe('A1:C3'); // header + 2 baris
    const cols = els(sheet, 'cols')[0].getElementsByTagNameNS(NS, 'col');
    expect(cols).toHaveLength(3);
    // 140px -> (140-5)/7 = 19.29 karakter
    expect(Number(cols[0].getAttribute('width'))).toBeCloseTo(19.29, 2);
    expect(cols[0].getAttribute('customWidth')).toBe('1');
    expect(isBold(styles, cell(sheet, 'A1'))).toBe(true);
    expect(isBold(styles, cell(sheet, 'A2'))).toBe(false);
  });

  it('judul: baris pertama digabung dan header bergeser ke baris 2', async () => {
    const { sheet } = await build(undefined, { title: 'Inventaris' });
    expect(cellText(cell(sheet, 'A1'))).toBe('Inventaris');
    expect(cellText(cell(sheet, 'A2'))).toBe('Nama'); // header pindah
    expect(els(sheet, 'pane')[0].getAttribute('ySplit')).toBe('2');
    const merge = els(sheet, 'mergeCell')[0];
    expect(merge.getAttribute('ref')).toBe('A1:C1');
    expect(els(sheet, 'autoFilter')[0].getAttribute('ref')).toBe('A2:C4');
  });

  it('nama sheet disanitasi', async () => {
    const sheetName = async (name) => {
      const { files } = await build(undefined, { sheetName: name });
      return els(parseXml(files.get('xl/workbook.xml')), 'sheet')[0].getAttribute('name');
    };
    expect(await sheetName(" 'A?[B]:*\\C' ")).toBe('ABC');
    expect(await sheetName('y'.repeat(40))).toHaveLength(31);
    expect(await sheetName('??[]')).toBe('Sheet1');
  });

  it('baris grup dan total tebal; level pohon jadi indentasi', async () => {
    const gcol = { id: 'kategori', header: 'Kategori' };
    const data = {
      columns: [{ ...gcol, width: 110 }, { id: 'qty', header: 'Jml', type: 'number', summary: 'sum' }],
      groupBy: 'kategori',
      rows: [
        { kind: 'group', column: gcol, key: 'Buah', rows: [{ qty: 5 }, { qty: 7 }], level: 0 },
        { kind: 'row', row: { qty: 5 }, level: 0 },
        { kind: 'row', row: { qty: 7 }, level: 0 },
      ],
    };
    const { sheet, styles } = await build(data);
    expect(cellText(cell(sheet, 'A2'))).toBe('Kategori: Buah (2)');
    expect(cellV(cell(sheet, 'B2'))).toBe('12'); // subtotal qty
    expect(isBold(styles, cell(sheet, 'A2'))).toBe(true);
    expect(isBold(styles, cell(sheet, 'B3'))).toBe(false);
    const last = els(sheet, 'row').at(-1);
    expect(cellText([...last.getElementsByTagNameNS(NS, 'c')][0])).toBe('Total');
    expect(isBold(styles, [...last.getElementsByTagNameNS(NS, 'c')][0])).toBe(true);

    const tree = await build({
      columns: [{ id: 'nama', header: 'Nama' }, { id: 'qty', header: 'Qty' }],
      treeColumn: 'nama',
      rows: [
        { kind: 'row', row: { nama: 'Induk', qty: 1 }, level: 0 },
        { kind: 'row', row: { nama: 'Anak', qty: 2 }, level: 2 },
      ],
    });
    const anak = cell(tree.sheet, 'A3');
    const align = xfOf(tree.styles, anak).getElementsByTagNameNS(NS, 'alignment')[0];
    expect(align?.getAttribute('indent')).toBe('2');
    // Kolom lain tidak diindentasi.
    expect(xfOf(tree.styles, cell(tree.sheet, 'B3')).getElementsByTagNameNS(NS, 'alignment')[0]?.getAttribute('indent') ?? null).toBeNull();
  });

  it('totals: false menghilangkan baris total', async () => {
    const withTotal = await build();
    expect(els(withTotal.sheet, 'row')).toHaveLength(4); // header + 2 data + total
    const noTotal = await build(undefined, { totals: false });
    expect(els(noTotal.sheet, 'row')).toHaveLength(3);
  });
});

describe('gridToXLSX: batas dan skala', () => {
  it('melempar bila melebihi 16.384 kolom atau 1.048.576 baris', async () => {
    const manyCols = { columns: Array.from({ length: 16385 }, (_, i) => ({ id: `c${i}` })), rows: [] };
    await expect(gridToXLSX(manyCols)).rejects.toThrow(/16.*384|kolom/);
    const manyRows = { columns: [{ id: 'a' }], rows: new Array(1048576).fill({ a: 1 }) };
    await expect(gridToXLSX(manyRows)).rejects.toThrow(/1.*048.*576|baris/);
  });

  it('100.000 baris x 10 kolom selesai tanpa pembangunan string kuadratik', async () => {
    const columns = Array.from({ length: 10 }, (_, i) => ({ id: `c${i}`, header: `C${i}`, type: i % 2 ? 'number' : 'text' }));
    const rows = Array.from({ length: 100000 }, (_, i) => Object.fromEntries(columns.map((c, j) => [c.id, i + j])));
    const blob = await gridToXLSX({ columns, rows });
    const { files } = unzip(await blobBytes(blob));
    // Sheet berukuran puluhan MB: hitung baris lewat teks, bukan DOM.
    const text = new TextDecoder().decode(files.get('xl/worksheets/sheet1.xml'));
    expect(text.match(/<row r=/g)).toHaveLength(100001);
    expect(text).toContain('<row r="100001">');
  }, 30000);

  it('kunci grup berupa angka tetap tampil sebagai judul grup', async () => {
    const tahun = { id: 'tahun', header: 'Tahun', type: 'number' };
    const rows = [{ tahun: 2024 }];
    const { sheet } = await build({ columns: [tahun], rows: [{ kind: 'group', column: tahun, key: 2024, rows, level: 0 }, { kind: 'row', row: rows[0], level: 0 }] });
    expect(cellText(cell(sheet, 'A2'))).toBe('Tahun: 2024 (1)');
    expect(cellV(cell(sheet, 'A3'))).toBe('2024');
  });

  it('baris polos boleh punya field kind sendiri', async () => {
    const { sheet } = await build({ columns: [{ id: 'kind', header: 'Jenis' }], rows: [{ kind: 'group' }, { kind: 'row' }] });
    expect([cellText(cell(sheet, 'A2')), cellText(cell(sheet, 'A3'))]).toEqual(['group', 'row']);
  });

  it('teks berpola _xHHHH_, tanggal kuno, dan nama sheet berkarakter kontrol aman', async () => {
    const { sheet, files } = await build({ columns: [{ id: 'a', header: 'A' }, { id: 'b', header: 'B', type: 'date' }], rows: [{ a: 'x_x0041_', b: '1899-05-01' }] }, { sheetName: 'A\u0001B' });
    expect(cellText(cell(sheet, 'A2'))).toBe('x_x005F_x0041_');
    expect(cellText(cell(sheet, 'B2'))).toBe('1899-05-01');
    expect(parseXml(files.get('xl/workbook.xml')).getElementsByTagNameNS(NS, 'sheet')[0].getAttribute('name')).toBe('AB');
  });

  it('tanpa kolom tidak menulis <cols> kosong; 200.000 baris min/max tidak meluap', async () => {
    expect(els((await build({ columns: [], rows: [] })).sheet, 'cols')).toHaveLength(0);
    const { aggregate } = await import('../../src/grid-export.js');
    const rows = Array.from({ length: 200000 }, (_, i) => ({ n: i }));
    expect(aggregate({ id: 'n', summary: 'max' }, rows)).toBe(199999);
    expect(aggregate({ id: 'n', summary: 'min' }, rows)).toBe(0);
  });

  it('nama sheet yang terpotong tepat setelah apostrof tetap sah', async () => {
    const { files } = await build(undefined, { sheetName: "Laporan stok gudang 'Denpasar' Q4" });
    expect(parseXml(files.get('xl/workbook.xml')).getElementsByTagNameNS(NS, 'sheet')[0].getAttribute('name')).toBe("Laporan stok gudang 'Denpasar");
  });

  it('nilai objek, daftar, dan kolom centang 1/0', async () => {
    const { sheet } = await build({ columns: [{ id: 'o' }, { id: 'l' }, { id: 'c', type: 'check' }], rows: [{ o: { a: 1 }, l: ['x', 'y'], c: 1 }, { c: null }] });
    expect(cell(sheet, 'A2')).toBeUndefined();
    expect(cellText(cell(sheet, 'B2'))).toBe('x, y');
    expect([cell(sheet, 'C2'), cell(sheet, 'C3')].map((c) => [c.getAttribute('t'), cellV(c)])).toEqual([['b', '1'], ['b', '0']]);
  });
});
