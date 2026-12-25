import { describe, it, expect, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import { renderWithUI } from '../setup.js';
import { DeskUIProvider } from '../../src/Provider.jsx';
import { Grid } from '../../src/Grid.jsx';
import { buildExportTable } from '../../src/grid-export.js';

const COLUMNS = [
  { id: 'nama', header: 'Nama', width: 140, filter: 'text' },
  { id: 'qty', header: 'Jml', type: 'number', width: 80, summary: 'sum' },
  { id: 'kategori', header: 'Kategori', width: 110, filter: 'select' },
  { id: 'aktif', header: 'Aktif', type: 'check', width: 60 },
];
const ROWS = [
  { id: 1, nama: 'Duku', qty: 200, kategori: 'Buah', aktif: true },
  { id: 2, nama: 'Ceri', qty: 90, kategori: 'Buah', aktif: false },
  { id: 3, nama: 'Apel', qty: 30, kategori: 'Buah', aktif: true },
  { id: 4, nama: 'Bayam', qty: 150, kategori: 'Sayur', aktif: true },
];
const renderGrid = (props, options) => renderWithUI(<Grid columns={COLUMNS} data={ROWS} {...props} />, options);

describe('buildExportTable', () => {
  it('mengubah { columns, rows } polos: header, meta kolom, nilai + teks', () => {
    const t = buildExportTable({ columns: COLUMNS, rows: ROWS.slice(0, 1) });
    expect(t.header).toEqual(['Nama', 'Jml', 'Kategori', 'Aktif']);
    expect(t.columns.map((c) => [c.id, c.width, c.align, c.type])).toEqual([
      ['nama', 140, 'left', 'text'],
      ['qty', 80, 'right', 'number'],
      ['kategori', 110, 'left', 'text'],
      ['aktif', 60, 'center', 'boolean'],
    ]);
    expect(t.body).toHaveLength(2); // 1 baris + total (ada summary)
    expect(t.body[0]).toMatchObject({ kind: 'row', level: 0 });
    expect(t.body[0].cells[0]).toEqual({ value: 'Duku', text: 'Duku' });
    expect(t.body[0].cells[1]).toEqual({ value: 200, text: '200' });
    expect(t.body[1].kind).toBe('total');
    expect(t.body[1].cells[0].text).toBe('Total');
    expect(t.body[1].cells[1].text).toBe('200');
  });

  it('melewatkan kolom hidden dan memakai lebar/format kolom', () => {
    const cols = [
      { id: 'a', header: 'A' },
      { id: 'b', header: 'B', hidden: true },
      { id: 'c', header: 'C', width: 33, format: (v) => `#${v}` },
    ];
    const t = buildExportTable({ columns: cols, rows: [{ a: 1, b: 2, c: 3 }] });
    expect(t.header).toEqual(['A', 'C']);
    expect(t.columns.map((c) => c.id)).toEqual(['a', 'c']);
    expect(t.body[0].cells[1]).toEqual({ value: 3, text: '#3' });
  });

  it('format yang mengembalikan elemen React jatuh ke nilai mentah sebagai teks', () => {
    const cols = [{ id: 'n', header: 'N', format: () => React.createElement('b', null, 'x') }];
    const t = buildExportTable({ columns: cols, rows: [{ n: 7 }] });
    expect(t.body[0].cells[0]).toEqual({ value: 7, text: '7' });
    // Header ReactNode jatuh ke id kolom.
    const t2 = buildExportTable({ columns: [{ id: 'kode', header: React.createElement('i') }], rows: [{ kode: 'x' }] });
    expect(t2.header).toEqual(['kode']);
  });

  it('Date diserialkan ISO dan perataan eksplisit dituruti', () => {
    const cols = [
      { id: 't', header: 'Tgl', type: 'date', align: 'left' },
      { id: 'x', header: 'X', align: 'center' },
    ];
    const t = buildExportTable({ columns: cols, rows: [{ t: new Date(2024, 0, 5), x: 1 }] });
    expect(t.body[0].cells[0].text).toBe('2024-01-05');
    expect(t.columns.map((c) => c.align)).toEqual(['left', 'center']);
  });

  it('snapshot dengan entri grup: label "Header: kunci (n)", subtotal, dan total akhir', () => {
    const gcol = COLUMNS[2];
    const buah = ROWS.slice(0, 3);
    const t = buildExportTable({
      columns: COLUMNS,
      rows: [
        { kind: 'group', column: gcol, key: 'Buah', rows: buah, level: 0 },
        ...buah.map((row) => ({ kind: 'row', row, level: 0 })),
      ],
      groupBy: 'kategori',
      locale: 'id',
    });
    expect(t.locale).toBe('id');
    expect(t.body[0].kind).toBe('group');
    expect(t.body[0].cells[0].text).toBe('Kategori: Buah (3)');
    expect(t.body[0].cells[1].text).toBe('320'); // sum qty
    expect(t.body[0].cells[2].text).toBe(''); // kolom tanpa summary kosong
    expect(t.body.slice(1, 4).map((r) => r.kind)).toEqual(['row', 'row', 'row']);
    expect(t.body.at(-1).kind).toBe('total');
    expect(t.body.at(-1).cells[1].text).toBe('320');
    // totals: false menghilangkan baris total.
    const noTotal = buildExportTable({ columns: COLUMNS, rows: ROWS }, { totals: false });
    expect(noTotal.body.every((r) => r.kind !== 'total')).toBe(true);
    // Tanpa summary sama sekali pun tidak ada baris total.
    const noSummary = buildExportTable({ columns: [{ id: 'a', header: 'A' }], rows: [{ a: 1 }] });
    expect(noSummary.body.every((r) => r.kind !== 'total')).toBe(true);
  });

  it('grup bisa berupa id kolom atau tanpa definisi kolom', () => {
    const t = buildExportTable({
      columns: COLUMNS,
      rows: [{ kind: 'group', column: 'kategori', key: 'Buah', rows: [ROWS[0]], level: 0 },
        { kind: 'row', row: ROWS[0], level: 0 }],
    });
    expect(t.body[0].cells[0].text).toBe('Kategori: Buah (1)');
    const orphan = buildExportTable({
      columns: COLUMNS,
      rows: [{ kind: 'group', column: 'missing', key: 'X', rows: [ROWS[0]], level: 0 }],
    });
    expect(orphan.body[0].cells[0].text).toBe('Group: X (1)');
  });
});

describe('Grid getExportData', () => {
  it('mengembalikan snapshot: kolom tampak + lebar piksel, baris tersaring & terurut', () => {
    const ref = React.createRef();
    const { container } = renderGrid({ ref });
    const snap = ref.current.getExportData();
    expect(snap.groupBy).toBeNull();
    expect(snap.treeColumn).toBeNull();
    expect(snap.locale).toBeDefined();
    expect(snap.columns.map((c) => [c.id, c.width])).toEqual([
      ['nama', 140], ['qty', 80], ['kategori', 110], ['aktif', 60],
    ]);
    expect(snap.rows.map((r) => [r.kind, r.row.id, r.level])).toEqual([
      ['row', 1, 0], ['row', 2, 0], ['row', 3, 0], ['row', 4, 0],
    ]);

    act(() => expect(ref.current.setFilter('kategori', 'Buah')).toBe(true));
    fireEvent.click(container.querySelector('.dui-grid-head .dui-grid-hcell'));
    const sorted = ref.current.getExportData();
    expect(sorted.rows.map((r) => r.row.nama)).toEqual(['Apel', 'Ceri', 'Duku']);
  });

  it('kolom tersembunyi dihapus dan urutan kolom (columnOrder) dituruti', () => {
    const ref = React.createRef();
    renderGrid({ ref, columns: [{ ...COLUMNS[0] }, { ...COLUMNS[1], hidden: true }, COLUMNS[2]], columnOrder: ['kategori', 'nama'] });
    const snap = ref.current.getExportData();
    expect(snap.columns.map((c) => c.id)).toEqual(['kategori', 'nama']);
  });

  it('grup yang dilipat tetap diekspor utuh', async () => {
    const user = userEvent.setup();
    const ref = React.createRef();
    const { container } = renderGrid({ ref, defaultGroupBy: 'kategori' });
    let snap = ref.current.getExportData();
    expect(snap.groupBy).toBe('kategori');
    const first = snap.rows[0];
    expect(first.kind).toBe('group');
    expect(first.column.id).toBe('kategori');
    expect(first.rows.map((r) => r.id)).toEqual([1, 2, 3]);
    expect(snap.rows.filter((r) => r.kind === 'row')).toHaveLength(4);

    // Lipat grup pertama: baris hilang dari tampilan, snapshot tetap utuh.
    await user.click(container.querySelector('.dui-grid-row.is-group'));
    expect(container.querySelectorAll('.dui-grid-body .dui-grid-row:not(.is-group)')).toHaveLength(1);
    snap = ref.current.getExportData();
    expect(snap.rows.filter((r) => r.kind === 'row')).toHaveLength(4);
    expect(snap.rows.filter((r) => r.kind === 'group')).toHaveLength(2);
  });

  it('pohon yang dilipat diekspor utuh dengan level', () => {
    const ref = React.createRef();
    const data = [
      { id: 'a', nama: 'Induk A', qty: 10, items: [
        { id: 'a1', nama: 'Anak 1', qty: 1, items: [{ id: 'a1a', nama: 'Cucu', qty: 2 }] },
        { id: 'a2', nama: 'Anak 2', qty: 3 },
      ] },
      { id: 'b', nama: 'Induk B', qty: 4 },
    ];
    // Tidak ada node `open`: semua terlipat di tampilan, tetapi ekspor lengkap.
    renderGrid({ ref, data, treeColumn: 'nama' });
    const snap = ref.current.getExportData();
    expect(snap.treeColumn).toBe('nama');
    expect(snap.rows.map((r) => [r.row.id, r.level])).toEqual([
      ['a', 0], ['a1', 1], ['a1a', 2], ['a2', 1], ['b', 0],
    ]);
  });

  it('mode server mengekspor hanya baris yang sudah dimuat', async () => {
    const ref = React.createRef();
    const cols = [{ id: 'name', header: 'Name' }, { id: 'category', header: 'Category' }];
    const onRequest = vi.fn(() => ({ rows: [{ id: 1, name: 'Satu', category: 'Z' }], total: 99 }));
    render(<DeskUIProvider locale="en"><Grid ref={ref} columns={cols} onRequest={onRequest} pageSize={2} /></DeskUIProvider>);
    await screen.findByText('Satu');
    const snap = ref.current.getExportData();
    expect(snap.locale).toBe('en');
    expect(snap.rows).toHaveLength(1);
    expect(snap.rows[0].row.name).toBe('Satu');
  });

  it('kolom yang awalnya tersembunyi lalu ditampilkan pengguna ikut diekspor', async () => {
    const ref = React.createRef();
    const { container } = renderWithUI(<Grid ref={ref} columns={[{ id: 'a', header: 'A' }, { id: 'b', header: 'B', hidden: true }]} data={[{ id: 1, a: 'x', b: 'y' }]} />);
    fireEvent.contextMenu(container.querySelector('.dui-grid-hcell'));
    fireEvent.click(await screen.findByText('Kolom'));
    fireEvent.click(await screen.findByText('B', { selector: '.dui-menu-text' }));
    expect(buildExportTable(ref.current.getExportData()).header).toEqual(['A', 'B']);
  });

  it('ringkasan BigInt tidak menjatuhkan Grid; ringkasan elemen React diekspor sebagai teks', () => {
    const columns = [
      { id: 'n', header: 'N', summary: 'max', format: (v) => String(v) },
      { id: 'o', header: 'O', summary: (rows) => <b>{rows.length} baris</b>, render: () => 'x' },
    ];
    const data = [{ id: 1, n: 5n, o: { name: 'Acme' } }, { id: 2, n: 9n, o: null }];
    const { container } = renderGrid({ columns, data });
    expect(container.querySelector('.dui-grid')).toHaveTextContent('9');
    const { body } = buildExportTable({ columns, rows: data });
    expect(body.map((r) => r.cells.map((c) => c.text))).toEqual([['5', ''], ['9', ''], ['9', '2 baris']]);
  });
});
