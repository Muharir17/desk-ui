// Helper bersama untuk ekspor Grid (CSV, XLSX, PDF). Modul ini sengaja bebas
// React agar subpath deskui/grid-xlsx dapat dimuat tanpa menarik pustaka UI.

export const valueOf = (col) => col.value || ((r) => r[col.id]);

const AGG = {
  sum: (v) => v.reduce((s, x) => s + (Number(x) || 0), 0),
  avg: (v) => (v.length ? AGG.sum(v) / v.length : 0),
  min: (v) => (v.length ? v.reduce((m, x) => Math.min(m, Number(x)), Infinity) : null),
  max: (v) => (v.length ? v.reduce((m, x) => Math.max(m, Number(x)), -Infinity) : null),
  count: (v) => v.length,
};

export function aggregate(col, rows) {
  if (!col.summary) return null;
  if (typeof col.summary === 'function') return col.summary(rows);
  const f = valueOf(col);
  return AGG[col.summary](rows.map(f));
}

export function fmtSummary(col, v) {
  if (v == null) return '';
  if (col.summary === 'count') return v;
  const format = col.summaryFormat || col.format;
  if (format) return format(v, {});
  return typeof v === 'number' ? Math.round(v * 100) / 100 : v;
}

function serializeCSV(cols, rows, sep = ';') {
  const esc = (v) => {
    const s = String(v ?? '');
    return /["\r\n]/.test(s) || s.includes(sep) ? '"' + s.replace(/"/g, '""') + '"' : s;
  };
  return [cols.map((c) => esc(c.header)).join(sep), ...rows.map((r) => cols.map((c) => esc(valueOf(c)(r))).join(sep))].join('\n');
}

/** Ekspor baris ke CSV (dipakai juga oleh demo). */
export function gridToCSV(columns, rows, sep) {
  return serializeCSV(columns.filter((c) => !c.hidden), rows, sep);
}

export { serializeCSV };

const pad2 = (n) => String(n).padStart(2, '0');

// Nilai hasil format() yang bukan string/angka (mis. elemen React) dikembalikan
// ke teks nilai mentah; Date diserialkan ISO agar teks deterministik.
function displayText(value) {
  if (value == null || typeof value === 'object') return null;
  return String(value);
}

// Teks di dalam elemen React, mis. summary yang mengembalikan <b>3 baris</b>.
function nodeText(node) {
  if (Array.isArray(node)) return node.map(nodeText).join('');
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  return node?.props ? nodeText(node.props.children) : '';
}

function cellText(value) {
  if (value == null) return '';
  if (Array.isArray(value)) return value.map(cellText).filter(Boolean).join(', ');
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? '' : `${value.getFullYear()}-${pad2(value.getMonth() + 1)}-${pad2(value.getDate())}`;
  }
  // NaN/Infinity tidak punya representasi angka valid di XLSX: kosong saja.
  if (typeof value === 'number' && !Number.isFinite(value)) return '';
  if (value.props) return nodeText(value);
  // Objek lain tidak punya bentuk teks yang berarti.
  return typeof value === 'object' || typeof value === 'function' ? '' : String(value);
}

function cellFor(col, row, locale) {
  const raw = valueOf(col)(row);
  // Kolom centang bisa berisi 1/0 atau kosong; Grid menampilkannya sebagai ya/tidak.
  const value = col.type === 'check' ? Boolean(raw) : raw;
  let shown = null;
  if (col.format) shown = displayText(col.format(raw, row));
  else if (typeof value === 'boolean') shown = locale === 'en' ? (value ? 'Yes' : 'No') : (value ? 'Ya' : 'Tidak');
  return { value, text: shown ?? cellText(value) };
}

function summaryCell(col, rows) {
  const value = aggregate(col, rows);
  const shown = displayText(fmtSummary(col, value));
  return { value, text: shown ?? cellText(value) };
}

// Judul kolom bisa berupa ReactNode; jatuh ke id bila tidak berbentuk teks.
const headerText = (col) =>
  typeof col.header === 'string' || typeof col.header === 'number' ? String(col.header) : String(col.id);

const columnAlign = (col) =>
  col.align === 'right' || col.align === 'center' ? col.align
    : col.type === 'number' ? 'right' : col.type === 'check' ? 'center' : 'left';

const EXPORT_TYPES = { number: 'number', date: 'date', check: 'boolean' };
const columnType = (col) => EXPORT_TYPES[col.type] || 'text';

// Entri baris dapat berupa baris polos {columns, rows} atau snapshot
// getExportData() yang membungkus baris dalam { kind: 'row'|'group' }.
// Entri grup mendahului baris-barisnya sendiri di aliran snapshot, jadi
// item.rows hanya dipakai untuk subtotal — barisnya tidak didorong ulang.
// Bentuknya diperiksa lengkap karena baris polos boleh punya field `kind` sendiri.
const isGroup = (item) => item?.kind === 'group' && Array.isArray(item.rows) && 'key' in item;
const isRow = (item) => item?.kind === 'row' && item.row !== null && typeof item.row === 'object';

/**
 * Ubah snapshot Grid (atau { columns, rows } polos) menjadi tabel netral
 * untuk penulis berkas: XLSX, PDF, dst.
 *   { header, columns: [{id, width, align, type}], body: [{kind, level, cells: [{value, text}]}], locale }
 */
export function buildExportTable(data, options = {}) {
  const cols = (data?.columns || []).filter((c) => c && !c.hidden);
  const columns = cols.map((c) => ({ id: c.id, width: c.width, align: columnAlign(c), type: columnType(c) }));
  const header = cols.map(headerText);
  const body = [];
  const leafRows = [];
  const pushRow = (row, level = 0) => {
    leafRows.push(row);
    body.push({ kind: 'row', level, cells: cols.map((c) => cellFor(c, row, data?.locale)) });
  };
  for (const item of data?.rows || []) {
    if (isGroup(item)) {
      const gcol = typeof item.column === 'object' && item.column
        ? item.column
        : cols.find((c) => c.id === item.column) || null;
      const key = gcol?.format && gcol.type !== 'number' ? displayText(gcol.format(item.key, {})) ?? String(item.key) : String(item.key ?? '');
      const groupRows = item.rows || [];
      const label = `${gcol ? headerText(gcol) : 'Group'}: ${key} (${groupRows.length})`;
      const cells = cols.map((c, ci) => (ci === 0 ? { value: label, text: label } : c.summary ? summaryCell(c, groupRows) : { value: null, text: '' }));
      body.push({ kind: 'group', level: item.level || 0, cells });
    } else if (isRow(item)) {
      pushRow(item.row, item.level || 0);
    } else {
      pushRow(item, 0);
    }
  }
  if (options.totals !== false && cols.some((c) => c.summary)) {
    body.push({
      kind: 'total', level: 0,
      cells: cols.map((c, ci) => (c.summary ? summaryCell(c, leafRows) : { value: null, text: ci === 0 ? 'Total' : '' })),
    });
  }
  return { header, columns, body, locale: data?.locale ?? null, treeColumn: data?.treeColumn ?? null };
}
