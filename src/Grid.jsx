import React, { forwardRef, lazy, Suspense, useDeferredValue, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { useBrowserLayoutEffect } from './useBrowserLayoutEffect.js';
import { Skeleton } from './Skeleton.jsx';
import { Icon } from './Icon.jsx';
import { useDeskUI } from './providerContext.js';
import { useLocale, parseLocaleNumber } from './locale.js';
import { cx, clamp, startDrag, useControlled } from './utils.js';
import { applyOrder, moveColumn, zone } from './grid-order.js';

const GridFeatures = /* @__PURE__ */ lazy(() => import('./GridFeatures.jsx'));
// Seret-lepas & menu geser kolom dimuat lazy saat `reorderable`; urutan kolom
// dan geometri kolom beku (leftSplit/rightSplit) diterapkan sinkron di sini.
const loadReorder = () => import('./GridReorder.jsx');
const loadColumnTools = () => import('./GridColumnTools.jsx');
const CellEditor = /* @__PURE__ */ lazy(loadColumnTools);
const EMPTY_ROWS = [];

/**
 * Data grid bergaya DHTMLX.
 *
 * Fitur: virtual scrolling, urut kolom, ubah lebar kolom, kolom beku (leftSplit, rightSplit),
 * susun kolom lewat seret atau menu (reorderable, columnOrder),
 * filter di header, total di footer, pengelompokan baris (groupBy + panel seret),
 * mode TreeGrid (treeColumn), sembunyikan/tampilkan kolom (klik kanan header),
 * seleksi tunggal/banyak, navigasi keyboard, edit di tempat, salin Ctrl+C.
 *
 * columns: [{
 *   id, header, width, minWidth, align, hidden, sortable, editable, options,
 *   type: 'text'|'number'|'date'|'check',
 *   format(v,row), render(row), value(row)          // value: nilai turunan untuk urut/filter/total
 *   filter: 'text'|'select',                          // filter di header
 *   summary: 'sum'|'avg'|'min'|'max'|'count'|fn(rows) // total di footer & baris grup
 *   summaryFormat(v)
 * }]
 */

const AGG = {
  sum: (v) => v.reduce((s, x) => s + (Number(x) || 0), 0),
  avg: (v) => (v.length ? AGG.sum(v) / v.length : 0),
  min: (v) => (v.length ? Math.min(...v.map(Number)) : null),
  max: (v) => (v.length ? Math.max(...v.map(Number)) : null),
  count: (v) => v.length,
};
const valueOf = (col) => col.value || ((r) => r[col.id]);
const compareLabels = (a, b, locale) => String(a).localeCompare(String(b), locale, { numeric: true });
export function aggregate(col, rows) {
  if (!col.summary) return null;
  if (typeof col.summary === 'function') return col.summary(rows);
  const f = valueOf(col);
  return AGG[col.summary](rows.map(f));
}
const fmtSummary = (col, v) => {
  if (v == null) return '';
  if (col.summary === 'count') return v;
  const format = col.summaryFormat || col.format;
  if (format) return format(v, {});
  return typeof v === 'number' ? Math.round(v * 100) / 100 : v;
};

/** Uji teks filter. Kolom angka mendukung >100, <=5, =0, 10..20 */
function matchFilter(col, raw, f, locale) {
  if (f == null || f === '') return true;
  if (col.filter === 'select') return String(raw) === f;
  if (col.type === 'number') {
    const n = Number(raw);
    const m = /^\s*(>=|<=|>|<|=)?\s*(-?[\d.,]+?)\s*(?:\.\.\s*(-?[\d.,]+))?\s*$/.exec(f);
    if (m) {
      const a = parseLocaleNumber(m[2], locale);
      if (!Number.isNaN(a)) {
        if (m[3] != null) {
          const b = parseLocaleNumber(m[3], locale);
          if (!Number.isNaN(b)) return n >= a && n <= b;
        } else {
          switch (m[1]) { case '>': return n > a; case '<': return n < a; case '>=': return n >= a; case '<=': return n <= a; default: return n === a; }
        }
      }
    }
  }
  const shown = col.format && col.type !== 'number' ? col.format(raw, {}) : raw;
  return String(shown ?? '').toLowerCase().includes(f.toLowerCase());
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

export const Grid = /* @__PURE__ */ forwardRef(function Grid(props, ref) {
  const [sort, setSort] = useState(null);
  const [filters, setFilters] = useState({});
  const [group, setGroup] = useControlled(props.groupBy, props.defaultGroupBy ?? null, props.onGroupByChange);
  const enhanced = props.onRequest || props.stateKey;
  const view = React.createElement(enhanced ? GridFeatures : GridView, {
    ...props, query: { sort, setSort, filters, setFilters, group, setGroup }, gridRef: ref, View: GridView,
  });
  return enhanced ? <Suspense fallback={null}>{view}</Suspense> : view;
});

function GridView({
  columns, data = EMPTY_ROWS, rowHeight = 28, selection = 'single', selected, defaultSelected = [],
  onSelectionChange, onCellEdit, onRowDoubleClick, onContextMenu, rowNumbers = false,
  leftSplit = 0, rightSplit = 0, groupable = false, reorderable = false,
  columnOrder, defaultColumnOrder, onColumnOrderChange,
  treeColumn, footerSummary, emptyText, className, style, footer, getRowClass,
  onDataView, loading = false, query, server, gridRef, columnState,
}) {
  const ui = useDeskUI();
  const { locale, intlLocale, t } = useLocale();
  const empty = emptyText ?? t('noData');
  const defaultWidths = useState(() => Object.fromEntries(columns.map((c) => [c.id, c.width || 120])));
  const defaultHidden = useState(() => new Set(columns.filter((c) => c.hidden).map((c) => c.id)));
  const [widths, setWidths, hidden, setHidden] = columnState ?? [...defaultWidths, ...defaultHidden];
  const { sort, setSort, filters, setFilters, group, setGroup } = query;
  const remote = !!server;
  const [closed, setClosed] = useState(() => new Set());
  const [expanded, setExpanded] = useState(() => {
    const s = new Set();
    const go = (rs) => rs.forEach((r) => { if (r.open) s.add(r.id); if (r.items) go(r.items); });
    if (treeColumn) go(data);
    return s;
  });
  const [sel, setSel] = useControlled(selected, defaultSelected, onSelectionChange);
  const [focus, setFocus] = useState({ r: -1, c: 0 });
  const [edit, setEdit] = useState(null);
  const [vp, setVp] = useState({ top: 0, left: 0, h: 300, w: 0 });
  const [dropHint, setDropHint] = useState(false);
  const body = useRef(null);
  const anchor = useRef(null);
  const resizing = useRef(false);
  const committed = useRef(null);

  useBrowserLayoutEffect(() => {
    const el = body.current;
    const ro = new ResizeObserver(() => setVp((v) => ({ ...v, h: el.clientHeight, w: el.clientWidth })));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const resetKey = server?.resetKey;
  useBrowserLayoutEffect(() => {
    if (!resetKey) return;
    body.current.scrollTop = 0;
    setVp((v) => ({ ...v, top: 0 }));
    setFocus({ r: -1, c: 0 });
    setEdit(null);
    anchor.current = null;
    setClosed(new Set());
  }, [resetKey]);

  // Urutan kolom sinkron; hasil di-memo pada ISI daftar sehingga array literal
  // (columnOrder={[...]}) atau urutan tersimpan tak memicu loop render.
  const [order, setOrder] = useControlled(columnOrder, defaultColumnOrder ?? null, onColumnOrderChange);
  const orderKey = Array.isArray(order) ? JSON.stringify(order) : '';
  const ordered = useMemo(() => applyOrder(columns, order), [columns, orderKey]);
  const cols = useMemo(() => ordered.filter((c) => !hidden.has(c.id)), [ordered, hidden]);
  const fullIds = useMemo(() => ordered.map((c) => c.id), [ordered]);

  // Penangan seret & menu geser dimuat lazy lewat efek; tampilan grid dirender
  // penuh lebih dulu dan tak bergantung pada potongan ini.
  const [reorder, setReorder] = useState(null);
  useEffect(() => {
    if (!reorderable || reorder) return;
    let live = true;
    loadReorder().then((m) => { if (live) setReorder(() => m.default); }, () => {}); // gagal dimuat: grid tetap jalan, geser lewat keyboard
    return () => { live = false; };
  }, [reorderable, reorder]);

  const hasFilters = cols.some((c) => c.filter);
  const showFooter = footerSummary ?? cols.some((c) => c.summary);
  const colById = useMemo(() => Object.fromEntries(columns.map((c) => [c.id, c])), [columns]);

  /* ---------- pipeline data: filter -> urut -> pohon/grup -> daftar tampil ---------- */
  const cmp = useMemo(() => {
    if (remote || !sort) return null;
    const col = colById[sort.id];
    const key = (col && (col.sortValue || col.value)) || ((r) => r[sort.id]);
    const m = sort.dir === 'asc' ? 1 : -1;
    return (a, b) => {
      const x = key(a), y = key(b);
      if (x == null) return -m;
      if (y == null) return m;
      if (typeof x === 'number' && typeof y === 'number') return (x - y) * m;
      return compareLabels(x, y, intlLocale) * m;
    };
  }, [remote, sort, colById, intlLocale]);

  // useDeferredValue: ketikan di filter tetap responsif, penyaringan ribuan baris menyusul
  const deferredFilters = useDeferredValue(filters);
  const activeFilters = useMemo(() => Object.entries(deferredFilters).filter(([k, v]) => v && colById[k]), [deferredFilters, colById]);
  const passes = (r) => activeFilters.every(([k, f]) => matchFilter(colById[k], valueOf(colById[k])(r), f, locale));

  const { items, leafRows } = useMemo(() => {
    const out = [];
    const leaves = [];
    if (treeColumn) {
      // TreeGrid: node tetap tampil bila dirinya atau turunannya lolos filter
      const keep = (r) => passes(r) || (r.items || []).some(keep);
      const go = (rs, level) => {
        let list = rs.filter(keep);
        if (cmp) list = [...list].sort(cmp);
        list.forEach((r) => {
          const kids = r.items && r.items.length;
          out.push({ kind: 'row', row: r, level, kids });
          leaves.push(r);
          if (kids && (expanded.has(r.id) || activeFilters.length)) go(r.items, level + 1);
        });
      };
      go(data, 0);
      return { items: out, leafRows: leaves };
    }
    let rows = !remote && activeFilters.length ? data.filter(passes) : data;
    if (cmp) rows = [...rows].sort(cmp);
    if (group && colById[group]) {
      const gcol = colById[group];
      const map = new Map();
      rows.forEach((r) => { const k = valueOf(gcol)(r); if (!map.has(k)) map.set(k, []); map.get(k).push(r); });
      const keys = [...map.keys()];
      if (!remote) keys.sort((a, b) => compareLabels(a, b, intlLocale));
      keys.forEach((k) => {
        const rs = map.get(k);
        out.push({ kind: 'group', key: k, rows: rs, col: gcol });
        if (!closed.has(String(k))) rs.forEach((r) => out.push({ kind: 'row', row: r, level: 0 }));
      });
    } else rows.forEach((r) => out.push({ kind: 'row', row: r, level: 0 }));
    return { items: out, leafRows: rows };
  }, [data, cmp, activeFilters, group, closed, expanded, treeColumn, colById, locale, intlLocale, remote]);

  useEffect(() => { if (onDataView) onDataView(leafRows); }, [leafRows]);

  const selSet = useMemo(() => new Set(sel), [sel]);
  const rnW = rowNumbers ? 46 : 0;
  const totalW = rnW + cols.reduce((s, c) => s + (widths[c.id] || 120), 0);
  const frozen = Math.min(leftSplit, cols.length);
  // zoneR: seksi kanan yang diminta, tetap jadi batas geser walau bekunya dilepas.
  const zoneR = Math.max(0, Math.min(rightSplit, cols.length - frozen));
  let frozenR = zoneR;
  const frozenW = rnW + cols.slice(0, frozen).reduce((s, c) => s + (widths[c.id] || 120), 0);
  let rightW = cols.slice(cols.length - frozenR).reduce((s, c) => s + (widths[c.id] || 120), 0);
  // Kolom beku menutup seluruh lebar grid: lepas sisi kanan (kiri dipertahankan)
  // agar area gulir tetap ada; pulih sendiri saat grid kembali lebih lebar.
  if (frozenR && vp.w && frozenW + rightW >= vp.w) { frozenR = 0; rightW = 0; }
  const stickyLeft = useMemo(() => {
    const left = {};
    let width = rnW;
    cols.slice(0, frozen).forEach((c) => { left[c.id] = width; width += widths[c.id] || 120; });
    return left;
  }, [cols, frozen, widths, rnW]);
  // Tanpa luapan, kolom kanan tidak menempel di tepi, jadi tuasnya tetap di sisi kanan.
  const leftHandle = (c) => stickyRight[c.id] != null && totalW > vp.w;
  const stickyRight = useMemo(() => {
    const right = {};
    let width = 0;
    for (let i = cols.length - 1; i >= cols.length - frozenR; i--) { right[cols[i].id] = width; width += widths[cols[i].id] || 120; }
    return right;
  }, [cols, frozenR, widths]);

  const start = Math.max(0, Math.floor(vp.top / rowHeight) - 4);
  const end = Math.min(items.length, Math.ceil((vp.top + vp.h) / rowHeight) + 4);

  useEffect(() => { if (focus.r >= items.length) setFocus((f) => ({ ...f, r: items.length - 1 })); }, [items.length]);

  /* ---------- aksi ---------- */
  const syncScroll = (el) => setVp((v) => ({ ...v, top: el.scrollTop, left: el.scrollLeft }));

  const ensureVisible = (r) => {
    const el = body.current;
    if (!el || r < 0) return false;
    const top = r * rowHeight;
    const next = Math.min(top, Math.max(el.scrollTop, top + rowHeight - el.clientHeight));
    if (next !== el.scrollTop) {
      el.scrollTop = next;
      syncScroll(el);
    }
    return true;
  };

  const setFilter = (id, input) => {
    if (!Object.hasOwn(colById, id)) return false;
    const value = String(input ?? '');
    setFilters((f) => (f[id] ?? '') === value ? f : { ...f, [id]: value });
    return true;
  };

  useBrowserLayoutEffect(() => {
    committed.current = { items, cols, leafRows, sel, loading, ensureVisible, setFilter, fullIds, frozenL: frozen, frozenR: zoneR, frozenW, rightW };
  });
  // Fokus sel mengikuti kolomnya setelah penyusunan ulang bentuk apa pun.
  const prevCols = useRef(null);
  const keyMove = useRef(false);
  useBrowserLayoutEffect(() => {
    const prev = prevCols.current;
    prevCols.current = cols;
    if (!prev || prev === cols) return;
    const at = cols.findIndex((col) => col.id === prev[focus.c]?.id);
    // Kolom fokus yang disembunyikan digantikan kolom terdekat yang masih ada.
    const c = at >= 0 ? at : Math.max(0, Math.min(focus.c, cols.length - 1));
    if (c !== focus.c) setFocus((f) => ({ ...f, c }));
    if (keyMove.current) scrollColIntoView(c);
    keyMove.current = false;
  }, [cols]);
  useImperativeHandle(gridRef, () => ({
    scrollToRow(id) {
      const { items, loading, ensureVisible } = committed.current;
      return !loading && ensureVisible(items.findIndex((item) => item.row?.id === id));
    },
    getSelected: () => committed.current.sel.slice(),
    setFilter: (id, value) => committed.current.setFilter(id, value),
    exportCSV: (separator) => serializeCSV(committed.current.cols, committed.current.leafRows, separator),
  }), []);

  const selectRow = (i, e = {}) => {
    const it = items[i];
    if (!it || it.kind !== 'row') return;
    const id = it.row.id;
    if (selection === 'multi' && e.shiftKey && anchor.current != null) {
      const a = Math.min(anchor.current, i), b = Math.max(anchor.current, i);
      setSel(items.slice(a, b + 1).filter((x) => x.kind === 'row').map((x) => x.row.id));
      return;
    }
    if (selection === 'multi' && (e.ctrlKey || e.metaKey)) setSel(selSet.has(id) ? sel.filter((x) => x !== id) : [...sel, id]);
    else if (selection !== 'none') setSel([id]);
    anchor.current = i;
  };

  const toggleGroup = (k) => setClosed((s) => { const n = new Set(s); const key = String(k); n.has(key) ? n.delete(key) : n.add(key); return n; });
  const toggleNode = (id) => setExpanded((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });

  const sortBy = (c) => {
    if (c.sortable === false) return;
    setSort((current) => {
      const direction = current?.id === c.id ? current.dir : null;
      return direction === 'desc' ? null : { id: c.id, dir: direction === 'asc' ? 'desc' : 'asc' };
    });
  };

  const resizeCol = (c, e) => {
    e.stopPropagation();
    resizing.current = true;
    const w0 = widths[c.id] || 120;
    // Kolom beku kanan: tuas di tepi kiri sehingga seret ke kiri memperlebar.
    const flip = leftHandle(c);
    startDrag(e, (dx) => setWidths((w) => ({ ...w, [c.id]: Math.max(c.minWidth || 40, w0 + (flip ? -dx : dx)) })), () => { resizing.current = false; }, 'col-resize');
  };

  const headerMenu = (event, column) => ui?.showContextMenu(event, {
    gridHeader: { column, columns, query, hidden, treeColumn, setHidden, setClosed, autoFit, filtered: activeFilters.length,
      reorder: rctx && reorder.menu(rctx, column.id) },
  });

  const autoFit = async (c) => {
    const { fitColumn } = await loadColumnTools();
    fitColumn(c, leafRows, body.current, widths[c.id], setWidths);
  };

  const editCell = (row, col, error) => setEdit({ r: row.id, c: col.id, error });

  const commit = (row, col, value) => {
    const error = col.validate?.(value, row);
    if (error) {
      if (col.type === 'check') editCell(row, col, error);
      return error;
    }
    setEdit(null);
    if (value !== row[col.id]) onCellEdit?.(row.id, col.id, value, row);
  };

  const copySelection = () => {
    const rows = leafRows.filter((r) => selSet.has(r.id));
    if (!rows.length || !navigator.clipboard) return;
    const tsv = rows.map((r) => cols.map((c) => { const v = r[c.id]; return c.format ? c.format(v, r) : c.value ? c.value(r) : v ?? ''; }).join('\t')).join('\n');
    navigator.clipboard.writeText(tsv).catch(() => {});
  };

  const scrollColIntoView = (c) => {
    const el = body.current;
    if (!el || c < frozen || c >= cols.length - frozenR) return;
    const x0 = rnW + cols.slice(0, c).reduce((s2, k) => s2 + (widths[k.id] || 120), 0);
    const x1 = x0 + (widths[cols[c].id] || 120);
    if (x0 - frozenW < el.scrollLeft) el.scrollLeft = x0 - frozenW;
    else if (x1 > el.scrollLeft + el.clientWidth - rightW) el.scrollLeft = x1 - el.clientWidth + rightW;
  };

  const onKey = (e) => {
    if (edit && e.key === 'Escape') {
      e.preventDefault();
      return setEdit(null);
    }
    const n = items.length;
    if (!n) return;
    // Alt+Shift+Panah: geser kolom bersel fokus satu langkah di dalam seksinya.
    if (reorderable && e.altKey && e.shiftKey && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
      const dir = e.key === 'ArrowLeft' ? -1 : 1;
      const z = zone(focus.c, frozen, zoneR, cols.length);
      const lo = z === 0 ? 0 : z === 1 ? frozen : cols.length - zoneR;
      const hi = z === 0 ? frozen : z === 1 ? cols.length - zoneR : cols.length;
      const target = cols[focus.c + dir];
      e.preventDefault();
      if (target && focus.c + dir >= lo && focus.c + dir < hi) {
        keyMove.current = true;
        setOrder(moveColumn(fullIds, cols[focus.c].id, target.id, dir < 0));
      }
      return;
    }
    const page = Math.max(1, Math.floor(vp.h / rowHeight) - 1);
    let r = focus.r, c = focus.c;
    const it = items[r];
    const row = it?.row, col = cols[c];
    switch (e.key) {
      case 'ArrowDown': r = Math.min(n - 1, r + 1); break;
      case 'ArrowUp': r = Math.max(0, r - 1); break;
      case 'PageDown': r = Math.min(n - 1, r + page); break;
      case 'PageUp': r = Math.max(0, r - page); break;
      case 'Home': r = 0; break;
      case 'End': r = n - 1; break;
      case 'ArrowRight':
        if (it && it.kind === 'group' && closed.has(String(it.key))) return toggleGroup(it.key);
        if (it?.kids && !expanded.has(row.id) && col?.id === treeColumn) return toggleNode(row.id);
        c = Math.min(cols.length - 1, c + 1); break;
      case 'ArrowLeft':
        if (it && it.kind === 'group' && !closed.has(String(it.key))) return toggleGroup(it.key);
        if (it?.kids && expanded.has(row.id) && col?.id === treeColumn) return toggleNode(row.id);
        c = Math.max(0, c - 1); break;
      case 'Enter': case 'F2':
        if (it && it.kind === 'group') { toggleGroup(it.key); e.preventDefault(); return; }
        if (row && col?.editable && col.type !== 'check') { editCell(row, col); e.preventDefault(); }
        else if (e.key === 'Enter' && row) onRowDoubleClick?.(row);
        return;
      case ' ':
        if (row && col?.type === 'check' && col.editable && onCellEdit) {
          commit(row, col, !row[col.id]); e.preventDefault();
        }
        return;
      case 'a': case 'A':
        if ((e.ctrlKey || e.metaKey) && selection === 'multi') { setSel(leafRows.map((x) => x.id)); e.preventDefault(); }
        return;
      case 'c': case 'C':
        if (e.ctrlKey || e.metaKey) copySelection();
        return;
      default: return;
    }
    e.preventDefault();
    r = clamp(r, 0, n - 1);
    setFocus({ r, c });
    if (r !== focus.r) selectRow(r, e.shiftKey && selection === 'multi' ? { shiftKey: true } : {});
    ensureVisible(r);
    scrollColIntoView(c); // gulir horizontal agar sel fokus terlihat
  };

  /* ---------- render ---------- */
  const filterOptions = useMemo(() => {
    const o = {};
    cols.filter((c) => c.filter === 'select').forEach((c) => {
      if (remote) { o[c.id] = c.filterOptions ?? []; return; }
      const set = new Set();
      const go = (rs) => rs.forEach((r) => { set.add(valueOf(c)(r)); if (r.items) go(r.items); });
      go(data);
      o[c.id] = [...set].sort((a, b) => compareLabels(a, b, intlLocale));
    });
    return o;
  }, [cols, data, intlLocale, remote]);

  // Kolom beku kanan: header bergeser melawan translasi baris, isi memakai sticky right.
  const stickyAt = (id) => stickyLeft[id] != null ? { left: stickyLeft[id] }
    : stickyRight[id] != null ? { right: stickyRight[id] } : null;
  const headShift = Math.min(0, vp.left + (body.current ? body.current.clientWidth : totalW) - totalW);
  const pinnedStyle = (s, head) => head
    ? { position: 'relative', zIndex: 2, transform: `translateX(${s.right != null ? headShift : vp.left}px)` }
    : { position: 'sticky', left: s.left, right: s.right, zIndex: 1 };
  const headerStyle = { width: totalW, transform: `translateX(${-vp.left}px)` };
  const hstyle = (c) => ({
    width: widths[c.id],
    ...(stickyAt(c.id) ? pinnedStyle(stickyAt(c.id), true) : null),
  });
  const cstyle = (c) => ({
    width: widths[c.id],
    textAlign: c.align || (c.type === 'number' ? 'right' : null),
    ...(stickyAt(c.id) ? pinnedStyle(stickyAt(c.id), false) : null),
  });
  const rnStyle = (head) => ({ width: rnW, ...(frozen ? pinnedStyle({ left: 0 }, head) : null) });
  const splitCls = (ci) => [ci === frozen - 1 && 'is-split', ci === cols.length - frozenR && 'is-rsplit'].filter(Boolean).join(' ');
  const alignCls = (c) => (c.align === 'right' || (!c.align && c.type === 'number') ? 'is-num' : null);
  const rctx = reorderable && reorder ? { setOrder, now: () => committed.current ?? { cols, frozenL: frozen, frozenR: zoneR, fullIds, frozenW, rightW } } : null;

  const cellContent = (row, col, level, kids) => {
    let content;
    if (col.render) content = col.render(row);
    else if (col.type === 'check') {
      const v = row[col.id];
      content = (
        <span className={cx('dui-check-box is-sm', v && 'is-on')}
          onClick={(e) => { e.stopPropagation(); if (col.editable && onCellEdit) commit(row, col, !v); }} />
      );
    } else {
      const v = col.value ? col.value(row) : row[col.id];
      content = col.format ? col.format(v, row) : v;
    }
    if (edit && edit.r === row.id && edit.c === col.id) {
      return (
        <Suspense fallback={content}>
          <CellEditor col={col} value={row[col.id]} checkError={edit.error}
            onCommit={(value) => commit(row, col, value)} onCancel={() => setEdit(null)}>
            {content}
          </CellEditor>
        </Suspense>
      );
    }
    if (treeColumn && col.id === treeColumn) {
      return (
        <span className="dui-treecell" style={{ paddingLeft: level * 18 }}>
          <span className="dui-tree-twisty" onClick={(e) => { e.stopPropagation(); if (kids) toggleNode(row.id); }}>
            {kids ? <Icon name={expanded.has(row.id) || activeFilters.length ? 'chevron-down' : 'chevron-right'} size={14} /> : null}
          </span>
          {row.icon !== false && <Icon name={row.icon || (kids ? (expanded.has(row.id) ? 'folder-open' : 'folder') : 'file')} className="dui-tree-icon" />}
          <span className="dui-treecell-text">{content}</span>
        </span>
      );
    }
    return content;
  };

  const tip = (row, col) => {
    if (col.tooltip === false || col.render || col.type === 'check') return undefined;
    const v = col.value ? col.value(row) : row[col.id];
    const s = col.format ? col.format(v, row) : v;
    return typeof s === 'string' || typeof s === 'number' ? String(s) : undefined;
  };

  return (
    <div className={cx('dui-grid', className)} style={style}>
      {groupable && !treeColumn && (
        <div className={cx('dui-grid-group', dropHint && 'is-drop')}
          onDragOver={(e) => { if (e.dataTransfer.types.includes('text/dui-col')) { e.preventDefault(); setDropHint(true); } }}
          onDragLeave={() => setDropHint(false)}
          onDrop={(e) => { const id = e.dataTransfer.getData('text/dui-col'); setDropHint(false); if (id) { setGroup(id); setClosed(new Set()); } }}>
          <Icon name="layers" size={14} />
          {group && colById[group]
            ? (
              <span className="dui-chip">
                {colById[group].header}
                <button type="button" aria-label={t('gridUngroup')} onClick={() => setGroup(null)}><Icon name="close" size={11} /></button>
              </span>
            )
            : <span className="dui-grid-group-hint">{t('gridGroupHint')}</span>}
          {group && (
            <>
              <button type="button" className="dui-linkbtn" onClick={() => setClosed(new Set())}>{t('gridExpandAll')}</button>
              <button type="button" className="dui-linkbtn" onClick={() => setClosed(new Set(items.filter((x) => x.kind === 'group').map((x) => String(x.key))))}>{t('gridCollapseAll')}</button>
            </>
          )}
        </div>
      )}
      <div className="dui-grid-head">
        <div className="dui-grid-hrow" style={headerStyle}>
          {rowNumbers && <div className="dui-grid-hcell is-rn" style={rnStyle(true)}>#</div>}
          {cols.map((c, ci) => (
            <div key={c.id} draggable={!!rctx || (groupable && !treeColumn)}
              onDragStart={(e) => { if (resizing.current) { e.preventDefault(); return; } e.dataTransfer.setData('text/dui-col', c.id); e.dataTransfer.effectAllowed = 'move'; reorder?.dragStart(e, c.id); }}
              {...(rctx ? reorder.dnd(rctx, ci) : null)}
              className={cx('dui-grid-hcell', c.sortable !== false && 'is-sortable', sort && sort.id === c.id && 'is-sorted', splitCls(ci))}
              style={{ ...hstyle(c), justifyContent: c.align === 'right' || (!c.align && c.type === 'number') ? 'flex-end' : c.align === 'center' || c.type === 'check' ? 'center' : null }}
              onClick={() => sortBy(c)} onContextMenu={(e) => headerMenu(e, c)}
              title={t('gridHeaderHint')}>
              <span className="dui-grid-htext">{c.header}</span>
              {sort && sort.id === c.id && <Icon name={sort.dir === 'asc' ? 'chevron-up' : 'chevron-down'} size={12} />}
              {filters[c.id] && <Icon name="filter" size={11} className="dui-grid-hfilter" />}
              <div className="dui-grid-resizer" style={leftHandle(c) ? { left: 0, right: 'auto' } : undefined}
                onPointerDown={(e) => resizeCol(c, e)} onClick={(e) => e.stopPropagation()}
                onDoubleClick={(e) => { e.stopPropagation(); autoFit(c); }} />
            </div>
          ))}
        </div>
        {hasFilters && (
          <div className="dui-grid-hrow is-filter" style={headerStyle}>
            {rowNumbers && <div className="dui-grid-hcell is-rn" style={rnStyle(true)}><Icon name="filter" size={12} /></div>}
            {cols.map((c, ci) => (
              <div key={c.id} className={cx('dui-grid-hcell is-filter', splitCls(ci))} style={hstyle(c)}
                onFocus={() => scrollColIntoView(ci)}>
                {c.filter === 'select' ? (
                  <select className="dui-input dui-grid-finput" value={filters[c.id] ?? ''} aria-label={t('gridFilterColumn', { column: c.header })}
                    onChange={(e) => setFilter(c.id, e.target.value)}>
                    <option value="">{t('gridFilterAll')}</option>
                    {(filterOptions[c.id] || []).map((o) => <option key={String(o)} value={String(o)}>{c.format && c.type !== 'number' ? c.format(o, {}) : String(o)}</option>)}
                  </select>
                ) : c.filter ? (
                  <input className="dui-input dui-grid-finput" value={filters[c.id] ?? ''} aria-label={t('gridFilterColumn', { column: c.header })}
                    placeholder={c.type === 'number' ? t('gridFilterNumberPlaceholder') : t('gridFilterTextPlaceholder')}
                    onChange={(e) => setFilter(c.id, e.target.value)} />
                ) : null}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="dui-grid-body" ref={body} tabIndex={0} onKeyDown={onKey}
        onScroll={(e) => {
          const el = e.currentTarget;
          syncScroll(el);
          server?.onScroll?.(el, rowHeight);
        }}>
        <div className="dui-grid-canvas" style={{ height: loading ? 0 : Math.max(items.length * rowHeight, 1), width: totalW }}>
          {!loading && items.slice(start, end).map((it, k) => {
            const ri = start + k;
            if (it.kind === 'group') {
              const open = !closed.has(String(it.key));
              return (
                <div key={'g:' + it.key} className={cx('dui-grid-row is-group', focus.r === ri && 'is-focus')}
                  style={{ top: ri * rowHeight, height: rowHeight, width: totalW }}
                  onPointerDown={() => setFocus((f) => ({ ...f, r: ri }))} onClick={() => toggleGroup(it.key)}>
                  {rowNumbers && <div className="dui-grid-cell is-rn" style={rnStyle(false)} />}
                  {cols.map((c, ci) => (
                    <div key={c.id} className={cx('dui-grid-cell', ci === 0 && 'is-glabel', splitCls(ci), alignCls(c))} style={cstyle(c)}>
                      {ci === 0 ? (
                        <span className="dui-grid-glabel">
                          <Icon name={open ? 'chevron-down' : 'chevron-right'} size={14} />
                          <span>{it.col.header}: <b>{it.col.format && it.col.type !== 'number' ? it.col.format(it.key, {}) : String(it.key)}</b></span>
                          <span className="dui-badge">{it.rows.length}</span>
                        </span>
                      ) : c.summary && c.summary !== 'count' ? <b>{fmtSummary(c, aggregate(c, it.rows))}</b> : null}
                    </div>
                  ))}
                </div>
              );
            }
            const row = it.row;
            return (
              <div key={row.id}
                className={cx('dui-grid-row', ri % 2 && 'is-odd', selSet.has(row.id) && 'is-selected', focus.r === ri && 'is-focus', getRowClass && getRowClass(row))}
                style={{ top: ri * rowHeight, height: rowHeight, width: totalW }}
                onPointerDown={(e) => { if (e.button === 2 && selSet.has(row.id)) return; selectRow(ri, e); }}
                onDoubleClick={() => onRowDoubleClick && onRowDoubleClick(row)}
                onContextMenu={(e) => {
                  if (!selSet.has(row.id)) selectRow(ri);
                  setFocus((f) => ({ ...f, r: ri }));
                  if (onContextMenu) onContextMenu(e, row);
                }}>
                {rowNumbers && <div className="dui-grid-cell is-rn" style={rnStyle(false)}>{server?.rowNumber(row, ri) ?? ri + 1}</div>}
                {cols.map((c, ci) => (
                  <div key={c.id} title={tip(row, c)}
                    className={cx('dui-grid-cell', focus.r === ri && focus.c === ci && 'is-cellfocus', c.type === 'check' && 'is-check', splitCls(ci), alignCls(c), c.cellClass && c.cellClass(row))}
                    style={cstyle(c)}
                    onPointerDown={() => setFocus({ r: ri, c: ci })}
                    onDoubleClick={(e) => { if (c.editable && c.type !== 'check') { e.stopPropagation(); editCell(row, c); } }}>
                    {cellContent(row, c, it.level, it.kids)}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
        {loading && (
          <div className="dui-grid-loading" role="status" aria-label={t('loadingData')}>
            {Array.from({ length: Math.ceil(vp.h / rowHeight) + 1 }, (_, r) => (
              <div key={r} className="dui-grid-row is-skel" style={{ height: rowHeight, width: totalW, position: 'relative' }}>
                {rowNumbers && <div className="dui-grid-cell is-rn" style={{ width: rnW }}><Skeleton width={16} height={9} /></div>}
                {cols.map((c, ci) => <div key={c.id} className="dui-grid-cell" style={{ width: widths[c.id] }}><Skeleton width={((ci * 23 + r * 17) % 45) + 40 + '%'} height={9} /></div>)}
              </div>
            ))}
          </div>
        )}
        {!loading && !server?.failed && items.length === 0 && <div className="dui-grid-empty">{empty}</div>}
      </div>

      {showFooter && !loading && (
        <div className="dui-grid-sum">
          <div className="dui-grid-hrow" style={headerStyle}>
            {rowNumbers && <div className="dui-grid-hcell is-rn" style={rnStyle(true)}>Σ</div>}
            {cols.map((c, ci) => (
              <div key={c.id} className={cx('dui-grid-hcell', splitCls(ci))}
                style={{ ...hstyle(c), justifyContent: c.align === 'right' || (!c.align && c.type === 'number') || c.summary ? 'flex-end' : null }}>
                {c.summary ? fmtSummary(c, aggregate(c, leafRows)) : ci === 0 ? t('gridTotal') : ''}
              </div>
            ))}
          </div>
        </div>
      )}
      {footer && <div className="dui-grid-foot">{footer}</div>}
      {server?.footer}
    </div>
  );
}
