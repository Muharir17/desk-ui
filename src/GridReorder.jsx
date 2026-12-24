import { moveColumn, zone } from './grid-order.js';

/**
 * API seret-lepas dan pemindahan kolom lewat menu. Dimuat lazy oleh Grid saat
 * `reorderable` aktif; urutan kolom sendiri diterapkan sinkron di Grid.jsx.
 * `ctx.now()` mengembalikan potret terbaru { cols, frozenL, frozenR, fullIds }
 * sehingga menu & drop bekerja pada urutan saat ini, bukan saat menu dibuka.
 */

let dragged = null; // { id, grid } — grid = elemen .dui-grid sumber seretan
let marked = null; // sel header yang sedang memakai indikator
let before = true; // sisi jatuhkan pada sel target terakhir

// Gulir otomatis horizontal saat seretan mendekati tepi area gulir.
let autoEl = null;
let autoX = 0;
let autoRAF = 0;
let autoFrozen = null; // { frozenW, rightW } — lebar zona beku dari ctx.now()

const autoStop = () => {
  autoEl = null;
  autoFrozen = null;
  if (autoRAF) cancelAnimationFrame(autoRAF);
  autoRAF = 0;
};

const autoTick = () => {
  autoRAF = 0;
  if (!autoEl?.isConnected || !dragged) return autoStop();
  const r = autoEl.getBoundingClientRect();
  // Tepi "area gulir": sisi dalam kolom beku kiri/kanan.
  const lo = r.left + (autoFrozen?.frozenW ?? 0);
  const hi = r.right - (autoFrozen?.rightW ?? 0);
  const edge = Math.min(48, (hi - lo) / 3);
  const dir = autoX < lo + edge ? -1 : autoX > hi - edge ? 1 : 0;
  if (!dir) return;
  autoEl.scrollLeft += dir * 8;
  autoRAF = requestAnimationFrame(autoTick);
};

const autoScroll = (e, ctx) => {
  autoEl = e.currentTarget.closest('.dui-grid')?.querySelector('.dui-grid-body') ?? null;
  autoX = e.clientX;
  autoFrozen = ctx ? ctx.now() : null;
  if (autoEl && !autoRAF) autoRAF = requestAnimationFrame(autoTick);
};

const unmark = () => {
  marked?.classList.remove('is-drop-before', 'is-drop-after');
  marked = null;
};

// Seretan hanya sah di dalam grid yang sama, walau id kolom kebetulan sama.
const ownDrag = (e) => dragged && e.currentTarget.closest('.dui-grid') === dragged.grid;

const api = {
  dragStart(e, id) {
    dragged = { id, grid: e.currentTarget.closest('.dui-grid') };
    before = true;
  },

  // Atribut seret-lepas pada sel header.
  dnd(ctx, ci) {
    return {
      onDragEnter: (e) => api.over(e, ctx, ci), // lepas tepat setelah masuk sel tetap sah
      onDragOver: (e) => api.over(e, ctx, ci),
      onDragLeave: api.leave,
      onDrop: (e) => api.drop(e, ctx, ci),
      onDragEnd: api.end,
    };
  },

  over(e, ctx, ci) {
    if (!e.dataTransfer.types.includes('text/dui-col') || !ownDrag(e)) return;
    const { cols, frozenL, frozenR } = ctx.now();
    const from = cols.findIndex((c) => c.id === dragged.id);
    // Kolom beku selalu terlihat; hanya kolom area gulir yang perlu menggulir.
    if (zone(from, frozenL, frozenR, cols.length) === 1) autoScroll(e, ctx);
    if (from === ci || from < 0 || zone(from, frozenL, frozenR, cols.length) !== zone(ci, frozenL, frozenR, cols.length)) {
      unmark();
      return;
    }
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    const r = e.currentTarget.getBoundingClientRect();
    before = e.clientX < r.left + r.width / 2;
    unmark();
    marked = e.currentTarget;
    marked.classList.add(before ? 'is-drop-before' : 'is-drop-after');
  },

  leave(e) {
    if (e.currentTarget === marked && !marked.contains(e.relatedTarget)) unmark();
    // Kolom yang bergulir di bawah kursor juga memicu leave; berhenti hanya di luar header.
    if (!e.currentTarget.closest('.dui-grid-head')?.contains(e.relatedTarget)) autoStop();
  },

  drop(e, ctx, ci) {
    unmark();
    autoStop();
    // Id asli dari sumber seretan: getData mengembalikan string sehingga id
    // kolom bertipe angka tak akan cocok bila dibaca dari dataTransfer.
    const id = dragged?.id;
    const { cols, frozenL, frozenR, fullIds } = ctx.now();
    const target = cols[ci];
    if (id == null || !target || id === target.id || !ownDrag(e)) return;
    const from = cols.findIndex((c) => c.id === id);
    if (from < 0 || zone(from, frozenL, frozenR, cols.length) !== zone(ci, frozenL, frozenR, cols.length)) return;
    e.preventDefault();
    ctx.setOrder(moveColumn(fullIds, id, target.id, before));
  },

  end() {
    dragged = null;
    unmark();
    autoStop();
  },

  // Entri menu "Geser kiri/kanan": langkah satu kolom di dalam seksi sendiri.
  menu(ctx, id) {
    const { cols, frozenL, frozenR } = ctx.now();
    const n = cols.length;
    const ci = cols.findIndex((c) => c.id === id);
    if (ci < 0) return null;
    const z = zone(ci, frozenL, frozenR, n);
    const lo = z === 0 ? 0 : z === 1 ? frozenL : n - frozenR;
    const hi = z === 0 ? frozenL : z === 1 ? n - frozenR : n;
    return {
      left: ci > lo,
      right: ci + 1 < hi,
      move(dir) {
        // Urutan dibaca ulang saat klik, bukan saat menu dibuka.
        const cur = ctx.now();
        const at = cur.cols.findIndex((c) => c.id === id);
        const target = cur.cols[at + dir];
        if (at >= 0 && target && zone(at, cur.frozenL, cur.frozenR, cur.cols.length) === zone(at + dir, cur.frozenL, cur.frozenR, cur.cols.length)) {
          ctx.setOrder(moveColumn(cur.fullIds, id, target.id, dir < 0));
        }
      },
    };
  },
};

export default api;
