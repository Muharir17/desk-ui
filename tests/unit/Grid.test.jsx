import { describe, it, expect, vi } from 'vitest';
import { act, screen, fireEvent, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithUI } from '../setup.js';
import { Grid } from '../../src/Grid.jsx';
import React from 'react';

const COLUMNS = [
  { id: 'nama', header: 'Nama', width: 140, filter: 'text' },
  { id: 'qty', header: 'Jml', type: 'number', width: 80, summary: 'sum', editable: true, filter: 'text' },
  { id: 'kategori', header: 'Kategori', width: 110, filter: 'select' },
];
const ROWS = [
  { id: 1, nama: 'Duku', qty: 200, kategori: 'Buah' },
  { id: 2, nama: 'Ceri', qty: 90, kategori: 'Buah' },
  { id: 3, nama: 'Apel', qty: 30, kategori: 'Buah' },
  { id: 4, nama: 'Bayam', qty: 150, kategori: 'Sayur' },
];

const rows = (container) => [...container.querySelectorAll('.dui-grid-body .dui-grid-row:not(.is-skel)')];
const dataRows = (container) => rows(container).filter((r) => !r.classList.contains('is-group'));
const firstColText = (r) => r.querySelector('.dui-grid-cell').textContent;
const names = (container) => dataRows(container).map(firstColText);
const headerCell = (container, text) =>
  [...container.querySelectorAll('.dui-grid-head .dui-grid-hcell')].find((c) => c.textContent.includes(text));
const body = (container) => container.querySelector('.dui-grid-body');
// jsdom tidak punya PointerEvent: kirim MouseEvent bertipe pointer* agar
// modifier (ctrl/shift) dan koordinat (clientX/Y) ikut terbaca.
const pdown = (el, init = {}) =>
  fireEvent(el, new MouseEvent('pointerdown', { bubbles: true, cancelable: true, ...init }));
const pmove = (el, init = {}) =>
  fireEvent(el, new MouseEvent('pointermove', { bubbles: true, cancelable: true, ...init }));
const pup = (el, init = {}) =>
  fireEvent(el, new MouseEvent('pointerup', { bubbles: true, cancelable: true, ...init }));

function renderGrid(props = {}) {
  return renderWithUI(<Grid columns={COLUMNS} data={ROWS} {...props} />);
}

describe('Grid: render dasar', () => {
  it('merender header kolom dan semua baris data', () => {
    const { container } = renderGrid();
    expect(headerCell(container, 'Nama')).toBeInTheDocument();
    expect(headerCell(container, 'Kategori')).toBeInTheDocument();
    expect(names(container)).toEqual(['Duku', 'Ceri', 'Apel', 'Bayam']);
  });

  it('menampilkan emptyText saat data kosong', () => {
    const { container } = renderGrid({ data: [] });
    expect(container.querySelector('.dui-grid-empty')).toHaveTextContent('Tidak ada data');
  });

  it('emptyText bisa dikustomisasi', () => {
    const { container } = renderGrid({ data: [], emptyText: 'Belum ada baris' });
    expect(container.querySelector('.dui-grid-empty')).toHaveTextContent('Belum ada baris');
  });

  it('rowNumbers menampilkan kolom # dan nomor baris', () => {
    const { container } = renderGrid({ rowNumbers: true });
    expect(container.querySelector('.dui-grid-hcell.is-rn')).toHaveTextContent('#');
    expect(dataRows(container)[0].querySelector('.is-rn')).toHaveTextContent('1');
  });

  it('getRowClass menambah kelas per baris', () => {
    const { container } = renderGrid({ getRowClass: (r) => (r.qty > 100 ? 'is-besar' : null) });
    expect(container.querySelectorAll('.dui-grid-row.is-besar')).toHaveLength(2);
  });

  it('footer kustom dirender di .dui-grid-foot', () => {
    const { container } = renderGrid({ footer: <span>kaki</span> });
    expect(container.querySelector('.dui-grid-foot')).toHaveTextContent('kaki');
  });

  it('kolom format dipakai untuk tampilan sel; tooltip hanya saat terpotong', () => {
    const cols = [{ id: 'v', header: 'V', format: (v) => `Rp ${v}` }];
    const { container } = renderGrid({ columns: cols, data: [{ id: 1, v: 5 }] });
    const cell = dataRows(container)[0].querySelector('.dui-grid-cell');
    expect(cell).toHaveTextContent('Rp 5');
    expect(cell).not.toHaveAttribute('title');
    expect(cell).toHaveAttribute('data-dui-tip-overflow', '');
  });
});

describe('Grid ref methods', () => {
  it('scrolls to a virtualized row by ID and keeps the rendered window bounded', () => {
    const ref = React.createRef();
    const data = Array.from({ length: 100_000 }, (_, id) => ({ id, nama: `Row ${id}` }));
    const { container } = renderGrid({ ref, data });
    expect(screen.queryByText('Row 99999')).toBeNull();
    act(() => expect(ref.current.scrollToRow(99999)).toBe(true));
    expect(body(container).scrollTop).toBe(100_000 * 28 - 300);
    expect(screen.getByText('Row 99999')).toBeVisible();
    expect(dataRows(container).length).toBeLessThan(30);
    expect(ref.current.scrollToRow('99999')).toBe(false);
    act(() => expect(ref.current.scrollToRow(0)).toBe(true));
    expect(body(container).scrollTop).toBe(0);
  });

  it('reads a safe copy of the selection and applies and clears the same filters as the header', () => {
    const ref = React.createRef();
    const { container, unmount } = renderGrid({ ref, selection: 'multi', defaultSelected: [2] });
    const handle = ref.current;
    handle.getSelected().push(99);
    expect(handle.getSelected()).toEqual([2]);
    pdown(dataRows(container)[0], { ctrlKey: true });
    expect(handle.getSelected()).toEqual([2, 1]);

    act(() => expect(handle.setFilter('qty', '>100')).toBe(true));
    expect(screen.getByLabelText('Filter Jml')).toHaveValue('>100');
    expect(names(container)).toEqual(['Duku', 'Bayam']);
    expect(handle.getSelected()).toEqual([2, 1]);
    expect(handle.scrollToRow(2)).toBe(false);
    expect(handle.setFilter('unknown-column', 'ignored')).toBe(false);

    act(() => expect(handle.setFilter('qty', null)).toBe(true));
    expect(screen.getByLabelText('Filter Jml')).toHaveValue('');
    expect(names(container)).toHaveLength(4);
    expect(ref.current).toBe(handle);
    unmount();
    expect(ref.current).toBeNull();
  });

  it('exports filtered and sorted rows with the columns currently shown', async () => {
    const user = userEvent.setup();
    const ref = React.createRef();
    const columns = [{ ...COLUMNS[0] }, { ...COLUMNS[1], hidden: true }, COLUMNS[2]];
    const { container } = renderGrid({ ref, columns });
    expect(ref.current.exportCSV().split('\n')[0]).toBe('Nama;Kategori');

    fireEvent.contextMenu(headerCell(container, 'Nama'));
    const menu = await screen.findByRole('menu');
    await user.click(within(menu).getByText('Kolom'));
    await user.click(await screen.findByText('Jml', { selector: '.dui-menu-item .dui-menu-text' }));
    act(() => expect(ref.current.setFilter('kategori', 'Buah')).toBe(true));
    fireEvent.click(headerCell(container, 'Nama'));
    expect(ref.current.exportCSV(',')).toBe('Nama,Jml,Kategori\nApel,30,Buah\nCeri,90,Buah\nDuku,200,Buah');
  });
});

describe('Grid: pengurutan', () => {
  it('klik header: naik, turun, lalu hapus urutan', async () => {
    const user = userEvent.setup();
    const { container } = renderGrid();
    const h = headerCell(container, 'Nama');

    await user.click(h);
    expect(names(container)).toEqual(['Apel', 'Bayam', 'Ceri', 'Duku']);
    expect(h).toHaveClass('is-sorted');

    await user.click(h);
    expect(names(container)).toEqual(['Duku', 'Ceri', 'Bayam', 'Apel']);

    await user.click(h);
    expect(names(container)).toEqual(['Duku', 'Ceri', 'Apel', 'Bayam']); // urutan data asal
    expect(h).not.toHaveClass('is-sorted');
  });

  it('kolom sortable=false tidak diurutkan saat diklik', async () => {
    const user = userEvent.setup();
    const cols = COLUMNS.map((c) => (c.id === 'nama' ? { ...c, sortable: false } : c));
    const { container } = renderGrid({ columns: cols });
    await user.click(headerCell(container, 'Nama'));
    expect(names(container)).toEqual(['Duku', 'Ceri', 'Apel', 'Bayam']);
  });

  it('kolom angka diurutkan secara numerik', async () => {
    const user = userEvent.setup();
    const { container } = renderGrid();
    await user.click(headerCell(container, 'Jml'));
    const qtys = dataRows(container).map((r) => r.querySelectorAll('.dui-grid-cell')[1].textContent);
    expect(qtys).toEqual(['30', '90', '150', '200']);
  });

  it('col.value dipakai sebagai kunci urut', async () => {
    const user = userEvent.setup();
    // Nilai turunan: urut berdasarkan qty, bukan teks nama.
    const cols = [{ id: 'nama', header: 'Nama', value: (r) => r.qty }];
    const { container } = renderGrid({ columns: cols });
    await user.click(headerCell(container, 'Nama'));
    // Sel menampilkan hasil col.value (qty): urutan naik 30, 90, 150, 200.
    expect(names(container)).toEqual(['30', '90', '150', '200']);
    await user.click(headerCell(container, 'Nama'));
    expect(names(container)).toEqual(['200', '150', '90', '30']);
  });
});

describe('Grid: filter header', () => {
  it('filter teks mencocokkan substring (case-insensitive)', async () => {
    const { container } = renderGrid();
    fireEvent.change(screen.getByLabelText('Filter Nama'), { target: { value: 'aPe' } });
    await waitFor(() => expect(names(container)).toEqual(['Apel']));
  });

  it('filter angka mendukung operator >100', async () => {
    const { container } = renderGrid();
    fireEvent.change(screen.getByLabelText('Filter Jml'), { target: { value: '>100' } });
    await waitFor(() => expect(names(container)).toEqual(['Duku', 'Bayam']));
  });

  it('filter angka mendukung rentang 5..100 (tanpa spasi)', async () => {
    const { container } = renderGrid();
    fireEvent.change(screen.getByLabelText('Filter Jml'), { target: { value: '5..100' } });
    await waitFor(() => expect(names(container)).toEqual(['Ceri', 'Apel']));
  });

  it('filter angka mendukung rentang 5 .. 100', async () => {
    const { container } = renderGrid();
    fireEvent.change(screen.getByLabelText('Filter Jml'), { target: { value: '5 .. 100' } });
    await waitFor(() => expect(names(container)).toEqual(['Ceri', 'Apel']));
  });

  it('filter angka mendukung >= dan =', async () => {
    const { container } = renderGrid();
    const input = screen.getByLabelText('Filter Jml');
    fireEvent.change(input, { target: { value: '>=150' } });
    await waitFor(() => expect(names(container)).toEqual(['Duku', 'Bayam']));
    fireEvent.change(input, { target: { value: '=90' } });
    await waitFor(() => expect(names(container)).toEqual(['Ceri']));
  });

  it('filter select mencocokkan nilai persis', async () => {
    const { container } = renderGrid();
    const sel = screen.getByLabelText('Filter Kategori');
    expect(within(sel).getByText('(Semua)')).toBeInTheDocument();
    fireEvent.change(sel, { target: { value: 'Sayur' } });
    await waitFor(() => expect(names(container)).toEqual(['Bayam']));
  });

  it('total footer mengikuti baris yang lolos filter', async () => {
    const { container } = renderGrid();
    const sumCell = () => container.querySelectorAll('.dui-grid-sum .dui-grid-hcell')[1];
    expect(sumCell()).toHaveTextContent('470');
    fireEvent.change(screen.getByLabelText('Filter Jml'), { target: { value: '>100' } });
    await waitFor(() => expect(sumCell()).toHaveTextContent('350'));
  });

  it('kolom pertama footer menampilkan "Total" bila tanpa summary', () => {
    const { container } = renderGrid();
    expect(container.querySelectorAll('.dui-grid-sum .dui-grid-hcell')[0]).toHaveTextContent('Total');
  });

  it('filter ikon penanda muncul di header saat filter aktif', async () => {
    const { container } = renderGrid();
    fireEvent.change(screen.getByLabelText('Filter Nama'), { target: { value: 'ap' } });
    await waitFor(() => expect(headerCell(container, 'Nama').querySelector('.dui-grid-hfilter')).toBeInTheDocument());
  });
});

describe('Grid: seleksi', () => {
  it('seleksi tunggal lewat klik', async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();
    const { container } = renderGrid({ onSelectionChange });
    await user.click(dataRows(container)[1]);
    expect(onSelectionChange).toHaveBeenCalledWith([2]);
    expect(dataRows(container)[1]).toHaveClass('is-selected');
  });

  it('multi: Ctrl+klik menambah dan mengurangi seleksi', async () => {
    const onSelectionChange = vi.fn();
    const { container } = renderGrid({ selection: 'multi', onSelectionChange });
    const rs = dataRows(container);
    pdown(rs[0]);
    pdown(rs[2], { ctrlKey: true });
    expect(onSelectionChange).toHaveBeenLastCalledWith([1, 3]);
    pdown(dataRows(container)[0], { ctrlKey: true });
    expect(onSelectionChange).toHaveBeenLastCalledWith([3]);
  });

  it('multi: Shift+klik memilih rentang dari jangkar', async () => {
    const onSelectionChange = vi.fn();
    const { container } = renderGrid({ selection: 'multi', onSelectionChange });
    pdown(dataRows(container)[0]);
    pdown(dataRows(container)[3], { shiftKey: true });
    expect(onSelectionChange).toHaveBeenLastCalledWith([1, 2, 3, 4]);
  });

  it('multi: Ctrl+A memilih semua baris daun', async () => {
    const onSelectionChange = vi.fn();
    const { container } = renderGrid({ selection: 'multi', onSelectionChange });
    fireEvent.keyDown(body(container), { key: 'a', ctrlKey: true });
    expect(onSelectionChange).toHaveBeenCalledWith([1, 2, 3, 4]);
  });

  it('selection="none" tidak memilih apa pun', async () => {
    const onSelectionChange = vi.fn();
    const { container } = renderGrid({ selection: 'none', onSelectionChange });
    fireEvent.pointerDown(dataRows(container)[0]);
    expect(onSelectionChange).not.toHaveBeenCalled();
    expect(container.querySelector('.is-selected')).toBeNull();
  });

  it('panah bawah menggerakkan fokus dan memilih baris', async () => {
    const onSelectionChange = vi.fn();
    const { container } = renderGrid({ onSelectionChange });
    fireEvent.keyDown(body(container), { key: 'ArrowDown' });
    expect(onSelectionChange).toHaveBeenCalledWith([1]);
    fireEvent.keyDown(body(container), { key: 'ArrowDown' });
    expect(onSelectionChange).toHaveBeenCalledWith([2]);
  });

  it('End melompat ke baris terakhir, Home ke pertama', async () => {
    const onSelectionChange = vi.fn();
    const { container } = renderGrid({ onSelectionChange });
    fireEvent.keyDown(body(container), { key: 'End' });
    expect(onSelectionChange).toHaveBeenCalledWith([4]);
    fireEvent.keyDown(body(container), { key: 'Home' });
    expect(onSelectionChange).toHaveBeenCalledWith([1]);
  });
});

describe('Grid: edit sel', () => {
  it('klik ganda membuka editor, Enter menyimpan onCellEdit', async () => {
    const user = userEvent.setup();
    const onCellEdit = vi.fn();
    const { container } = renderGrid({ onCellEdit });
    const cell = dataRows(container)[0].querySelectorAll('.dui-grid-cell')[1];
    await user.dblClick(cell);
    const editor = await within(cell).findByRole('textbox');
    expect(editor).toHaveValue('200');
    await user.clear(editor);
    await user.type(editor, '250');
    await user.keyboard('{Enter}');
    expect(onCellEdit).toHaveBeenCalledWith(1, 'qty', 250, ROWS[0]);
    expect(container.querySelector('.dui-cell-editor')).toBeNull();
  });

  it('Escape membatalkan edit tanpa memanggil onCellEdit', async () => {
    const user = userEvent.setup();
    const onCellEdit = vi.fn();
    const { container } = renderGrid({ onCellEdit });
    const cell = dataRows(container)[0].querySelectorAll('.dui-grid-cell')[1];
    await user.dblClick(cell);
    const editor = await within(cell).findByRole('textbox');
    await user.clear(editor);
    await user.type(editor, '999');
    await user.keyboard('{Escape}');
    expect(onCellEdit).not.toHaveBeenCalled();
    expect(container.querySelector('.dui-cell-editor')).toBeNull();
  });

  it('angka tidak valid dikembalikan ke nilai lama (onCellEdit tak dipanggil)', async () => {
    const user = userEvent.setup();
    const onCellEdit = vi.fn();
    const { container } = renderGrid({ onCellEdit });
    const cell = dataRows(container)[0].querySelectorAll('.dui-grid-cell')[1];
    await user.dblClick(cell);
    const editor = await within(cell).findByRole('textbox');
    await user.clear(editor);
    await user.type(editor, 'abc');
    await user.keyboard('{Enter}');
    expect(onCellEdit).not.toHaveBeenCalled();
  });

  it('nilai sama tidak memicu onCellEdit', async () => {
    const user = userEvent.setup();
    const onCellEdit = vi.fn();
    const { container } = renderGrid({ onCellEdit });
    const cell = dataRows(container)[0].querySelectorAll('.dui-grid-cell')[1];
    await user.dblClick(cell);
    await user.keyboard('{Enter}');
    expect(onCellEdit).not.toHaveBeenCalled();
  });

  it('editor select dari col.options mengirim pilihan', async () => {
    const onCellEdit = vi.fn();
    const cols = [{ id: 'kategori', header: 'Kategori', editable: true, options: ['Buah', 'Sayur'] }];
    const { container } = renderGrid({ columns: cols, onCellEdit });
    const cell = dataRows(container)[0].querySelector('.dui-grid-cell');
    fireEvent.doubleClick(cell);
    const editor = await within(cell).findByRole('combobox');
    fireEvent.change(editor, { target: { value: 'Sayur' } });
    expect(onCellEdit).toHaveBeenCalledWith(1, 'kategori', 'Sayur', ROWS[0]);
  });

  it('Enter pada sel editable membuka editor (F2 juga)', async () => {
    const { container } = renderGrid({ onCellEdit: vi.fn() });
    const cell = dataRows(container)[0].querySelectorAll('.dui-grid-cell')[1];
    fireEvent.pointerDown(cell);
    fireEvent.keyDown(body(container), { key: 'Enter' });
    const editor = await within(cell).findByRole('textbox');
    fireEvent.keyDown(editor, { key: 'Escape' });
    fireEvent.pointerDown(cell);
    fireEvent.keyDown(body(container), { key: 'F2' });
    expect(await within(cell).findByRole('textbox')).toBeInTheDocument();
  });
});

describe('Grid cell validation', () => {
  it('keeps an invalid number open and validates normalized values before saving', async () => {
    const user = userEvent.setup();
    const onCellEdit = vi.fn();
    const validate = vi.fn((value) => typeof value === 'number' && value >= 0 ? undefined : 'Enter a nonnegative quantity.');
    const columns = [{ ...COLUMNS[1], validate }];
    const { container } = renderGrid({ columns, onCellEdit });
    const cell = dataRows(container)[0].querySelector('.dui-grid-cell');
    fireEvent.doubleClick(cell);
    const editor = await within(cell).findByRole('textbox', { name: 'Jml' });

    fireEvent.change(editor, { target: { value: 'abc' } });
    await user.keyboard('{Enter}');
    expect(within(cell).getByRole('alert')).toHaveTextContent('Masukkan angka yang valid.');
    expect(validate).not.toHaveBeenCalled();

    fireEvent.change(editor, { target: { value: '' } });
    await user.keyboard('{Enter}');
    expect(validate).toHaveBeenLastCalledWith(null, ROWS[0]);
    expect(editor).toHaveAccessibleDescription('Enter a nonnegative quantity.');
    expect(editor).toHaveAttribute('aria-invalid', 'true');
    expect(editor).toHaveFocus();
    expect(onCellEdit).not.toHaveBeenCalled();

    fireEvent.change(editor, { target: { value: '12,5' } });
    await user.keyboard('{Enter}');
    expect(validate).toHaveBeenLastCalledWith(12.5, ROWS[0]);
    expect(onCellEdit).toHaveBeenCalledExactlyOnceWith(1, 'qty', 12.5, ROWS[0]);
    expect(within(cell).queryByRole('alert')).toBeNull();
  });

  it('allows focus to leave after an invalid blur and discards the draft on Escape', async () => {
    const user = userEvent.setup();
    const onCellEdit = vi.fn();
    const columns = [{ ...COLUMNS[0], editable: true, validate: (value) => value ? undefined : 'Enter a name.' }];
    const { container } = renderGrid({ columns, onCellEdit, footer: <button>Continue</button> });
    const cell = dataRows(container)[0].querySelector('.dui-grid-cell');
    fireEvent.doubleClick(cell);
    const editor = await within(cell).findByRole('textbox');
    await user.clear(editor);
    await user.click(screen.getByRole('button', { name: 'Continue' }));
    expect(screen.getByRole('button', { name: 'Continue' })).toHaveFocus();
    expect(within(cell).getByRole('alert')).toHaveTextContent('Enter a name.');
    await user.click(editor);
    await user.keyboard('{Escape}');
    expect(within(cell).getByText('Duku')).toBeVisible();
    expect(within(cell).queryByRole('alert')).toBeNull();
    expect(onCellEdit).not.toHaveBeenCalled();
  });

  it('keeps a rejected select option editable and saves a later valid option', async () => {
    const onCellEdit = vi.fn();
    const columns = [{
      id: 'kategori', header: 'Kategori', editable: true,
      options: ['Buah', 'Sayur', 'Bumbu'],
      validate: (value) => value === 'Sayur' ? 'Pick another category.' : undefined,
    }];
    const { container } = renderGrid({ columns, onCellEdit });
    const cell = dataRows(container)[0].querySelector('.dui-grid-cell');
    fireEvent.doubleClick(cell);
    const editor = await within(cell).findByRole('combobox');
    fireEvent.change(editor, { target: { value: 'Sayur' } });
    expect(editor).toHaveValue('Sayur');
    expect(editor).toHaveAccessibleDescription('Pick another category.');
    expect(onCellEdit).not.toHaveBeenCalled();
    fireEvent.change(editor, { target: { value: 'Bumbu' } });
    expect(onCellEdit).toHaveBeenCalledExactlyOnceWith(1, 'kategori', 'Bumbu', ROWS[0]);
  });

  it('validates pointer and keyboard checkbox changes without replacing a rejected value', async () => {
    const user = userEvent.setup();
    const onCellEdit = vi.fn();
    const data = [{ id: 1, enabled: true }, { id: 2, enabled: true }];
    const validate = vi.fn((value, row) => row.id === 1 && !value ? 'This row must stay enabled.' : undefined);
    const columns = [{ id: 'enabled', header: 'Enabled', type: 'check', editable: true, validate }];
    const { container } = renderGrid({ columns, data, onCellEdit });
    const [first, second] = dataRows(container).map((row) => row.querySelector('.dui-grid-cell'));
    await user.click(first.querySelector('.dui-check-box'));
    expect(await within(first).findByRole('alert')).toHaveTextContent('This row must stay enabled.');
    expect(first.querySelector('.dui-check-box')).toHaveClass('is-on');
    fireEvent.keyDown(body(container), { key: ' ' });
    expect(validate).toHaveBeenCalledTimes(2);
    expect(validate).toHaveBeenLastCalledWith(false, data[0]);
    expect(onCellEdit).not.toHaveBeenCalled();

    fireEvent.pointerDown(second);
    fireEvent.keyDown(body(container), { key: ' ' });
    expect(onCellEdit).toHaveBeenCalledExactlyOnceWith(2, 'enabled', false, data[1]);
    expect(within(first).queryByRole('alert')).toBeNull();
  });

  it('keeps the editor attached to the same row when sorting changes its position', async () => {
    const user = userEvent.setup();
    const onCellEdit = vi.fn();
    const columns = [{ ...COLUMNS[0], editable: true }];
    const { container } = renderGrid({ columns, onCellEdit });
    const cell = dataRows(container)[0].querySelector('.dui-grid-cell');
    fireEvent.doubleClick(cell);
    const editor = await within(cell).findByRole('textbox');
    fireEvent.change(editor, { target: { value: 'Duku Baru' } });
    fireEvent.click(headerCell(container, 'Nama'));
    expect(dataRows(container)[0]).toHaveTextContent('Apel');
    expect(editor).toHaveValue('Duku Baru');
    await user.keyboard('{Enter}');
    expect(onCellEdit).toHaveBeenCalledExactlyOnceWith(1, 'nama', 'Duku Baru', ROWS[0]);
  });
});

describe('Grid: kolom check & salin', () => {
  const checkCols = [
    { id: 'aktif', header: 'Aktif', type: 'check', editable: true, width: 60 },
    { id: 'nama', header: 'Nama' },
  ];
  const checkRows = [
    { id: 1, aktif: true, nama: 'A' },
    { id: 2, aktif: false, nama: 'B' },
  ];

  it('klik kotak centang memanggil onCellEdit dengan nilai kebalikan', async () => {
    const user = userEvent.setup();
    const onCellEdit = vi.fn();
    const { container } = renderGrid({ columns: checkCols, data: checkRows, onCellEdit });
    const box = dataRows(container)[0].querySelector('.dui-check-box');
    await user.click(box);
    expect(onCellEdit).toHaveBeenCalledWith(1, 'aktif', false, checkRows[0]);
  });

  it('Spasi pada sel check memanggil onCellEdit', () => {
    const onCellEdit = vi.fn();
    const { container } = renderGrid({ columns: checkCols, data: checkRows, onCellEdit });
    const cell = dataRows(container)[1].querySelectorAll('.dui-grid-cell')[0];
    fireEvent.pointerDown(cell);
    fireEvent.keyDown(body(container), { key: ' ' });
    expect(onCellEdit).toHaveBeenCalledWith(2, 'aktif', true, checkRows[1]);
  });

  it('Ctrl+C menyalin TSV baris terpilih ke clipboard', async () => {
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined);
    const { container } = renderGrid({ defaultSelected: [1, 3] });
    fireEvent.keyDown(body(container), { key: 'c', ctrlKey: true });
    expect(writeText).toHaveBeenCalledWith('Duku\t200\tBuah\nApel\t30\tBuah');
  });

  it('Ctrl+C tanpa seleksi tidak menyalin', () => {
    const writeText = vi.spyOn(navigator.clipboard, 'writeText');
    const { container } = renderGrid();
    fireEvent.keyDown(body(container), { key: 'c', ctrlKey: true });
    expect(writeText).not.toHaveBeenCalled();
  });
});

describe('Grid: menu konteks header', () => {
  const openMenu = async (container, headerText) => {
    fireEvent.contextMenu(headerCell(container, headerText));
    return await screen.findByRole('menu');
  };

  it('klik kanan header membuka menu aksi kolom', async () => {
    const { container } = renderGrid();
    const menu = await openMenu(container, 'Nama');
    expect(within(menu).getByText('Urutkan naik')).toBeInTheDocument();
    expect(within(menu).getByText('Urutkan turun')).toBeInTheDocument();
    expect(within(menu).getByText('Hapus urutan')).toBeInTheDocument();
    expect(within(menu).getByText('Hapus semua filter')).toBeInTheDocument();
    expect(within(menu).getByText('Lebar otomatis')).toBeInTheDocument();
    expect(within(menu).getByText('Kolom')).toBeInTheDocument();
  });

  it('"Urutkan turun" dari menu mengurutkan kolom', async () => {
    const user = userEvent.setup();
    const { container } = renderGrid();
    const menu = await openMenu(container, 'Nama');
    await user.click(within(menu).getByText('Urutkan turun'));
    expect(names(container)).toEqual(['Duku', 'Ceri', 'Bayam', 'Apel']);
  });

  it('"Hapus semua filter" mengosongkan filter aktif', async () => {
    const user = userEvent.setup();
    const { container } = renderGrid();
    fireEvent.change(screen.getByLabelText('Filter Nama'), { target: { value: 'apel' } });
    await waitFor(() => expect(names(container)).toEqual(['Apel']));
    const menu = await openMenu(container, 'Nama');
    await user.click(within(menu).getByText('Hapus semua filter'));
    expect(names(container)).toHaveLength(4);
    expect(screen.getByLabelText('Filter Nama')).toHaveValue('');
  });

  it('submenu Kolom menyembunyikan kolom; minimal satu kolom tersisa', async () => {
    const user = userEvent.setup();
    const { container } = renderGrid();

    const hideCol = async (headerText, itemText) => {
      const menu = await openMenu(container, headerText);
      await user.click(within(menu).getByText('Kolom'));
      await user.click(await screen.findByText(itemText, { selector: '.dui-menu-item .dui-menu-text' }));
    };

    await hideCol('Nama', 'Nama');
    expect(headerCell(container, 'Nama')).toBeUndefined();
    expect(names(container).length).toBe(4);

    await hideCol('Jml', 'Jml');
    expect(headerCell(container, 'Jml')).toBeUndefined();

    // Kolom terakhir tidak bisa disembunyikan.
    await hideCol('Kategori', 'Kategori');
    expect(headerCell(container, 'Kategori')).toBeDefined();
  });

  it('"Kelompokkan menurut" dari menu membentuk baris grup + subtotal', async () => {
    const user = userEvent.setup();
    const { container } = renderGrid();
    const menu = await openMenu(container, 'Kategori');
    await user.click(within(menu).getByText('Kelompokkan menurut "Kategori"'));

    const groups = container.querySelectorAll('.dui-grid-row.is-group');
    expect(groups).toHaveLength(2);
    expect(groups[0]).toHaveTextContent('Kategori: Buah');
    expect(groups[0].querySelector('.dui-badge')).toHaveTextContent('3');
    // subtotal qty pada grup Buah = 200+90+30
    expect(groups[0]).toHaveTextContent('320');
    expect(groups[1]).toHaveTextContent('Kategori: Sayur');

    // Klik grup melipatnya.
    await user.click(groups[0]);
    expect(container.querySelectorAll('.dui-grid-row.is-group')).toHaveLength(2);
    expect(names(container)).toEqual(['Bayam']);
  });

  it('grup bisa dilipat/dibuka lewat Enter pada baris grup', async () => {
    const { container } = renderGrid({ defaultGroupBy: 'kategori' });
    const groups = container.querySelectorAll('.dui-grid-row.is-group');
    expect(groups).toHaveLength(2);
    fireEvent.pointerDown(groups[0]);
    fireEvent.keyDown(body(container), { key: 'Enter' });
    // Setelah tutup grup pertama, hanya barisnya yang hilang.
    expect(names(container)).toEqual(['Bayam']);
  });

  it('"Hapus pengelompokan" mengembalikan daftar datar', async () => {
    const user = userEvent.setup();
    const onGroupByChange = vi.fn();
    const { container } = renderGrid({ defaultGroupBy: 'kategori', onGroupByChange });
    expect(container.querySelectorAll('.dui-grid-row.is-group')).toHaveLength(2);
    const menu = await openMenu(container, 'Kategori');
    await user.click(within(menu).getByText('Hapus pengelompokan'));
    expect(onGroupByChange).toHaveBeenCalledWith(null);
    expect(container.querySelectorAll('.dui-grid-row.is-group')).toHaveLength(0);
  });

  it('"Lebar otomatis" memakai pengukuran kanvas dan membatasi 500', async () => {
    const user = userEvent.setup();
    const { container } = renderGrid();
    const menu = await openMenu(container, 'Nama');
    await user.click(within(menu).getByText('Lebar otomatis'));
    await waitFor(() => {
      const w = parseInt(headerCell(container, 'Nama').style.width, 10);
      expect(w).not.toBe(140);
      expect(w).toBeGreaterThan(0);
      expect(w).toBeLessThanOrEqual(500);
    });
  });
});

describe('Grid: groupable panel', () => {
  it('menampilkan panel seret dan chip grup aktif dengan tombol hapus', async () => {
    const user = userEvent.setup();
    const onGroupByChange = vi.fn();
    const { container } = renderGrid({ groupable: true, groupBy: 'kategori', onGroupByChange });
    const panel = container.querySelector('.dui-grid-group');
    expect(panel).toBeInTheDocument();
    const chip = panel.querySelector('.dui-chip');
    expect(chip).toHaveTextContent('Kategori');
    await user.click(within(chip).getByRole('button', { name: 'Hapus pengelompokan' }));
    expect(onGroupByChange).toHaveBeenCalledWith(null);
  });

  it('"Tutup semua" dan "Buka semua" mengatur lipatan grup', async () => {
    const user = userEvent.setup();
    const { container } = renderGrid({ groupable: true, groupBy: 'kategori' });
    await user.click(screen.getByText('Tutup semua'));
    expect(names(container)).toHaveLength(0);
    await user.click(screen.getByText('Buka semua'));
    expect(names(container)).toHaveLength(4);
  });

  it('petunjuk seret tampil bila belum ada grup', () => {
    const { container } = renderGrid({ groupable: true });
    expect(container.querySelector('.dui-grid-group-hint')).toHaveTextContent('Seret judul kolom ke sini untuk mengelompokkan');
  });
});

describe('Grid: ubah lebar kolom', () => {
  it('resizer menyeret mengubah lebar kolom dengan batas min', () => {
    const { container } = renderGrid();
    const resizer = headerCell(container, 'Nama').querySelector('.dui-grid-resizer');
    pdown(resizer, { clientX: 100 });
    pmove(window, { clientX: 160 });
    expect(parseInt(headerCell(container, 'Nama').style.width, 10)).toBe(140 + 60);
    pup(window);
    // Batas bawah: seret jauh ke kiri.
    pdown(resizer, { clientX: 100 });
    pmove(window, { clientX: -500 });
    expect(parseInt(headerCell(container, 'Nama').style.width, 10)).toBe(40);
    pup(window);
  });
});

describe('Grid: virtualisasi', () => {
  const many = Array.from({ length: 100000 }, (_, i) => ({ id: i + 1, nama: `Baris-${i + 1}`, qty: i, kategori: 'X' }));

  it('100.000 baris hanya merender sebagian kecil di DOM', () => {
    const { container } = renderGrid({ data: many });
    expect(container.querySelector('.dui-grid-canvas').style.height).toBe('2800000px');
    expect(dataRows(container).length).toBeLessThanOrEqual(60);
  });

  it('scroll memindahkan jendela baris', () => {
    const { container } = renderGrid({ data: many });
    const b = body(container);
    b.scrollTop = 5600; // 5600 / 28 = baris 200
    fireEvent.scroll(b);
    const rendered = dataRows(container);
    expect(rendered.length).toBeLessThanOrEqual(60);
    // Baris pertama terlihat sekitar indeks 196 (200 - buffer 4).
    expect(firstColText(rendered[0])).toBe('Baris-197');
    expect(rendered[0].style.top).toBe(`${196 * 28}px`);
  });

  it('loading menampilkan skeleton dan bukan data', () => {
    const { container } = renderGrid({ loading: true });
    expect(container.querySelector('[role="status"]')).toBeInTheDocument();
    expect(container.querySelectorAll('.dui-grid-row.is-skel').length).toBeGreaterThan(0);
    expect(container.querySelectorAll('.dui-grid-body .dui-grid-row:not(.is-skel)')).toHaveLength(0);
  });
});

describe('Grid: TreeGrid', () => {
  const treeCols = [
    { id: 'nama', header: 'Nama', filter: 'text' },
    { id: 'qty', header: 'Jml', type: 'number', summary: 'sum' },
  ];
  const treeData = [
    { id: 'a', nama: 'Induk A', qty: 10, items: [
      { id: 'a1', nama: 'Anak A1', qty: 3 },
      { id: 'a2', nama: 'Anak A2', qty: 4 },
    ] },
    { id: 'b', nama: 'Induk B', qty: 20 },
  ];

  it('anak tersembunyi sampai twisty membuka node', async () => {
    const user = userEvent.setup();
    const { container } = renderGrid({ columns: treeCols, data: treeData, treeColumn: 'nama' });
    expect(names(container)).toEqual(['Induk A', 'Induk B']);

    await user.click(container.querySelector('.dui-tree-twisty'));
    expect(names(container)).toEqual(['Induk A', 'Anak A1', 'Anak A2', 'Induk B']);

    await user.click(container.querySelector('.dui-tree-twisty'));
    expect(names(container)).toEqual(['Induk A', 'Induk B']);
  });

  it('node dengan open=true mulai terbuka', () => {
    const data = [{ id: 'a', nama: 'I', qty: 1, open: true, items: [{ id: 'a1', nama: 'A1', qty: 2 }] }];
    const { container } = renderGrid({ columns: treeCols, data, treeColumn: 'nama' });
    expect(names(container)).toEqual(['I', 'A1']);
  });

  it('filter mempertahankan induk bila turunannya lolos', async () => {
    const { container } = renderGrid({ columns: treeCols, data: treeData, treeColumn: 'nama' });
    fireEvent.change(screen.getByLabelText('Filter Nama'), { target: { value: 'Anak A1' } });
    await waitFor(() => expect(names(container)).toEqual(['Induk A', 'Anak A1']));
  });

  it('panah kanan/kiri pada kolom pohon membuka/menutup node', () => {
    const { container } = renderGrid({ columns: treeCols, data: treeData, treeColumn: 'nama' });
    const cell = dataRows(container)[0].querySelectorAll('.dui-grid-cell')[0];
    fireEvent.pointerDown(cell);
    fireEvent.keyDown(body(container), { key: 'ArrowRight' });
    expect(names(container)).toEqual(['Induk A', 'Anak A1', 'Anak A2', 'Induk B']);
    fireEvent.keyDown(body(container), { key: 'ArrowLeft' });
    expect(names(container)).toEqual(['Induk A', 'Induk B']);
  });
});

describe('Grid: callback lain', () => {
  it('onRowDoubleClick menerima baris yang diklik ganda', async () => {
    const user = userEvent.setup();
    const onRowDoubleClick = vi.fn();
    const { container } = renderGrid({ onRowDoubleClick });
    await user.dblClick(dataRows(container)[2]);
    expect(onRowDoubleClick).toHaveBeenCalledWith(ROWS[2]);
  });

  it('onDataView dipanggil dengan baris hasil filter', async () => {
    const onDataView = vi.fn();
    renderGrid({ onDataView });
    expect(onDataView).toHaveBeenLastCalledWith(ROWS);
    fireEvent.change(screen.getByLabelText('Filter Nama'), { target: { value: 'apel' } });
    await waitFor(() => expect(onDataView).toHaveBeenLastCalledWith([ROWS[2]]));
  });
});
