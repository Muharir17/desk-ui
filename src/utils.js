import { useState, useCallback } from 'react';

/** Gabungkan nama kelas, abaikan nilai falsy. */
export const cx = (...a) => a.flat().filter(Boolean).join(' ');

export const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

/**
 * Mulai operasi drag dengan pointer. `move(dx, dy, ev)` dipanggil setiap gerakan,
 * `end(ev)` saat tombol dilepas.
 */
export function startDrag(e, move, end, cursor) {
  const sx = e.clientX, sy = e.clientY;
  const mm = (ev) => move(ev.clientX - sx, ev.clientY - sy, ev);
  const up = (ev) => {
    window.removeEventListener('pointermove', mm);
    window.removeEventListener('pointerup', up);
    document.body.style.cursor = '';
    document.body.style.userSelect = '';
    if (end) end(ev);
  };
  window.addEventListener('pointermove', mm);
  window.addEventListener('pointerup', up);
  if (cursor) document.body.style.cursor = cursor;
  document.body.style.userSelect = 'none';
}

/** State yang bisa controlled (lewat props) atau uncontrolled (internal). */
export function useControlled(value, defaultValue, onChange) {
  const [inner, setInner] = useState(defaultValue);
  const controlled = value !== undefined;
  const current = controlled ? value : inner;
  const set = useCallback((v) => {
    if (!controlled) setInner(v);
    if (onChange) onChange(v);
  }, [controlled, onChange]);
  return [current, set];
}

/** Telusuri pohon data { items: [...] } secara rekursif. */
export function walk(nodes, fn, level = 0, parent = null) {
  (nodes || []).forEach((n) => {
    fn(n, level, parent);
    if (n.items) walk(n.items, fn, level + 1, n);
  });
}

/** Apakah isi React mengandung teks; ikon dan nilai kosong tidak memberi nama aksesibel. */
export const hasText = (node) => (typeof node === 'string' ? Boolean(node.trim())
  : typeof node === 'number' || (Array.isArray(node) ? node.some(hasText) : Boolean(node?.props && hasText(node.props.children))));

export const pad2 = (n) => String(n).padStart(2, '0');

/** Unduh Blob sebagai berkas. URL objek dicabut setelah klik agar tak bocor. */
export function downloadBlob(blob, filename = 'download') {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Date -> 'YYYY-MM-DD' menurut waktu lokal. */
export function toISODate(d) {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

/** 'YYYY-MM-DD' -> Date lokal (bukan UTC). */
export function parseISODate(s) {
  if (!s) return null;
  if (s instanceof Date) return s;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
}

/** Indeks opsi aktif pertama (dir=1) atau terakhir (dir=-1); -1 bila semuanya nonaktif. */
export const edgeEnabled = (items, dir) => {
  for (let i = dir > 0 ? 0 : items.length - 1; i >= 0 && i < items.length; i += dir) {
    if (!items[i].disabled) return i;
  }
  return -1;
};

/** Indeks opsi aktif berikutnya ke arah dir; tetap di tempat bila tidak ada lagi. */
export const stepEnabled = (items, current, dir) => {
  if (current < 0 || current >= items.length || items[current]?.disabled) return edgeEnabled(items, dir);
  for (let i = current + dir; i >= 0 && i < items.length; i += dir) {
    if (!items[i].disabled) return i;
  }
  return current;
};
