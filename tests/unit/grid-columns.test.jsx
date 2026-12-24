import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { screen, fireEvent, createEvent, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithUI } from '../setup.js';
import { DeskUIProvider } from '../../src/Provider.jsx';
import { Grid } from '../../src/Grid.jsx';
import { applyOrder, moveColumn } from '../../src/grid-order.js';
import { renderToString } from 'react-dom/server';
import { axe } from 'vitest-axe';
import { toHaveNoViolations } from 'vitest-axe/dist/matchers.js';
import React from 'react';

expect.extend({ toHaveNoViolations });

const COLUMNS = [
  { id: 'nama', header: 'Nama', width: 140, filter: 'text' },
  { id: 'qty', header: 'Jml', type: 'number', width: 80, summary: 'sum', editable: true, filter: 'text' },
  { id: 'kategori', header: 'Kategori', width: 110, filter: 'select' },
  { id: 'kode', header: 'Kode', width: 70 },
];
const ROWS = [
  { id: 1, nama: 'Duku', qty: 200, kategori: 'Buah', kode: 'A1' },
  { id: 2, nama: 'Ceri', qty: 90, kategori: 'Buah', kode: 'A2' },
  { id: 3, nama: 'Apel', qty: 30, kategori: 'Buah', kode: 'A3' },
  { id: 4, nama: 'Bayam', qty: 150, kategori: 'Sayur', kode: 'B1' },
];
const ORDER = ['Nama', 'Jml', 'Kategori', 'Kode'];

const headerCells = (container) =>
  [...container.querySelectorAll('.dui-grid-head .dui-grid-hrow:first-child .dui-grid-hcell')];
const headerOrder = (container) => headerCells(container).map((c) => c.querySelector('.dui-grid-htext')?.textContent ?? c.textContent);
const headerCell = (container, text) => headerCells(container).find((c) => c.textContent.includes(text));
const dataRows = (container) =>
  [...container.querySelectorAll('.dui-grid-body .dui-grid-row:not(.is-skel)')].filter((r) => !r.classList.contains('is-group'));
const rowTexts = (r) => [...r.querySelectorAll('.dui-grid-cell')].map((c) => c.textContent);

// dataTransfer tiruan: getData membaca apa yang setData tulis.
const dt = () => {
  const store = {};
  const types = [];
  return {
    get types() { return types; },
    getData: (k) => store[k] ?? '',
    setData: (k, v) => { store[k] = v; if (!types.includes(k)) types.push(k); },
    dropEffect: '',
    effectAllowed: '',
  };
};

// Event dragOver dengan dataTransfer + clientX yang bisa diset manual
// (fireEvent.dragOver tidak meneruskan clientX pada Event biasa).
const dragOverAt = (el, d, clientX) => {
  const ev = createEvent.dragOver(el, { dataTransfer: d });
  ev.clientX = clientX;
  fireEvent(el, ev);
};

// Seret judul kolom `from` ke sisi kiri/kanan judul kolom `to`.
// Rect tiruan jsdom: left=0 width=120, jadi clientX < 60 = "sisi kiri".
const dragCol = (container, from, to, before = true) => {
  const a = headerCell(container, from);
  const b = headerCell(container, to);
  const d = dt();
  fireEvent.dragStart(a, { dataTransfer: d });
  dragOverAt(b, d, before ? 0 : 999);
  fireEvent.drop(b, { dataTransfer: d });
  fireEvent.dragEnd(a, { dataTransfer: d });
};

const toggleColumn = async (container, user, colText) => {
  fireEvent.contextMenu(headerCells(container)[0]);
  const menu = await screen.findByRole('menu');
  await user.click(within(menu).getByText('Kolom'));
  await user.click(await screen.findByText(colText, { selector: '.dui-menu-text' }));
};

// API seret dimuat lazy lewat efek: tunggu sampai sel header bisa diseret.
const waitDnd = (container) => waitFor(() => {
  const cells = [...container.querySelectorAll('.dui-grid-hcell')];
  expect(cells.some((c) => c.getAttribute('draggable') === 'true')).toBe(true);
});

async function renderCols(props = {}, ref) {
  const out = renderWithUI(<Grid ref={ref} columns={COLUMNS} data={ROWS} {...props} />);
  await screen.findByText('Nama');
  if (props.reorderable && !props.groupable) await waitDnd(out.container);
  return out;
}

const pdown = (el, init = {}) =>
  fireEvent(el, new MouseEvent('pointerdown', { bubbles: true, cancelable: true, ...init }));
const pmove = (el, init = {}) =>
  fireEvent(el, new MouseEvent('pointermove', { bubbles: true, cancelable: true, ...init }));
const pup = (el, init = {}) =>
  fireEvent(el, new MouseEvent('pointerup', { bubbles: true, cancelable: true, ...init }));

describe('applyOrder + moveColumn (murni)', () => {
  const cols = COLUMNS;

  it('id tak dikenal diabaikan; kolom terdaftar saling bertukar posisi', () => {
    expect(applyOrder(cols, ['kategori', 'hantu', 'nama']).map((c) => c.id)).toEqual(['kategori', 'qty', 'nama', 'kode']);
  });

  it('kolom yang tidak tercantum menjaga posisinya', () => {
    expect(applyOrder(cols, ['kategori', 'qty']).map((c) => c.id)).toEqual(['nama', 'kategori', 'qty', 'kode']);
  });

  it('order kosong / bukan array mengembalikan urutan asal', () => {
    expect(applyOrder(cols, null)).toBe(cols);
    expect(applyOrder(cols, []).map((c) => c.id)).toEqual(['nama', 'qty', 'kategori', 'kode']);
  });

  it('moveColumn menyisipkan sebelum/sesudah target', () => {
    const ids = ['a', 'b', 'c', 'd'];
    expect(moveColumn(ids, 'a', 'c', true)).toEqual(['b', 'a', 'c', 'd']);
    expect(moveColumn(ids, 'a', 'c', false)).toEqual(['b', 'c', 'a', 'd']);
    expect(moveColumn(ids, 'd', 'a', true)).toEqual(['d', 'a', 'b', 'c']);
  });
});

describe('Grid: seret untuk menyusun kolom', () => {
  it('drop sebelum target memindahkan kolom dan indikator sisi kiri tampil', async () => {
    const { container } = await renderCols({ reorderable: true });
    const a = headerCell(container, 'Nama');
    const b = headerCell(container, 'Kategori');
    const d = dt();
    fireEvent.dragStart(a, { dataTransfer: d });
    dragOverAt(b, d, 0);
    expect(b.classList.contains('is-drop-before')).toBe(true);
    fireEvent.drop(b, { dataTransfer: d });
    fireEvent.dragEnd(a, { dataTransfer: d });
    await waitFor(() => expect(headerOrder(container)).toEqual(['Jml', 'Nama', 'Kategori', 'Kode']));
  });

  it('drop sesudah target menyisipkan setelahnya', async () => {
    const { container } = await renderCols({ reorderable: true });
    const b = headerCell(container, 'Kategori');
    const d = dt();
    fireEvent.dragStart(headerCell(container, 'Nama'), { dataTransfer: d });
    dragOverAt(b, d, 999);
    expect(b.classList.contains('is-drop-after')).toBe(true);
    fireEvent.drop(b, { dataTransfer: d });
    await waitFor(() => expect(headerOrder(container)).toEqual(['Jml', 'Kategori', 'Nama', 'Kode']));
  });

  it('seret ke kolom sendiri tidak mengubah apa pun', async () => {
    const { container } = await renderCols({ reorderable: true });
    const a = headerCell(container, 'Nama');
    const d = dt();
    fireEvent.dragStart(a, { dataTransfer: d });
    dragOverAt(a, d, 0);
    fireEvent.drop(a, { dataTransfer: d });
    expect(headerOrder(container)).toEqual(ORDER);
  });
});

describe('Grid: batas zona kolom beku', () => {
  const zones = { reorderable: true, leftSplit: 1, rightSplit: 1 };

  it('seret dari zona beku ke zona gulir ditolak', async () => {
    const { container } = await renderCols(zones);
    const a = headerCell(container, 'Nama');
    const b = headerCell(container, 'Jml');
    const d = dt();
    fireEvent.dragStart(a, { dataTransfer: d });
    dragOverAt(b, d, 0);
    expect(b.classList.contains('is-drop-before')).toBe(false);
    fireEvent.drop(b, { dataTransfer: d });
    expect(headerOrder(container)).toEqual(ORDER);
  });

  it('seret di dalam zona gulir tetap boleh', async () => {
    const { container } = await renderCols(zones);
    dragCol(container, 'Jml', 'Kategori', false);
    await waitFor(() => expect(headerOrder(container)).toEqual(['Nama', 'Kategori', 'Jml', 'Kode']));
  });
});

describe('Grid: menu "Geser kolom"', () => {
  const openMenu = (container, name) => {
    fireEvent.contextMenu(headerCell(container, name));
    return screen.findByRole('menu');
  };
  const item = (menu, text) => within(menu).getByText(text).closest('[role="menuitem"]');

  it('Geser ke kiri/kanan memindahkan satu langkah', async () => {
    const user = userEvent.setup();
    const { container } = await renderCols({ reorderable: true });
    await user.click(item(await openMenu(container, 'Kategori'), 'Geser kolom ke kiri'));
    await waitFor(() => expect(headerOrder(container)).toEqual(['Nama', 'Kategori', 'Jml', 'Kode']));
    await user.click(item(await openMenu(container, 'Kategori'), 'Geser kolom ke kanan'));
    await waitFor(() => expect(headerOrder(container)).toEqual(ORDER));
  });

  it('di tepi zona item dinonaktifkan', async () => {
    const { container } = await renderCols({ reorderable: true, leftSplit: 1, rightSplit: 2 });
    // Kategori+Kode beku kanan: Kode di tepi kanan, masih bisa ke kiri.
    const menuKode = await openMenu(container, 'Kode');
    expect(item(menuKode, 'Geser kolom ke kanan')).toHaveAttribute('aria-disabled', 'true');
    expect(item(menuKode, 'Geser kolom ke kiri')).not.toHaveAttribute('aria-disabled', 'true');
    const menuNama = await openMenu(container, 'Nama');
    expect(item(menuNama, 'Geser kolom ke kiri')).toHaveAttribute('aria-disabled', 'true');
  });

  it('perpindahan lewat menu tidak menyeberang zona', async () => {
    const { container } = await renderCols({ reorderable: true, leftSplit: 1 });
    // Jml adalah kolom pertama zona gulir: geser kiri harus ditolak.
    const menu = await openMenu(container, 'Jml');
    expect(item(menu, 'Geser kolom ke kiri')).toHaveAttribute('aria-disabled', 'true');
  });
});

describe('Grid: columnOrder controlled / uncontrolled', () => {
  it('columnOrder controlled mengatur urutan dan perubahannya', async () => {
    const onColumnOrderChange = vi.fn();
    const props = { columns: COLUMNS, data: ROWS, onColumnOrderChange, reorderable: true };
    const { container, rerender } = renderWithUI(<Grid {...props} columnOrder={['kategori', 'nama', 'qty', 'kode']} />);
    await screen.findByText('Kategori');
    expect(headerOrder(container)).toEqual(['Kategori', 'Nama', 'Jml', 'Kode']);
    rerender(React.createElement(DeskUIProvider, null, <Grid {...props} columnOrder={['kode', 'kategori', 'nama', 'qty']} />));
    await waitFor(() => expect(headerOrder(container)).toEqual(['Kode', 'Kategori', 'Nama', 'Jml']));
    await waitDnd(container);
    dragCol(container, 'Kode', 'Kategori', false);
    expect(onColumnOrderChange).toHaveBeenCalledWith(['kategori', 'kode', 'nama', 'qty']);
  });

  it('defaultColumnOrder dipakai awal, lalu urutan internal berlanjut', async () => {
    const { container } = await renderCols({ defaultColumnOrder: ['kode', 'nama', 'qty', 'kategori'], reorderable: true });
    expect(headerOrder(container)).toEqual(['Kode', 'Nama', 'Jml', 'Kategori']);
    dragCol(container, 'Kode', 'Kategori');
    await waitFor(() => expect(headerOrder(container)).toEqual(['Nama', 'Jml', 'Kode', 'Kategori']));
  });

  it('id tak dikenal diabaikan, kolom tersembunyi menjaga tempatnya', async () => {
    const cols = [...COLUMNS, { id: 'extra', header: 'X', hidden: true }];
    const { container } = renderWithUI(<Grid columns={cols} data={ROWS} columnOrder={['kategori', 'hantu', 'nama', 'qty', 'kode', 'extra']} />);
    await screen.findByText('Kategori');
    expect(headerOrder(container)).toEqual(['Kategori', 'Nama', 'Jml', 'Kode']);
    // Tampilkan kolom tersembunyi: posisinya tetap di ujung (index 4 pada urutan).
    const user = userEvent.setup();
    fireEvent.contextMenu(headerCell(container, 'Kategori'));
    const menu = await screen.findByRole('menu');
    await user.click(within(menu).getByText('Kolom'));
    await user.click(await screen.findByText('X', { selector: '.dui-menu-text' }));
    await waitFor(() => expect(headerOrder(container)).toEqual(['Kategori', 'Nama', 'Jml', 'Kode', 'X']));
  });
});

describe('Grid: rightSplit kolom beku kanan', () => {
  it('kolom terakhir melekat di kanan (sticky) dan ditandai is-rsplit', async () => {
    const { container } = await renderCols({ rightSplit: 1 });
    const cells = dataRows(container)[0].querySelectorAll('.dui-grid-cell');
    const last = cells[cells.length - 1];
    expect(last.style.position).toBe('sticky');
    expect(last.style.right).toBe('0px');
    // is-rsplit menandai kolom beku kanan pertama (batas di sisi kirinya).
    expect(last.classList.contains('is-rsplit')).toBe(true);
    const head = headerCell(container, 'Kode');
    expect(head.style.position).toBe('relative');
  });

  it('offset kanan menumpuk bila lebih dari satu kolom', async () => {
    const { container } = await renderCols({ rightSplit: 2 });
    const cells = dataRows(container)[0].querySelectorAll('.dui-grid-cell');
    expect(cells[3].style.right).toBe('0px');
    expect(cells[2].style.right).toBe('70px');
    expect(cells[2].classList.contains('is-rsplit')).toBe(true);
  });

  it('leftSplit + rightSplit melebihi jumlah kolom tidak rusak', async () => {
    const { container } = await renderCols({ leftSplit: 3, rightSplit: 3, rowNumbers: true });
    expect(headerOrder(container)).toEqual(['#', ...ORDER]);
    expect(dataRows(container)).toHaveLength(4);
  });

  it('kolom beku kiri dan kanan sekaligus', async () => {
    const { container } = await renderCols({ leftSplit: 1, rightSplit: 1 });
    const cells = dataRows(container)[0].querySelectorAll('.dui-grid-cell');
    expect(cells[0].style.position).toBe('sticky');
    expect(cells[0].style.left).toBe('0px');
    expect(cells[3].style.position).toBe('sticky');
    expect(cells[3].style.right).toBe('0px');
    expect(headerCell(container, 'Nama').classList.contains('is-split')).toBe(true);
    expect(headerCell(container, 'Kode').classList.contains('is-rsplit')).toBe(true);
  });
});


describe('Grid: regresi nilai boolean (String jatuh)', () => {
  const boolCols = [
    { id: 'nama', header: 'Nama', width: 120 },
    { id: 'aktif', header: 'Aktif', width: 90, type: 'check', filter: 'select' },
  ];
  const boolRows = [
    { id: 1, nama: 'Satu', aktif: true },
    { id: 2, nama: 'Dua', aktif: false },
  ];

  it('label grup boolean menampilkan true/false, bukan kosong', async () => {
    const { container } = renderWithUI(<Grid columns={boolCols} data={boolRows} groupable defaultGroupBy="aktif" />);
    await screen.findByText('Nama');
    const labels = [...container.querySelectorAll('.dui-grid-row.is-group')].map((r) => r.textContent);
    expect(labels).toHaveLength(2);
    expect(labels.some((t) => t.includes('true'))).toBe(true);
    expect(labels.some((t) => t.includes('false'))).toBe(true);
  });

  it('opsi filter select bertuliskan true/false', async () => {
    const { container } = renderWithUI(<Grid columns={boolCols} data={boolRows} />);
    await screen.findByText('Nama');
    const opts = [...container.querySelector('select.dui-grid-finput').options].map((o) => o.textContent);
    expect(opts).toEqual(expect.arrayContaining(['true', 'false']));
  });
});

describe('Grid: SSR dan pergantian split saat jalan', () => {
  it('renderToString memuat baris untuk leftSplit dan rightSplit', () => {
    const html = renderToString(
      <DeskUIProvider><Grid columns={COLUMNS} data={ROWS} leftSplit={1} rightSplit={1} rowNumbers /></DeskUIProvider>,
    );
    expect(html).toContain('Duku');
    expect(html).toContain('is-rsplit');
  });

  it('ubah leftSplit/rightSplit saat jalan menjaga sort, filter, dan seleksi', async () => {
    const user = userEvent.setup();
    const el = (p) => React.createElement(DeskUIProvider, null,
      <Grid columns={COLUMNS} data={ROWS} selection="single" leftSplit={p.l} rightSplit={p.r} />);
    const { container, rerender } = renderWithUI(<Grid columns={COLUMNS} data={ROWS} selection="single" />);
    await screen.findByText('Nama');
    await user.click(headerCell(container, 'Nama'));
    const input = container.querySelector('input.dui-grid-finput');
    fireEvent.change(input, { target: { value: 'Duku' } });
    const row0 = dataRows(container)[0];
    fireEvent(row0, new MouseEvent('pointerdown', { bubbles: true }));
    expect(row0.classList.contains('is-selected')).toBe(true);

    rerender(el({ l: 1, r: 1 }));
    await waitFor(() => expect(headerCell(container, 'Kode').classList.contains('is-rsplit')).toBe(true));
    expect(dataRows(container)[0]).toBe(row0); // simpul sama: GridView tidak remount
    expect(headerCell(container, 'Nama').classList.contains('is-sorted')).toBe(true);
    expect(input.value).toBe('Duku');
    expect(row0.classList.contains('is-selected')).toBe(true);

    rerender(el({ l: 0, r: 0 }));
    expect(dataRows(container)[0]).toBe(row0);
    expect(headerCell(container, 'Nama').classList.contains('is-sorted')).toBe(true);
  });
});

describe('Grid: seretan lintas grid', () => {
  it('header dari grid lain tidak menandai maupun menyusun grid ini', async () => {
    const { container } = renderWithUI(<>
      <Grid columns={COLUMNS} data={ROWS} reorderable />
      <Grid columns={COLUMNS} data={ROWS} reorderable />
    </>);
    await waitFor(() => expect(container.querySelectorAll('.dui-grid')).toHaveLength(2));
    await waitFor(() => expect(headerCells(container.querySelectorAll('.dui-grid')[1]).length).toBeGreaterThan(0));
    const [ga, gb] = container.querySelectorAll('.dui-grid');
    await waitDnd(ga);
    await waitDnd(gb);
    const a = headerCell(ga, 'Nama');
    const b = headerCell(gb, 'Kategori');
    const d = dt();
    fireEvent.dragStart(a, { dataTransfer: d });
    dragOverAt(b, d, 0);
    expect(b.classList.contains('is-drop-before')).toBe(false);
    expect(b.classList.contains('is-drop-after')).toBe(false);
    fireEvent.drop(b, { dataTransfer: d });
    expect(headerOrder(gb)).toEqual(ORDER);
    expect(headerOrder(ga)).toEqual(ORDER);
  });
});

describe('Grid: persistensi urutan kolom', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => localStorage.clear());
  const KEY = 'deskui:layout:v1:grid:urut';

  it('columnOrder controlled menang atas urutan tersimpan; lebar/visibilitas tetap persist', async () => {
    const key = 'deskui:layout:v1:grid:ctrl';
    localStorage.setItem(key, JSON.stringify({ widths: { nama: 200 }, hidden: { qty: true }, order: ['kode', 'nama', 'qty', 'kategori'] }));
    const cb = vi.fn();
    const { container } = renderWithUI(
      <Grid columns={COLUMNS} data={ROWS} stateKey="ctrl" reorderable columnOrder={['kategori', 'nama', 'qty', 'kode']} onColumnOrderChange={cb} />,
    );
    await screen.findByText('Kategori');
    // Urutan controlled menang atas urutan tersimpan; qty tetap tersembunyi, lebar Nama dari simpanan.
    expect(headerOrder(container)).toEqual(['Kategori', 'Nama', 'Kode']);
    expect(headerCell(container, 'Nama').style.width).toBe('200px');
    await waitDnd(container);
    dragCol(container, 'Kode', 'Nama');
    // Callback membawa SEMUA id kolom, termasuk qty yang tersembunyi.
    expect(cb).toHaveBeenCalledWith(['kategori', 'kode', 'nama', 'qty']);
    // Urutan tersimpan tidak ditimpa saat order controlled.
    await new Promise((r) => setTimeout(r, 150)); // penyimpanan ditunda 100 ms
    expect(JSON.parse(localStorage.getItem(key)).order).toEqual(['kode', 'nama', 'qty', 'kategori']);
  });

  it('urutan tersimpan menerima id kolom berupa angka', async () => {
    const key = 'deskui:layout:v1:grid:numid';
    const cols = [{ id: 7, header: 'Tujuh', width: 90 }, ...COLUMNS];
    localStorage.setItem(key, JSON.stringify({ order: [7, 'nama', 'qty', 'kategori', 'kode'] }));
    const { container } = renderWithUI(<Grid columns={cols} data={ROWS} stateKey="numid" />);
    await screen.findByText('Tujuh');
    expect(headerOrder(container)[0]).toBe('Tujuh');
  });


  it('urutan tersimpan bersama lebar/visibilitas dan dipulihkan', async () => {
    const user = userEvent.setup();
    const first = await renderCols({ stateKey: 'urut', reorderable: true });
    fireEvent.contextMenu(headerCell(first.container, 'Kategori'));
    await user.click(within(await screen.findByRole('menu')).getByText('Geser kolom ke kiri'));
    await waitFor(() => expect(headerOrder(first.container)).toEqual(['Nama', 'Kategori', 'Jml', 'Kode']));
    first.unmount();
    const saved = JSON.parse(localStorage.getItem(KEY));
    expect(saved.order).toEqual(['nama', 'kategori', 'qty', 'kode']);

    const second = await renderCols({ stateKey: 'urut', reorderable: true });
    expect(headerOrder(second.container)).toEqual(['Nama', 'Kategori', 'Jml', 'Kode']);
  });

  it('tata letak lama tanpa kolom order tetap dipulihkan', async () => {
    localStorage.setItem(KEY, JSON.stringify({ widths: { nama: 200 }, hidden: { qty: true } }));
    const { container } = await renderCols({ stateKey: 'urut', reorderable: true });
    // Urutan asal dipakai; lebar + visibilitas dari simpanan lama dihormati.
    expect(headerOrder(container)).toEqual(['Nama', 'Kategori', 'Kode']);
    expect(headerCell(container, 'Nama').style.width).toBe('200px');
  });
});

describe('Grid: mode lain tetap bekerja', () => {
  it('mode server (onRequest): susun kolom tetap bekerja', async () => {
    const onRequest = vi.fn(() => ({ rows: ROWS, total: ROWS.length }));
    const { container } = await renderCols({ onRequest, reorderable: true });
    expect(onRequest).toHaveBeenCalled();
    dragCol(container, 'Nama', 'Kategori');
    await waitFor(() => expect(headerOrder(container)).toEqual(['Jml', 'Nama', 'Kategori', 'Kode']));
    expect(rowTexts(dataRows(container)[0])).toContain('Duku');
  });

  it('ekspor CSV mengikuti urutan kolom tampak', async () => {
    const ref = React.createRef();
    await renderCols({ columnOrder: ['qty', 'nama', 'kategori', 'kode'] }, ref);
    const csv = ref.current.exportCSV();
    expect(csv.split('\n')[0]).toBe('Jml;Nama;Kategori;Kode');
  });

  it('groupable + reorderable: seret ke panel grup dan klik-sort tetap jalan', async () => {
    const user = userEvent.setup();
    const { container } = await renderCols({ groupable: true, reorderable: true });
    // Seret "Kategori" ke panel grup.
    const d = dt();
    const panel = container.querySelector('.dui-grid-group');
    fireEvent.dragStart(headerCell(container, 'Kategori'), { dataTransfer: d });
    fireEvent.dragOver(panel, { dataTransfer: d });
    fireEvent.drop(panel, { dataTransfer: d });
    await screen.findByText('Tutup semua');
    // Klik judul tetap mengurutkan; dua grup kategori terbentuk.
    await user.click(headerCell(container, 'Nama'));
    expect(container.querySelectorAll('.dui-grid-row.is-group')).toHaveLength(2);
  });

  it('TreeGrid: susun kolom tetap bisa dan pohon utuh', async () => {
    const tree = [
      { id: 't1', nama: 'Induk', qty: 1, items: [{ id: 't2', nama: 'Anak', qty: 2 }] },
    ];
    const { container } = renderWithUI(<Grid columns={COLUMNS} data={tree} treeColumn="nama" reorderable />);
    await screen.findByText('Induk');
    await waitDnd(container);
    dragCol(container, 'Jml', 'Kategori', false);
    await waitFor(() => expect(headerOrder(container)).toEqual(['Nama', 'Kategori', 'Jml', 'Kode']));
    expect(screen.getByText('Induk')).toBeInTheDocument();
  });
});

describe('Grid: a11y kolom beku', () => {
  it('grid dengan reorderable + split bebas pelanggaran serius', async () => {
    const { container } = await renderCols({ reorderable: true, leftSplit: 1, rightSplit: 1, rowNumbers: true });
    const result = await axe(container, { rules: { 'color-contrast': { enabled: false } } });
    expect(result).toHaveNoViolations();
  });
});

describe('Grid: regresi loop urutan kolom', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => localStorage.clear());

  it('stateKey + defaultColumnOrder + onDataView(setRows) + klik sort tidak loop', async () => {
    const user = userEvent.setup();
    localStorage.setItem('deskui:layout:v1:grid:loop', JSON.stringify({ order: ['kode', 'nama', 'qty', 'kategori'] }));
    function Parent() {
      const [, setRows] = React.useState([]);
      return <Grid columns={COLUMNS} data={ROWS} stateKey="loop"
        defaultColumnOrder={['kode', 'nama', 'qty', 'kategori']} onDataView={setRows} />;
    }
    const { container } = renderWithUI(<Parent />);
    await screen.findByText('Kode');
    await user.click(headerCell(container, 'Nama'));
    await waitFor(() => expect(headerCell(container, 'Nama').classList.contains('is-sorted')).toBe(true));
    expect(headerOrder(container)).toEqual(['Kode', 'Nama', 'Jml', 'Kategori']);
    expect(dataRows(container)).toHaveLength(4);
  });

  it('TreeGrid + stateKey + order tersimpan tidak loop saat mount', async () => {
    localStorage.setItem('deskui:layout:v1:grid:treeloop', JSON.stringify({ order: ['kode', 'nama', 'qty', 'kategori'] }));
    const tree = [{ id: 't1', nama: 'Induk', qty: 1, items: [{ id: 't2', nama: 'Anak', qty: 2 }] }];
    const { container } = renderWithUI(<Grid columns={COLUMNS} data={tree} treeColumn="nama" stateKey="treeloop" />);
    await screen.findByText('Induk');
    expect(headerOrder(container)).toEqual(['Kode', 'Nama', 'Jml', 'Kategori']);
  });

  it('columnOrder literal inline + klik sort tidak loop', async () => {
    const user = userEvent.setup();
    const { container } = renderWithUI(<Grid columns={COLUMNS} data={ROWS} columnOrder={['kategori', 'nama', 'qty', 'kode']} />);
    await screen.findByText('Kategori');
    await user.click(headerCell(container, 'Nama'));
    await waitFor(() => expect(headerCell(container, 'Nama').classList.contains('is-sorted')).toBe(true));
    expect(headerOrder(container)).toEqual(['Kategori', 'Nama', 'Jml', 'Kode']);
  });

  it('resize kolom tidak memanggil sortValue sama sekali', async () => {
    const user = userEvent.setup();
    const sortValue = vi.fn((r) => r.qty);
    const cols = [
      { id: 'nama', header: 'Nama', width: 140 },
      { id: 'qty', header: 'Jml', type: 'number', width: 80, sortValue },
      { id: 'kode', header: 'Kode', width: 70 },
    ];
    const { container } = renderWithUI(<Grid columns={cols} data={ROWS} />);
    await screen.findByText('Nama');
    await user.click(headerCell(container, 'Jml'));
    expect(sortValue).toHaveBeenCalled();
    sortValue.mockClear();
    const resizer = headerCell(container, 'Nama').querySelector('.dui-grid-resizer');
    for (let i = 0; i < 10; i++) {
      pdown(resizer, { clientX: 100 });
      pmove(window, { clientX: 100 + i * 5 });
      pup(window);
    }
    expect(sortValue).not.toHaveBeenCalled();
  });
});

describe('Grid: urutan mencakup kolom tersembunyi', () => {
  it('sembunyi-tampil di antara dua seretan menjaga posisi mutlak (ADBC)', async () => {
    const user = userEvent.setup();
    const { container } = await renderCols({ reorderable: true });
    dragCol(container, 'Kode', 'Nama'); // D di depan: kode,nama,qty,kategori
    await waitFor(() => expect(headerOrder(container)[0]).toBe('Kode'));
    await toggleColumn(container, user, 'Kategori'); // sembunyikan C
    await waitFor(() => expect(headerOrder(container)).toEqual(['Kode', 'Nama', 'Jml']));
    dragCol(container, 'Nama', 'Kode'); // A sebelum D pada urutan penuh
    await waitFor(() => expect(headerOrder(container)).toEqual(['Nama', 'Kode', 'Jml']));
    await toggleColumn(container, user, 'Kategori'); // tampilkan lagi
    // Kategori kembali ke posisi mutlaknya: nama,kode,qty,kategori — bukan di ujung.
    await waitFor(() => expect(headerOrder(container)).toEqual(['Nama', 'Kode', 'Jml', 'Kategori']));
  });

  it('uncontrolled: onColumnOrderChange memuat semua id termasuk tersembunyi', async () => {
    const cb = vi.fn();
    const cols = [...COLUMNS, { id: 'extra', header: 'X', hidden: true }];
    const { container } = renderWithUI(<Grid columns={cols} data={ROWS} reorderable onColumnOrderChange={cb} />);
    await screen.findByText('Nama');
    await waitDnd(container);
    dragCol(container, 'Nama', 'Jml', false);
    expect(cb).toHaveBeenLastCalledWith(['qty', 'nama', 'kategori', 'kode', 'extra']);
  });
});

describe('Grid: SSR urutan kolom dan ref', () => {
  it('renderToString dengan reorderable/columnOrder memuat baris pada urutan benar', () => {
    const html = renderToString(
      <DeskUIProvider><Grid columns={COLUMNS} data={ROWS} reorderable columnOrder={['kode', 'nama', 'qty', 'kategori']} /></DeskUIProvider>,
    );
    expect(html).toContain('Duku');
    expect(html.indexOf('Kode')).toBeLessThan(html.indexOf('Nama'));
    const html2 = renderToString(
      <DeskUIProvider><Grid columns={COLUMNS} data={ROWS} defaultColumnOrder={['kode', 'nama', 'qty', 'kategori']} /></DeskUIProvider>,
    );
    expect(html2).toContain('Duku');
    expect(html2.indexOf('Kode')).toBeLessThan(html2.indexOf('Nama'));
  });

  it('ref grid terisi pada efek mount induk', async () => {
    let seen = 'belum';
    function Probe() {
      const ref = React.useRef(null);
      React.useEffect(() => { seen = ref.current ? 'terisi' : 'kosong'; }, []);
      return <Grid ref={ref} columns={COLUMNS} data={ROWS} reorderable defaultColumnOrder={['kode', 'nama', 'qty', 'kategori']} />;
    }
    renderWithUI(<Probe />);
    expect(seen).toBe('terisi');
  });
});

describe('Grid: menyalakan reorderable tanpa remount', () => {
  it('seleksi, sort, filter, tersembunyi, dan ekspansi bertahan; mode server tak meminta ulang', async () => {
    const user = userEvent.setup();
    const tree = [
      { id: 't1', nama: 'Induk', qty: 1, kategori: 'Buah', kode: 'A1', items: [{ id: 't2', nama: 'Anak', qty: 2, kategori: 'Buah', kode: 'A2' }] },
    ];
    const el = (p) => React.createElement(DeskUIProvider, null,
      <Grid columns={COLUMNS} data={tree} treeColumn="nama" selection="single" {...p} />);
    const { container, rerender } = renderWithUI(<Grid columns={COLUMNS} data={tree} treeColumn="nama" selection="single" />);
    await screen.findByText('Induk');
    // ekspansi node, seleksi, sort, dan sembunyikan kolom
    await user.click(container.querySelector('.dui-tree-twisty'));
    await user.click(headerCell(container, 'Nama'));
    fireEvent.contextMenu(headerCell(container, 'Jml'));
    await user.click(within(await screen.findByRole('menu')).getByText('Kolom'));
    await user.click(await screen.findByText('Kode', { selector: '.dui-menu-text' }));
    await waitFor(() => expect(headerOrder(container)).toEqual(['Nama', 'Jml', 'Kategori']));
    pdown(dataRows(container)[0]);
    await waitFor(() => expect(dataRows(container)[0].classList.contains('is-selected')).toBe(true));
    const row0 = dataRows(container)[0];
    expect(container.querySelectorAll('.dui-grid-row:not(.is-skel)')).toHaveLength(2); // node terbuka

    // Nyalakan reorderable: tipe elemen tak berubah sehingga state utuh.
    rerender(el({ reorderable: true }));
    await waitDnd(container);
    expect(dataRows(container)[0]).toBe(row0);
    expect(row0.classList.contains('is-selected')).toBe(true);
    expect(headerCell(container, 'Nama').classList.contains('is-sorted')).toBe(true);
    expect(headerOrder(container)).toEqual(['Nama', 'Jml', 'Kategori']);
    expect(container.querySelectorAll('.dui-grid-row:not(.is-skel)')).toHaveLength(2);

    // columnOrder undefined -> array: tetap tanpa remount.
    rerender(el({ reorderable: true, columnOrder: ['kategori', 'nama', 'qty'] }));
    await waitFor(() => expect(headerOrder(container)).toEqual(['Kategori', 'Nama', 'Jml']));
    expect(dataRows(container)[0]).toBe(row0);
    expect(row0.classList.contains('is-selected')).toBe(true);
    expect(headerCell(container, 'Nama').classList.contains('is-sorted')).toBe(true);
  });

  it('mode server: menyalakan reorderable tidak memicu permintaan tambahan', async () => {
    const onRequest = vi.fn(() => ({ rows: ROWS, total: ROWS.length }));
    const el = (p) => React.createElement(DeskUIProvider, null,
      <Grid columns={COLUMNS} data={ROWS} onRequest={onRequest} {...p} />);
    const { container, rerender } = renderWithUI(<Grid columns={COLUMNS} data={ROWS} onRequest={onRequest} />);
    await screen.findByText('Nama');
    const calls = onRequest.mock.calls.length;
    rerender(el({ reorderable: true }));
    await waitDnd(container);
    expect(onRequest.mock.calls.length).toBe(calls);
    rerender(el({ reorderable: true, columnOrder: ['kode', 'nama', 'qty', 'kategori'] }));
    await waitFor(() => expect(headerOrder(container)[0]).toBe('Kode'));
    expect(onRequest.mock.calls.length).toBe(calls);
  });
});

describe('Grid: susun kolom lewat keyboard', () => {
  const focusCell = (container, col) => {
    const cell = [...dataRows(container)[0].querySelectorAll('.dui-grid-cell')][col];
    pdown(cell);
    return cell;
  };

  it('Alt+Shift+Panah memindahkan kolom fokus dan fokus mengikutinya', async () => {
    const { container } = await renderCols({ reorderable: true });
    focusCell(container, 1); // Jml
    const body = container.querySelector('.dui-grid-body');
    // preventDefault: dispatchEvent mengembalikan false.
    expect(fireEvent.keyDown(body, { key: 'ArrowLeft', altKey: true, shiftKey: true })).toBe(false);
    await waitFor(() => expect(headerOrder(container)).toEqual(['Jml', 'Nama', 'Kategori', 'Kode']));
    // Sel fokus mengikuti kolomnya ke indeks 0.
    const focused = [...dataRows(container)[0].querySelectorAll('.dui-grid-cell')].findIndex((c) => c.classList.contains('is-cellfocus'));
    expect(focused).toBe(0);
    // Balik ke kanan: fokus ikut lagi.
    fireEvent.keyDown(body, { key: 'ArrowRight', altKey: true, shiftKey: true });
    await waitFor(() => expect(headerOrder(container)).toEqual(ORDER));
    const focused2 = [...dataRows(container)[0].querySelectorAll('.dui-grid-cell')].findIndex((c) => c.classList.contains('is-cellfocus'));
    expect(focused2).toBe(1);
  });

  it('gerakan keyboard terhenti di tepi seksi kolom beku', async () => {
    const { container } = await renderCols({ reorderable: true, rightSplit: 1 });
    focusCell(container, 2); // Kategori — kolom gulir terakhir sebelum zona beku kanan
    const body = container.querySelector('.dui-grid-body');
    fireEvent.keyDown(body, { key: 'ArrowRight', altKey: true, shiftKey: true });
    expect(headerOrder(container)).toEqual(ORDER); // Kode beku kanan: tak bisa dilintasi
    fireEvent.keyDown(body, { key: 'ArrowLeft', altKey: true, shiftKey: true });
    await waitFor(() => expect(headerOrder(container)).toEqual(['Nama', 'Kategori', 'Jml', 'Kode']));
  });

  it('fokus mengikuti kolom setelah susun ulang lewat seretan', async () => {
    const { container } = await renderCols({ reorderable: true });
    focusCell(container, 0); // Nama
    dragCol(container, 'Jml', 'Nama'); // Jml di depan Nama
    await waitFor(() => expect(headerOrder(container)).toEqual(['Jml', 'Nama', 'Kategori', 'Kode']));
    const focused = [...dataRows(container)[0].querySelectorAll('.dui-grid-cell')].findIndex((c) => c.classList.contains('is-cellfocus'));
    expect(focused).toBe(1); // Nama kini di indeks 1
  });
});

describe('Grid: id kolom angka dan beku kanan', () => {
  it('seret bekerja dengan id kolom berupa angka', async () => {
    const cols = [
      { id: 1, header: 'Satu', width: 90 },
      { id: 2, header: 'Dua', width: 90 },
      { id: 3, header: 'Tiga', width: 90 },
    ];
    const { container } = renderWithUI(<Grid columns={cols} data={ROWS} reorderable />);
    await screen.findByText('Satu');
    await waitDnd(container);
    dragCol(container, 'Satu', 'Dua', false);
    await waitFor(() => expect(headerOrder(container)).toEqual(['Dua', 'Satu', 'Tiga']));
  });

  it('beku kanan dilepas saat area gulir habis dan pulih saat melebar', async () => {
    const { container } = await renderCols({ leftSplit: 1, rightSplit: 1 });
    const body = container.querySelector('.dui-grid-body');
    const ro = globalThis.ResizeObserver.instances.at(-1);
    body.__mockCW = 200; // beku kiri 140 + kanan 70 >= 200
    ro.callback([{ target: body }], ro);
    await waitFor(() => expect(headerCell(container, 'Kode').classList.contains('is-rsplit')).toBe(false));
    expect(headerCell(container, 'Nama').classList.contains('is-split')).toBe(true); // kiri tetap
    body.__mockCW = 800;
    ro.callback([{ target: body }], ro);
    await waitFor(() => expect(headerCell(container, 'Kode').classList.contains('is-rsplit')).toBe(true));
  });

  it('resizer kolom beku kanan di tepi kiri; seret kiri memperlebar', async () => {
    const { container } = await renderCols({ rightSplit: 1 });
    // Kolom belum memenuhi grid: tuas tetap di kanan.
    expect(headerCell(container, 'Kode').querySelector('.dui-grid-resizer').style.left).toBe('');
    const body = container.querySelector('.dui-grid-body');
    const ro = globalThis.ResizeObserver.instances.at(-1);
    body.__mockCW = 200;
    ro.callback([{ target: body }], ro);
    await waitFor(() => expect(headerCell(container, 'Kode').querySelector('.dui-grid-resizer').style.left).toBe('0px'));
    const head = headerCell(container, 'Kode');
    const resizer = head.querySelector('.dui-grid-resizer');
    expect(resizer.style.left).toBe('0px');
    const w0 = parseInt(head.style.width, 10);
    pdown(resizer, { clientX: 100 });
    pmove(window, { clientX: 60 }); // seret ke kiri = lebar bertambah
    expect(parseInt(headerCell(container, 'Kode').style.width, 10)).toBe(w0 + 40);
    pup(window);
  });
});

describe('Grid: gulir otomatis saat seret ke tepi', () => {
  it('dragover di dekat tepi menggulir body; berhenti saat drop', async () => {
    const { container } = await renderCols({ reorderable: true });
    const body = container.querySelector('.dui-grid-body');
    body.__scrollLeft = 500;
    const a = headerCell(container, 'Nama');
    const b = headerCell(container, 'Jml');
    const d = dt();
    fireEvent.dragStart(a, { dataTransfer: d });
    // Rect tiruan: left=0 width=120 -> clientX=10 berada dalam ambang 48px.
    dragOverAt(b, d, 10);
    await waitFor(() => expect(body.scrollLeft).toBeLessThan(500), { timeout: 1000 });
    fireEvent.drop(b, { dataTransfer: d });
    const stopped = body.scrollLeft;
    await new Promise((r) => setTimeout(r, 120));
    expect(body.scrollLeft).toBe(stopped);
    fireEvent.dragEnd(a, { dataTransfer: d });
  });
});

describe('Grid: menu memakai urutan saat klik', () => {
  it('perpindahan dihitung dari urutan terbaru, bukan saat menu dibuka', async () => {
    const user = userEvent.setup();
    const { container } = await renderCols({ reorderable: true });
    fireEvent.contextMenu(headerCell(container, 'Nama'));
    const menu = await screen.findByRole('menu');
    // Susun ulang lewat seretan saat menu masih terbuka.
    dragCol(container, 'Kode', 'Nama');
    await waitFor(() => expect(headerOrder(container)).toEqual(['Kode', 'Nama', 'Jml', 'Kategori']));
    // Klik "ke kanan": Nama melompat melewati Jml pada urutan SAAT INI.
    await user.click(within(menu).getByText('Geser kolom ke kanan'));
    await waitFor(() => expect(headerOrder(container)).toEqual(['Kode', 'Jml', 'Nama', 'Kategori']));
  });
});

describe('Grid: tepi kasus susun kolom', () => {
  const focusCol = (body, n) => { for (let i = 0; i < n; i++) fireEvent.keyDown(body, { key: 'ArrowRight' }); };

  it('geser keyboard aman setelah kolom fokus disembunyikan', async () => {
    const user = userEvent.setup();
    const { container } = await renderCols({ reorderable: true, rightSplit: 1 });
    const body = container.querySelector('.dui-grid-body');
    fireEvent.keyDown(body, { key: 'ArrowDown' });
    focusCol(body, 3);
    await toggleColumn(container, user, 'Kode');
    await waitFor(() => expect(headerOrder(container)).toEqual(['Nama', 'Jml', 'Kategori']));
    expect(container.querySelector('.is-cellfocus')).toHaveTextContent('Buah');
    fireEvent.keyDown(body, { key: 'ArrowLeft', altKey: true, shiftKey: true });
    expect(headerOrder(container)).toEqual(['Nama', 'Jml', 'Kategori']); // seksi kanan berisi satu kolom
  });

  it('batas seksi kanan tetap berlaku saat bekunya dilepas', async () => {
    const { container } = await renderCols({ reorderable: true, leftSplit: 1, rightSplit: 1 });
    const body = container.querySelector('.dui-grid-body');
    const ro = globalThis.ResizeObserver.instances.at(-1);
    body.__mockCW = 200;
    ro.callback([{ target: body }], ro);
    await waitFor(() => expect(container.querySelector('.is-rsplit')).toBeNull());
    focusCol(body, 3);
    fireEvent.keyDown(body, { key: 'ArrowLeft', altKey: true, shiftKey: true });
    expect(headerOrder(container)).toEqual(ORDER);
  });

  it('kolom yang digeser lewat keyboard ikut digulir ke area terlihat', async () => {
    const { container } = await renderCols({ reorderable: true });
    const body = container.querySelector('.dui-grid-body');
    body.__mockCW = 200;
    for (let i = 0; i < 3; i++) fireEvent.keyDown(body, { key: 'ArrowRight', altKey: true, shiftKey: true });
    expect(headerOrder(container)).toEqual(['Jml', 'Kategori', 'Kode', 'Nama']);
    expect(body.scrollLeft).toBe(200); // lebar total 400
  });

  it('gulir otomatis berhenti saat grid dilepas di tengah seretan', async () => {
    const { container, unmount } = await renderCols({ reorderable: true });
    const body = container.querySelector('.dui-grid-body');
    body.__scrollLeft = 5000;
    const d = dt();
    fireEvent.dragStart(headerCell(container, 'Nama'), { dataTransfer: d });
    dragOverAt(headerCell(container, 'Jml'), d, 10);
    await waitFor(() => expect(body.scrollLeft).toBeLessThan(5000));
    unmount();
    const stopped = body.scrollLeft;
    await new Promise((r) => setTimeout(r, 80));
    expect(body.scrollLeft).toBe(stopped);
  });

  it('melepas tepat setelah masuk sel tetap sah; indikator bertahan di dalam sel', async () => {
    const { container } = await renderCols({ reorderable: true });
    const target = headerCell(container, 'Kategori');
    const d = dt();
    fireEvent.dragStart(headerCell(container, 'Nama'), { dataTransfer: d });
    const enter = createEvent.dragEnter(target, { dataTransfer: d });
    enter.clientX = 999;
    fireEvent(target, enter);
    expect(enter.defaultPrevented).toBe(true);
    const leave = createEvent.dragLeave(target, { dataTransfer: d });
    Object.defineProperty(leave, 'relatedTarget', { value: target.querySelector('.dui-grid-htext') });
    fireEvent(target, leave);
    expect(target).toHaveClass('is-drop-after');
    fireEvent.drop(target, { dataTransfer: d });
    expect(headerOrder(container)).toEqual(['Jml', 'Kategori', 'Nama', 'Kode']);
  });
});
