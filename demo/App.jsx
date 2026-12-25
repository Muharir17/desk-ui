import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DeskUIProvider, THEMES, useContextMenu, useDialog, useMessage } from 'deskui/Provider';
import { useHotkeys } from 'deskui/Hotkeys';
import { MenuBar } from 'deskui/Menu';
import { Toolbar, ToolButton, ToolMenuButton, ToolSeparator, ToolSpacer, ToolLabel, StatusBar, StatusItem, Button } from 'deskui/Button';
import { Splitter, Pane, Panel, Tabs } from 'deskui/Layout';
import { Desktop, Window } from 'deskui/Window';
import { Grid, gridToCSV } from 'deskui/Grid';
import { Tree } from 'deskui/Tree';
import { Input, Combo, Calendar } from 'deskui/Form';
import { Icon } from 'deskui/Icon';
import { Ribbon } from 'deskui/Ribbon';
import { Sidebar } from 'deskui/Sidebar';
import { Avatar } from 'deskui/Avatar';
import { Skeleton, SkeletonText, SkeletonTable, SkeletonCards, SkeletonChart } from 'deskui/Skeleton';
import { makeProducts, CATEGORIES, WAREHOUSES, rupiah, num, dmy } from './data.js';
import { Properties, NewProduct, StockReport, CopyFooter } from './parts.jsx';

// Modul dimuat terpisah (code splitting): kode Dasbor/Chart, Katalog, dsb.
// baru diunduh saat modul itu pertama kali dibuka.
const Dashboard = lazy(() => import('./dashboard.jsx'));
const Catalog = lazy(() => import('./catalog.jsx'));
const Gallery = lazy(() => import('./gallery.jsx'));
const Guide = lazy(() => import('./guideview.jsx'));

/* Kerangka (skeleton) per modul, tampil saat kode/data modul sedang dimuat */
const SKELETON = {
  inventaris: () => <div className="flex flex-1 min-h-0 p-1.5 gap-1.5"><div className="hidden md:block w-[220px] p-3 rounded-dui border border-dui-border bg-dui-surface"><SkeletonText lines={12} lineHeight={11} gap={12} /></div><div className="flex-1 flex flex-col rounded-dui border border-dui-border overflow-hidden"><SkeletonTable rows={22} columns={8} /></div></div>,
  dasbor: () => (
    <div className="p-3 flex flex-col gap-3 flex-1 min-h-0 overflow-hidden">
      <div className="grid gap-3 grid-cols-[repeat(auto-fit,minmax(min(100%,190px),1fr))]">
        {[0, 1, 2, 3].map((i) => <div key={i} className="flex gap-3 items-center p-3 rounded-dui border border-dui-border bg-dui-surface"><Skeleton width={44} height={44} radius={6} /><SkeletonText lines={2} /></div>)}
      </div>
      <div className="grid gap-3 grid-cols-[repeat(auto-fit,minmax(min(100%,420px),1fr))]">
        {[0, 1].map((i) => <div key={i} className="p-3 rounded-dui border border-dui-border bg-dui-surface"><Skeleton width="45%" height={12} /><div className="h-3" /><SkeletonChart height={210} /></div>)}
      </div>
    </div>
  ),
  katalog: () => <SkeletonCards count={15} minItemWidth={210} />,
  komponen: () => <SkeletonCards count={9} minItemWidth={320} height={220} />,
  panduan: () => <div className="p-6 max-w-3xl mx-auto w-full flex flex-col gap-6">{[0, 1, 2].map((i) => <div key={i} className="flex flex-col gap-3"><Skeleton width="40%" height={16} /><SkeletonText lines={3} /><Skeleton height={110} /></div>)}</div>,
};

/** Simulasi pengambilan data dari server: skeleton tampil saat modul pertama kali dibuka. */
function useFirstLoad(key, delay) {
  const seen = useRef(new Set());
  const [, force] = useState(0);
  const loading = !seen.current.has(key);
  useEffect(() => {
    if (!loading) return undefined;
    const t = setTimeout(() => { seen.current.add(key); force((x) => x + 1); }, delay);
    return () => clearTimeout(t);
  }, [key, loading, delay]);
  return loading;
}

const store = {
  get(k, d) { try { const v = localStorage.getItem('deskui-demo:' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('deskui-demo:' + k, JSON.stringify(v)); } catch { /* abaikan */ } },
};

export default function Root({ initial = {} }) {
  const [theme, setTheme] = useState(initial.theme || store.get('theme', 'flat'));
  useEffect(() => store.set('theme', theme), [theme]);
  return (
    <DeskUIProvider theme={theme} className="h-dvh">
      <Main theme={theme} setTheme={setTheme} initial={initial} />
    </DeskUIProvider>
  );
}

const narrow = typeof window !== 'undefined' && window.innerWidth < 820;

function Main({ theme, setTheme, initial }) {
  const dialog = useDialog();
  const message = useMessage();
  const menu = useContextMenu();
  const mac = typeof navigator !== 'undefined' && /mac|iphone|ipad|ipod/i.test(navigator.userAgentData?.platform || navigator.platform || '');
  const keys = {
    new: mac ? '⌥N' : 'Alt+N', save: mac ? '⌘S' : 'Ctrl+S',
    undo: mac ? '⌘Z' : 'Ctrl+Z', redo: mac ? '⌘Y' : 'Ctrl+Y', delete: 'Del',
  };

  /* ---------- data + riwayat undo/redo ---------- */
  const [data, setData] = useState(() => initial.data || makeProducts(1200));
  const past = useRef([]);
  const future = useRef([]);
  const gridRef = useRef(null);
  const [, force] = useState(0);
  const commit = useCallback((fn) => {
    setData((d) => { past.current = [...past.current.slice(-49), d]; future.current = []; return fn(d); });
    force((x) => x + 1);
  }, []);
  const undo = () => { if (!past.current.length) return; setData((d) => { future.current = [d, ...future.current]; return past.current.pop(); }); force((x) => x + 1); };
  const redo = () => { if (!future.current.length) return; setData((d) => { past.current = [...past.current, d]; return future.current.shift(); }); force((x) => x + 1); };

  const [module, setModule] = useState(initial.module || store.get('module', 'inventaris'));
  useEffect(() => store.set('module', module), [module]);
  const [sel, setSel] = useState([1]);
  const [filter, setFilter] = useState('all');
  const [q, setQ] = useState('');
  const [tab, setTab] = useState('data');
  const [wins, setWins] = useState([]);
  const [view, setView] = useState(() => ({ left: !narrow, right: !narrow, status: true, ribbon: store.get('ribbon', !narrow), side: narrow }));
  useEffect(() => store.set('ribbon', view.ribbon), [view.ribbon]);
  const [group, setGroup] = useState(null);
  const [slow, setSlow] = useState(() => store.get('slow', false));
  useEffect(() => store.set('slow', slow), [slow]);
  const [reload, setReload] = useState(0);
  const loading = useFirstLoad(module + ':' + reload, slow ? 1800 : 450);
  const [gridRows, setGridRows] = useState(null);

  const openWin = (type, extra = {}) => setWins((w) => (w.some((x) => x.type === type && !extra.multi) ? w : [...w, { id: type + Date.now(), type, ...extra }]));
  const closeWin = (id) => setWins((w) => w.filter((x) => x.id !== id));

  /* ---------- turunan ---------- */
  const rows = useMemo(() => {
    let r = data;
    if (filter.startsWith('cat:')) r = r.filter((x) => x.kategori === filter.slice(4));
    if (filter.startsWith('wh:')) r = r.filter((x) => x.gudang === filter.slice(3));
    if (filter === 'low') r = r.filter((x) => x.stok < 20);
    if (filter === 'off') r = r.filter((x) => !x.aktif);
    if (q.trim()) { const s = q.toLowerCase(); r = r.filter((x) => x.nama.toLowerCase().includes(s) || x.kode.toLowerCase().includes(s)); }
    return r;
  }, [data, filter, q]);
  const shownRows = gridRows || rows;
  const current = data.find((x) => x.id === sel[0]);

  const tree = useMemo(() => {
    const count = (f) => data.filter(f).length;
    return [
      { id: 'all', text: 'Semua produk', icon: 'box', open: true, badge: data.length, items: [
        { id: 'grp-cat', text: 'Kategori', open: true, items: CATEGORIES.map((c) => ({ id: 'cat:' + c, text: c, icon: 'tag', badge: count((x) => x.kategori === c) })) },
        { id: 'grp-wh', text: 'Gudang', open: true, items: WAREHOUSES.map((w) => ({ id: 'wh:' + w, text: w, icon: 'warehouse', badge: count((x) => x.gudang === w) })) },
        { id: 'low', text: 'Stok menipis', icon: 'warning', badge: count((x) => x.stok < 20) },
        { id: 'off', text: 'Nonaktif', icon: 'lock', badge: count((x) => !x.aktif) },
      ] },
    ];
  }, [data]);

  // data hierarkis untuk TreeGrid: Gudang → Kategori → Produk
  const treeData = useMemo(() => WAREHOUSES.map((w) => {
    const inW = data.filter((r) => r.gudang === w);
    return {
      id: 'tw:' + w, nama: w, icon: 'warehouse', open: w === WAREHOUSES[0], kind: 'g',
      items: CATEGORIES.map((c) => {
        const inC = inW.filter((r) => r.kategori === c);
        return { id: 'tc:' + w + c, nama: c, icon: 'tag', kind: 'k', open: w === WAREHOUSES[0] && c === CATEGORIES[0], items: inC.map((r) => ({ ...r, kind: 'p' })) };
      }),
    };
  }), [data]);
  const sumTree = (n, f) => (n.items ? n.items.reduce((s, x) => s + sumTree(x, f), 0) : f(n));

  /* ---------- aksi ---------- */
  const update = (id, patch) => commit((d) => d.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  const remove = async (ids = sel) => {
    if (!ids.length) return;
    const ok = await dialog.confirm(ids.length === 1
      ? `Hapus produk "${data.find((x) => x.id === ids[0])?.nama}"?`
      : `Hapus ${ids.length} produk terpilih?`, { type: 'warning', title: 'Hapus produk' });
    if (!ok) return;
    const s = new Set(ids);
    commit((d) => d.filter((r) => !s.has(r.id)));
    setSel([]);
    message({ text: `${ids.length} produk dihapus. Pilih Edit > Batalkan untuk mengembalikannya.`, type: 'warning' });
  };
  const duplicate = (row) => {
    const id = Math.max(...data.map((x) => x.id)) + 1;
    commit((d) => [...d, { ...row, id, kode: 'PRD-' + String(id).padStart(5, '0'), nama: row.nama + ' (salinan)' }]);
    setSel([id]);
    message({ text: 'Produk diduplikat.', type: 'success' });
  };
  const addProduct = (p) => {
    const id = Math.max(0, ...data.map((x) => x.id)) + 1;
    commit((d) => [...d, { ...p, id, kode: 'PRD-' + String(id).padStart(5, '0') }]);
    setSel([id]); setFilter('all'); setTab('data'); setModule('inventaris');
    message({ title: 'Produk ditambahkan', text: p.nama, type: 'success' });
  };
  const rename = async (row) => {
    const v = await dialog.prompt('Nama produk baru:', { title: 'Ganti nama', value: row.nama });
    if (v && v.trim()) update(row.id, { nama: v.trim() });
  };
  const openProduct = (id) => { setModule('inventaris'); setTab('data'); setFilter('all'); setQ(''); setSel([id]); setView((v) => ({ ...v, right: true })); };

  // Penulis berkas diimpor saat klik, bukan di JS awal halaman.
  const exportFile = async (kind) => {
    try {
      const { downloadBlob } = await import('deskui/utils');
      const data = gridRef.current?.getExportData() ?? { columns, rows: shownRows };
      const blob = kind === 'pdf'
        ? await (await import('deskui/grid-pdf')).gridToPDF(data, { title: 'Inventaris' })
        : await (await import('deskui/grid-xlsx')).gridToXLSX(data, { sheetName: 'Produk', title: 'Inventaris' });
      downloadBlob(blob, `inventaris.${kind}`);
      message({ text: `inventaris.${kind} diunduh.`, type: 'success' });
    } catch (err) {
      message({ text: `Ekspor gagal: ${err?.message ?? err}`, type: 'error' });
    }
  };

  const onMenu = (id) => {
    if (!id) return;
    if (id.startsWith('theme:')) return setTheme(id.slice(6));
    if (id.startsWith('mod:')) return setModule(id.slice(4));
    if (id.startsWith('group:')) { setModule('inventaris'); setTab('data'); return setGroup(id.slice(6) || null); }
    switch (id) {
      case 'new': return openWin('new', { multi: true });
      case 'save': return message({ text: 'Semua perubahan tersimpan.', type: 'success' });
      case 'csv': return openWin('csv');
      case 'xls': return exportFile('xlsx');
      case 'pdf': return exportFile('pdf');
      case 'undo': return undo();
      case 'redo': return redo();
      case 'delete': return remove();
      case 'selall': return setSel(shownRows.map((r) => r.id));
      case 'dup': return current && duplicate(current);
      case 'rename': return current && rename(current);
      case 'left': return setView((v) => ({ ...v, left: !v.left }));
      case 'right': return setView((v) => ({ ...v, right: !v.right }));
      case 'status': return setView((v) => ({ ...v, status: !v.status }));
      case 'ribbon': return setView((v) => ({ ...v, ribbon: !v.ribbon }));
      case 'slow': return setSlow((x) => !x);
      case 'reload': return setReload((x) => x + 1);
      case 'side': return setView((v) => ({ ...v, side: !v.side }));
      case 'w-cal': return openWin('cal');
      case 'w-report': return openWin('report');
      case 'w-new': return openWin('new', { multi: true });
      case 'w-close': return setWins([]);
      case 'about': return openWin('about');
      case 'tab-guide': return setModule('panduan');
      case 'filter-low': setModule('inventaris'); setTab('data'); return setFilter('low');
      case 'filter-all': setFilter('all'); return setQ('');
      default:
    }
  };

  const onData = module === 'inventaris' && tab === 'data';
  useHotkeys([
    { id: 'new', keys: 'Alt+N', handler: () => onMenu('new') },
    { id: 'save', keys: 'Mod+S', handler: () => onMenu('save') },
    { id: 'undo', keys: 'Mod+Z', repeat: true, handler: undo },
    { id: 'redo', keys: ['Mod+Y', 'Mod+Shift+Z'], repeat: true, handler: redo },
    { id: 'delete', keys: 'Del', enabled: onData && sel.length > 0, handler: () => remove() },
    { id: 'reload', keys: 'F5', handler: () => onMenu('reload') },
  ]);

  const themeItems = THEMES.map((t) => ({ id: 'theme:' + t.id, text: t.text, checked: theme === t.id }));
  const menus = [
    { text: 'Berkas', items: [
      { id: 'new', text: 'Produk baru…', icon: 'plus' },
      { id: 'save', text: 'Simpan', icon: 'save' },
      '-',
      { text: 'Ekspor', icon: 'download', items: [{ id: 'csv', text: 'CSV…', icon: 'file' }, { id: 'xls', text: 'Excel (.xlsx)' }, { id: 'pdf', text: 'PDF' }] },
      '-',
      { id: 'print', text: 'Cetak…', icon: 'print', hotkey: 'Ctrl+P', disabled: true },
    ] },
    { text: 'Edit', items: [
      { id: 'undo', text: 'Batalkan', icon: 'undo', disabled: !past.current.length },
      { id: 'redo', text: 'Ulangi', icon: 'redo', disabled: !future.current.length },
      '-',
      { id: 'selall', text: 'Pilih semua', hotkey: 'Ctrl+A' },
      { id: 'delete', text: 'Hapus terpilih', icon: 'trash', disabled: !sel.length },
    ] },
    { text: 'Tampilan', items: [
      { text: 'Tema', icon: 'layers', items: themeItems },
      { text: 'Modul', icon: 'window', items: MODULES.filter((m) => m !== '-').map((m) => ({ id: 'mod:' + m.id, text: m.text, icon: m.icon, checked: module === m.id })) },
      '-',
      { id: 'ribbon', text: 'Ribbon (bukan toolbar)', checked: view.ribbon },
      { id: 'side', text: 'Sidebar ringkas', checked: view.side },
      { id: 'left', text: 'Panel navigasi', checked: view.left },
      { id: 'right', text: 'Panel properti', checked: view.right },
      { id: 'status', text: 'Status bar', checked: view.status },
      '-',
      { id: 'reload', text: 'Muat ulang data', icon: 'refresh' },
      { id: 'slow', text: 'Simulasi jaringan lambat', checked: slow },
    ] },
    { text: 'Jendela', items: [
      { id: 'w-new', text: 'Formulir produk', icon: 'edit' },
      { id: 'w-report', text: 'Ringkasan stok', icon: 'chart' },
      { id: 'w-cal', text: 'Kalender', icon: 'calendar' },
      '-',
      { id: 'w-close', text: 'Tutup semua jendela', disabled: !wins.length },
    ] },
    { text: 'Bantuan', items: [
      { id: 'tab-guide', text: 'Panduan penggunaan', icon: 'question' },
      { id: 'about', text: 'Tentang DeskUI', icon: 'info' },
    ] },
  ];

  const ribbonTabs = [
    { id: 'home', text: 'Beranda', groups: [
      { text: 'Data', items: [
        { id: 'new', text: 'Produk baru', icon: 'plus', tooltip: 'Buka formulir untuk menambah produk' },
        { id: 'save', text: 'Simpan', icon: 'save' },
        { id: 'undo', text: 'Batalkan', icon: 'undo', size: 'small', tooltip: 'Batalkan perubahan terakhir', disabled: !past.current.length },
        { id: 'redo', text: 'Ulangi', icon: 'redo', size: 'small', tooltip: 'Ulangi perubahan yang dibatalkan', disabled: !future.current.length },
        { id: 'delete', text: 'Hapus', icon: 'trash', size: 'small', disabled: !sel.length },
        { id: 'reload', text: 'Muat ulang', icon: 'refresh' },
      ] },
      { text: 'Produk', items: [
        { id: 'rename', text: 'Ganti nama', icon: 'edit', size: 'small', disabled: !current },
        { id: 'dup', text: 'Duplikat', icon: 'copy', size: 'small', disabled: !current },
        { id: 'selall', text: 'Pilih semua', icon: 'check', size: 'small' },
      ] },
      { text: 'Filter', items: [
        { id: 'filter-low', text: 'Stok menipis', icon: 'warning', tooltip: 'Tampilkan produk dengan stok di bawah 20', active: filter === 'low' },
        { id: 'filter-all', text: 'Semua', icon: 'filter', size: 'small' },
        { id: 'grp', text: 'Kelompokkan', icon: 'layers', size: 'small', tooltip: 'Kelompokkan baris grid berdasarkan kolom', items: [
          { id: 'group:kategori', text: 'Kategori', checked: group === 'kategori' },
          { id: 'group:gudang', text: 'Gudang', checked: group === 'gudang' },
          { id: 'group:aktif', text: 'Status aktif', checked: group === 'aktif' },
          '-', { id: 'group:', text: 'Tanpa pengelompokan', disabled: !group },
        ] },
      ] },
      { text: 'Cari', items: [{ type: 'custom', render: () => (
        <>
          <Input icon="search" placeholder="Kode / nama…" value={q} onChange={(e) => { setQ(e.target.value); setModule('inventaris'); }} className="w-48" aria-label="Cari produk" />
          <span className="text-xs text-dui-muted">{num(shownRows.length)} produk cocok</span>
        </>
      ) }] },
    ] },
    { id: 'insert', text: 'Sisipkan', groups: [
      { text: 'Jendela', items: [
        { id: 'w-new', text: 'Formulir', icon: 'edit' },
        { id: 'w-report', text: 'Ringkasan', icon: 'chart' },
        { id: 'w-cal', text: 'Kalender', icon: 'calendar' },
      ] },
      { text: 'Ekspor', items: [
        { id: 'csv', text: 'CSV', icon: 'download' },
        { id: 'xls', text: 'Excel', icon: 'grid', size: 'small' },
        { id: 'pdf', text: 'PDF', icon: 'file', size: 'small' },
        { id: 'print', text: 'Cetak', icon: 'print', size: 'small', disabled: true },
      ] },
    ] },
    { id: 'view', text: 'Tampilan', groups: [
      { text: 'Tema', items: THEMES.map((t) => ({ id: 'theme:' + t.id, text: t.text, icon: { flat: 'window', 'flat-dark': 'star', classic: 'grid', mac: 'home', 'high-contrast': 'layers', auto: 'settings' }[t.id], active: theme === t.id })) },
      { text: 'Panel', items: [
        { id: 'left', text: 'Navigasi', icon: 'folder', size: 'small', active: view.left },
        { id: 'right', text: 'Properti', icon: 'settings', size: 'small', active: view.right },
        { id: 'status', text: 'Status bar', icon: 'minimize', size: 'small', active: view.status },
        { id: 'side', text: 'Sidebar ringkas', icon: 'chevron-left', size: 'small', active: view.side },
        { id: 'ribbon', text: 'Toolbar klasik', icon: 'settings', size: 'small' },
      ] },
      { text: 'Simulasi', items: [{ id: 'slow', text: 'Jaringan lambat', icon: 'refresh', active: slow }] },
    ] },
  ];

  const rowMenu = (e, row) => menu(e, [
    { id: 'edit', text: 'Ganti nama…', icon: 'edit' },
    { id: 'dup', text: 'Duplikat', icon: 'copy' },
    { id: 'toggle', text: row.aktif ? 'Nonaktifkan' : 'Aktifkan', icon: 'lock' },
    { text: 'Pindah ke gudang', icon: 'warehouse', items: WAREHOUSES.map((w) => ({ id: 'wh:' + w, text: w, checked: row.gudang === w })) },
    '-',
    { id: 'del', text: sel.length > 1 ? `Hapus ${sel.length} produk` : 'Hapus', icon: 'trash', hotkey: 'Del' },
  ], (id) => {
    if (id === 'edit') rename(row);
    if (id === 'dup') duplicate(row);
    if (id === 'toggle') update(row.id, { aktif: !row.aktif });
    if (id === 'del') remove(sel.includes(row.id) ? sel : [row.id]);
    if (id.startsWith('wh:')) update(row.id, { gudang: id.slice(3) });
  });

  const columns = useMemo(() => [
    { id: 'kode', header: 'Kode', width: 100, filter: 'text' },
    { id: 'nama', header: 'Nama produk', width: 200, editable: true, filter: 'text' },
    { id: 'kategori', header: 'Kategori', width: 116, editable: true, options: CATEGORIES, filter: 'select' },
    { id: 'gudang', header: 'Gudang', width: 116, editable: true, options: WAREHOUSES, filter: 'select' },
    { id: 'stok', header: 'Stok', width: 84, type: 'number', editable: true, filter: 'text', summary: 'sum', summaryFormat: num,
      cellClass: (r) => (r.stok < 20 ? 'text-dui-danger font-semibold' : ''), format: num },
    { id: 'harga', header: 'Harga', width: 124, type: 'number', editable: true, format: rupiah, filter: 'text', summary: 'avg', summaryFormat: (v) => 'ø ' + rupiah(Math.round(v)) },
    { id: 'nilai', header: 'Nilai stok', width: 150, type: 'number', value: (r) => r.stok * r.harga, format: rupiah, summary: 'sum' },
    { id: 'masuk', header: 'Tgl masuk', width: 100, type: 'date', editable: true, format: dmy, filter: 'text' },
    { id: 'aktif', header: 'Aktif', width: 64, type: 'check', editable: true, filter: 'select', format: (v) => (v ? 'Ya' : 'Tidak') },
    { id: 'catatan', header: 'Catatan', width: 180, editable: true, hidden: true },
  ], []);

  const treeColumns = useMemo(() => [
    { id: 'nama', header: 'Gudang / kategori / produk', width: 300, filter: 'text', sortable: true },
    { id: 'kode', header: 'Kode', width: 100 },
    { id: 'jumlah', header: 'Produk', width: 80, type: 'number', value: (n) => (n.kind === 'p' ? null : sumTree(n, () => 1)), format: (v) => (v == null ? '' : num(v)) },
    { id: 'stok', header: 'Stok', width: 90, type: 'number', value: (n) => sumTree(n, (x) => x.stok), format: num },
    { id: 'nilai', header: 'Nilai stok', width: 160, type: 'number', value: (n) => sumTree(n, (x) => x.stok * x.harga), format: rupiah },
  ], []);

  const filterName = filter === 'all' ? 'Semua produk' : filter === 'low' ? 'Stok menipis' : filter === 'off' ? 'Nonaktif' : filter.split(':')[1] || 'Semua produk';

  /* ---------- modul ---------- */
  const inventaris = (
    <div className="flex flex-1 min-h-0 p-1.5">
      <Splitter key={`${view.left}${view.right}`}>
        {view.left && (
          <Pane size={220} min={160} max={420} collapsible>
            <Panel title="Navigasi" icon="folder"
              tools={<button type="button" className="dui-btn dui-btn-flat dui-btn-sm px-1!" aria-label="Sembunyikan panel navigasi" data-dui-tip="Sembunyikan panel navigasi" onClick={() => onMenu('left')}><Icon name="chevron-left" size={14} /></button>}>
              <Tree data={tree} selected={filter} onSelect={(id) => { if (!id.startsWith('grp-')) setFilter(id); }}
                onContextMenu={(e, n) => menu(e, [{ id: 'f', text: 'Tampilkan "' + n.text + '"', icon: 'filter' }], () => !n.id.startsWith('grp-') && setFilter(n.id))} />
            </Panel>
          </Pane>
        )}
        <Pane>
          <Tabs active={tab} onChange={setTab} items={[
            { id: 'data', text: 'Data produk', icon: 'grid', content: (
              <Grid ref={gridRef} columns={columns} data={rows} loading={loading} selection="multi" rowNumbers leftSplit={2} rightSplit={1} reorderable groupable
                groupBy={group} onGroupByChange={setGroup} onDataView={setGridRows}
                selected={sel} onSelectionChange={setSel}
                onCellEdit={(id, col, v) => update(id, { [col]: v })}
                onRowDoubleClick={(r) => { setSel([r.id]); setView((v) => ({ ...v, right: true })); }}
                onContextMenu={rowMenu}
                emptyText="Tidak ada produk yang cocok dengan filter."
                footer={<div className="flex flex-wrap gap-x-4"><span>{filterName}: <b className="text-dui-text">{num(shownRows.length)}</b> baris</span><span className="hidden lg:inline">Kolom Kode & Nama dibekukan · filter angka: &gt;100, 5..20 · klik kanan judul kolom untuk opsi · Ctrl+C menyalin baris</span></div>} />
            ) },
            { id: 'tree', text: 'TreeGrid', icon: 'folder', content: (
              <Grid columns={treeColumns} data={treeData} treeColumn="nama" rowNumbers={false}
                onRowDoubleClick={(n) => n.kind === 'p' && openProduct(n.id)}
                footer={<span>Mode TreeGrid: Gudang → Kategori → Produk. Total dihitung dari turunan. Klik ganda produk untuk membukanya.</span>} />
            ) },
            { id: 'report', text: 'Laporan', icon: 'chart', content: <div className="p-3 flex flex-col min-h-0 flex-1"><StockReport data={data} /></div> },
          ]} />
        </Pane>
        {view.right && (
          <Pane size={290} min={240} max={480} collapsible>
            <Panel title="Properti" icon="settings" padded>
              {current
                ? <Properties key={current.id} row={current} onChange={(p) => update(current.id, p)} onDelete={() => remove([current.id])} />
                : <p className="text-dui-muted m-0">Pilih satu baris pada grid untuk melihat dan mengubah propertinya.</p>}
            </Panel>
          </Pane>
        )}
      </Splitter>
    </div>
  );

  const Skel = SKELETON[module];
  const content = module === 'inventaris' ? inventaris : loading ? <Skel /> : (
    <Suspense fallback={<Skel />}>
      {{
        dasbor: <Dashboard data={data} onOpenProduct={openProduct} />,
        katalog: <Catalog data={data} onOpenProduct={openProduct} />,
        komponen: <Gallery />,
        panduan: <Guide />,
      }[module]}
    </Suspense>
  );

  return (
    <>
      <MenuBar items={menus} onSelect={onMenu}>
        <span className="hidden sm:flex items-center gap-1.5 pr-2 text-xs text-dui-muted"><Icon name="layers" size={14} /> DeskUI 0.2</span>
      </MenuBar>

      {view.ribbon ? (
        <Ribbon tabs={ribbonTabs} onClick={onMenu} extra={
          <Combo editable={false} value={theme} onChange={setTheme} className="w-36 mb-1 hidden sm:flex" options={THEMES.map((t) => ({ value: t.id, text: t.text }))} />
        } />
      ) : (
        <Toolbar>
          <ToolButton icon="plus" text="Baru" tooltip="Buka formulir produk baru" hotkey={keys.new} onClick={() => openWin('new', { multi: true })} />
          <ToolButton icon="save" text="Simpan" tooltip="Simpan semua perubahan produk" hotkey={keys.save} onClick={() => onMenu('save')} />
          <ToolButton icon="trash" text="Hapus" tooltip="Hapus produk yang sedang dipilih" hotkey={keys.delete} disabled={!sel.length} onClick={() => remove()} />
          <ToolSeparator />
          <ToolButton icon="undo" title="Batalkan perubahan terakhir" hotkey={keys.undo} showText={false} disabled={!past.current.length} onClick={undo} />
          <ToolButton icon="redo" title="Ulangi perubahan yang dibatalkan" hotkey={keys.redo} showText={false} disabled={!future.current.length} onClick={redo} />
          <ToolSeparator />
          <ToolMenuButton icon="download" text="Ekspor" tooltip="Pilih format unduhan data" onSelect={onMenu} items={[{ id: 'csv', text: 'CSV…', icon: 'file' }, { id: 'xls', text: 'Excel (.xlsx)' }, { id: 'pdf', text: 'PDF' }]} />
          <ToolButton icon="layers" text="Ribbon" tooltip="Ganti toolbar klasik menjadi ribbon" onClick={() => onMenu('ribbon')} />
          <ToolSpacer />
          <Input icon="search" placeholder="Cari kode / nama…" value={q} onChange={(e) => { setQ(e.target.value); setModule('inventaris'); }} className="w-44 sm:w-56" aria-label="Cari produk" />
          <ToolSeparator />
          <ToolLabel>Tema</ToolLabel>
          <Combo editable={false} value={theme} onChange={setTheme} className="w-36" options={THEMES.map((t) => ({ value: t.id, text: t.text }))} />
        </Toolbar>
      )}

      <div className="flex flex-1 min-h-0">
        <Sidebar items={MODULES.map((m) => (m === '-' ? m : { ...m, badge: m.id === 'dasbor' ? data.filter((r) => r.stok < 20).length : undefined }))}
          selected={module} onSelect={setModule} collapsed={view.side} onCollapse={(c) => setView((v) => ({ ...v, side: c }))}
          header={<b className="text-sm">Gudang Kalsel</b>}
          footer={(col) => (
            <div className="flex items-center gap-2 min-w-0">
              <Avatar name="Admin Gudang" size={30} />
              {!col && <div className="min-w-0 text-xs leading-tight"><div className="font-semibold truncate">Admin Gudang</div><div className="text-dui-muted">Pengguna contoh</div></div>}
            </div>
          )} />
        <Desktop>
          {content}
          {wins.map((w, i) => {
            const off = 30 + (i % 6) * 26;
            const close = () => closeWin(w.id);
            if (w.type === 'new') return (
              <Window key={w.id} title="Produk baru" icon="plus" x={off + 120} y={off} width={420} height={430} onClose={close}>
                <NewProduct onCancel={close} onSave={(p) => { addProduct(p); close(); }} />
              </Window>
            );
            if (w.type === 'cal') return (
              <Window key={w.id} title="Kalender" icon="calendar" x={off + 300} y={off + 20} width={270} height={330} resizable={false} maximizable={false} onClose={close}>
                <div className="flex justify-center p-2"><Calendar /></div>
              </Window>
            );
            if (w.type === 'report') return (
              <Window key={w.id} title="Ringkasan stok per kategori" icon="chart" x={off + 60} y={off + 10} width={560} height={360} onClose={close} padded>
                <StockReport data={data} />
              </Window>
            );
            if (w.type === 'csv') {
              // Ekspor mengikuti urutan kolom tampak (lihat ref.exportCSV).
              const csv = gridRef.current?.exportCSV(';') ?? gridToCSV(columns, shownRows);
              return (
                <Window key={w.id} title="Ekspor CSV" icon="download" x={off + 160} y={off} width={520} height={360} onClose={close}
                  footer={<CopyFooter text={csv} onClose={close} count={shownRows.length} />}>
                  <textarea readOnly className="dui-input dui-textarea flex-1 rounded-none! border-0! font-mono text-xs" value={csv.split('\n').slice(0, 301).join('\n')} aria-label="Isi CSV" />
                </Window>
              );
            }
            if (w.type === 'about') return (
              <Window key={w.id} title="Tentang DeskUI" icon="info" x={off + 200} y={off + 30} width={400} height={260} maximizable={false} onClose={close} padded
                footer={<div className="ml-auto"><Button variant="primary" onClick={close}>Tutup</Button></div>}>
                <div className="flex gap-3">
                  <div className="size-12 rounded-dui grid place-items-center bg-dui-accent text-white flex-none"><Icon name="layers" size={28} /></div>
                  <div>
                    <p className="m-0 font-semibold text-base">DeskUI 0.2</p>
                    <p className="mt-1 mb-0 text-dui-muted">Framework komponen React + Tailwind CSS v4 bergaya aplikasi desktop, mengikuti rangkaian widget DHTMLX Suite: Layout, Window, Menu, Ribbon, Sidebar, Toolbar, Grid/TreeGrid, Tree, List, DataView, Chart, Form, Calendar, Slider, ColorPicker, TimePicker, Pagination, Message, Popup.</p>
                  </div>
                </div>
              </Window>
            );
            return null;
          })}
        </Desktop>
      </div>

      {view.status && (
        <StatusBar>
          <StatusItem icon="check">Siap</StatusItem>
          <StatusItem grow>{MODULES.find((m) => m.id === module)?.text}{module === 'inventaris' ? ` · ${num(shownRows.length)} dari ${num(data.length)} produk · ${sel.length} dipilih` : ` · ${num(data.length)} produk`}</StatusItem>
          <StatusItem className="hidden sm:flex">Data contoh</StatusItem>
          <StatusItem icon="layers">{THEMES.find((t) => t.id === theme)?.text}</StatusItem>
        </StatusBar>
      )}
    </>
  );
}

const MODULES = [
  { id: 'inventaris', text: 'Inventaris', icon: 'grid' },
  { id: 'dasbor', text: 'Dasbor', icon: 'chart' },
  { id: 'katalog', text: 'Katalog', icon: 'box' },
  '-',
  { id: 'komponen', text: 'Komponen', icon: 'layers' },
  { id: 'panduan', text: 'Panduan', icon: 'question' },
];
