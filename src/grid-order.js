/**
 * Susun ulang kolom mengikuti daftar id: id tak dikenal diabaikan, kolom yang
 * tidak tercantum tetap pada indeks asalnya, dan kolom terdaftar mengisi
 * sela kosong mengikuti urutan yang diminta.
 */
export function applyOrder(columns, order) {
  if (!Array.isArray(order)) return columns;
  const rank = new Map();
  order.forEach((id, i) => { if (!rank.has(id)) rank.set(id, i); });
  const listed = columns.filter((c) => rank.has(c.id)).sort((a, b) => rank.get(a.id) - rank.get(b.id));
  if (!listed.length) return columns;
  const out = new Array(columns.length);
  let q = 0;
  columns.forEach((c, i) => { out[i] = rank.has(c.id) ? listed[q++] : c; });
  return out;
}

// Zona kolom: 0 = beku kiri, 1 = area gulir, 2 = beku kanan.
export const zone = (i, frozenL, frozenR, n) => (i < frozenL ? 0 : i >= n - frozenR ? 2 : 1);

/** Daftar id baru dengan `id` disisipkan sebelum/sesudah `targetId`. */
export function moveColumn(ids, id, targetId, before) {
  const next = ids.filter((x) => x !== id);
  const at = next.indexOf(targetId);
  next.splice(at < 0 ? next.length : at + (before ? 0 : 1), 0, id);
  return next;
}
