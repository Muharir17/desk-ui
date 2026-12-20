import { describe, it, expect, vi } from 'vitest';
import { screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithUI } from '../setup.js';
import { List } from '../../src/List.jsx';
import { DataView } from '../../src/DataView.jsx';
import React from 'react';

const ITEMS = [
  { id: 1, text: 'Satu' },
  { id: 2, text: 'Dua' },
  { id: 3, text: 'Tiga' },
];

describe('List', () => {
  it('merender semua item dan teksnya', () => {
    renderWithUI(<List data={ITEMS} />);
    expect(screen.getAllByRole('option')).toHaveLength(3);
    expect(screen.getByText('Dua')).toBeInTheDocument();
  });

  it('template kustom dipakai untuk isi item', () => {
    renderWithUI(<List data={ITEMS} template={(it) => <b>#{it.id}</b>} />);
    expect(screen.getByText('#2')).toBeInTheDocument();
  });

  it('klik memilih satu item dan memanggil onSelectionChange', async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();
    renderWithUI(<List data={ITEMS} onSelectionChange={onSelectionChange} />);
    await user.click(screen.getByText('Dua'));
    expect(onSelectionChange).toHaveBeenCalledWith([2]);
    expect(screen.getByText('Dua').closest('[role="option"]')).toHaveAttribute('aria-selected', 'true');
  });

  it('multiselect: Ctrl+klik menambah pilihan', () => {
    const onSelectionChange = vi.fn();
    renderWithUI(<List data={ITEMS} multiselect onSelectionChange={onSelectionChange} />);
    fireEvent.click(screen.getByText('Satu'));
    fireEvent.click(screen.getByText('Tiga'), { ctrlKey: true });
    expect(onSelectionChange).toHaveBeenLastCalledWith([1, 3]);
  });

  it('panah atas/bawah menggerakkan seleksi; Enter memicu onItemDoubleClick', () => {
    const onItemDoubleClick = vi.fn();
    const onSelectionChange = vi.fn();
    const { container } = renderWithUI(
      <List data={ITEMS} defaultSelected={[1]} onSelectionChange={onSelectionChange} onItemDoubleClick={onItemDoubleClick} />,
    );
    const list = container.querySelector('.dui-list');
    fireEvent.keyDown(list, { key: 'ArrowDown' });
    expect(onSelectionChange).toHaveBeenLastCalledWith([2]);
    fireEvent.keyDown(list, { key: 'ArrowUp' });
    expect(onSelectionChange).toHaveBeenLastCalledWith([1]);
    fireEvent.keyDown(list, { key: 'Enter' });
    expect(onItemDoubleClick).toHaveBeenCalledWith(ITEMS[0]);
  });

  it('seret-urutkan memanggil onReorder dengan urutan baru', () => {
    const onReorder = vi.fn();
    renderWithUI(<List data={ITEMS} onReorder={onReorder} />);
    const opts = screen.getAllByRole('option');
    const dt = { effectAllowed: '', setData: vi.fn() };
    fireEvent.dragStart(opts[0], { dataTransfer: dt });
    fireEvent.dragOver(opts[2], { dataTransfer: dt });
    fireEvent.drop(opts[2], { dataTransfer: dt });
    expect(onReorder).toHaveBeenCalledTimes(1);
    expect(onReorder.mock.calls[0][0].map((x) => x.id)).toEqual([2, 3, 1]);
  });

  it('virtual: hanya sebagian item dirender untuk data besar', () => {
    const many = Array.from({ length: 1000 }, (_, i) => ({ id: i, text: `I${i}` }));
    const { container } = renderWithUI(<List data={many} itemHeight={24} virtualThreshold={10} />);
    const rendered = container.querySelectorAll('[role="option"]');
    expect(rendered.length).toBeLessThan(100);
    // Spacer atas/bawah menahan tinggi total.
    const box = container.querySelector('.dui-list');
    expect(box.children.length).toBe(rendered.length + 2);
  });

  it('virtual: scroll menggeser jendela render', () => {
    const many = Array.from({ length: 1000 }, (_, i) => ({ id: i, text: `I${i}` }));
    const { container } = renderWithUI(<List data={many} itemHeight={24} virtualThreshold={10} />);
    const box = container.querySelector('.dui-list');
    box.scrollTop = 24 * 500;
    fireEvent.scroll(box);
    expect(screen.getByText('I500')).toBeInTheDocument();
    expect(screen.queryByText('I0')).toBeNull();
  });

  it('emptyText saat data kosong', () => {
    const { container } = renderWithUI(<List data={[]} />);
    expect(container.querySelector('.dui-list-empty')).toHaveTextContent('Daftar kosong');
  });

  it('loading menampilkan skeleton', () => {
    const { container } = renderWithUI(<List data={ITEMS} loading />);
    expect(container.querySelector('[role="status"]')).toBeInTheDocument();
    expect(screen.queryAllByRole('option')).toHaveLength(0);
  });
});

describe('DataView', () => {
  it('merender kartu dan memilih item saat diklik', async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();
    renderWithUI(<DataView data={ITEMS} onSelectionChange={onSelectionChange} />);
    await user.click(screen.getByText('Tiga'));
    expect(onSelectionChange).toHaveBeenCalledWith([3]);
    expect(screen.getByText('Tiga').closest('[role="option"]')).toHaveAttribute('aria-selected', 'true');
  });

  it('Enter pada kartu memilih dan memicu onItemDoubleClick', () => {
    const onItemDoubleClick = vi.fn();
    renderWithUI(<DataView data={ITEMS} onItemDoubleClick={onItemDoubleClick} />);
    fireEvent.keyDown(screen.getByText('Satu'), { key: 'Enter' });
    expect(onItemDoubleClick).toHaveBeenCalledWith(ITEMS[0]);
  });

  it('emptyText dan loading skeleton', () => {
    const { container, unmount } = renderWithUI(<DataView data={[]} />);
    expect(container.querySelector('.dui-list-empty')).toHaveTextContent('Tidak ada data');
    unmount();
    const c2 = renderWithUI(<DataView data={ITEMS} loading />);
    expect(c2.container.querySelector('[role="status"]')).toBeInTheDocument();
  });
});
