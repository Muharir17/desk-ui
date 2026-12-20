import { describe, it, expect, vi } from 'vitest';
import { screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithUI } from '../setup.js';
import { Tree } from '../../src/Tree.jsx';
import React from 'react';

const DATA = [
  { id: 'docs', text: 'Dokumen', items: [
    { id: 'lap', text: 'Laporan' },
    { id: 'memo', text: 'Memo', items: [{ id: 'memo1', text: 'Memo 2026' }] },
  ] },
  { id: 'img', text: 'Gambar' },
];

const texts = (container) => [...container.querySelectorAll('.dui-tree-row')].map((r) => r.querySelector('.dui-tree-text').textContent);

describe('Tree', () => {
  it('merender node tingkat atas; anak tersembunyi sebelum dibuka', () => {
    const { container } = renderWithUI(<Tree data={DATA} />);
    expect(texts(container)).toEqual(['Dokumen', 'Gambar']);
  });

  it('klik twisty membuka dan menutup anak', async () => {
    const user = userEvent.setup();
    const { container } = renderWithUI(<Tree data={DATA} />);
    await user.click(container.querySelector('.dui-tree-twisty'));
    expect(texts(container)).toEqual(['Dokumen', 'Laporan', 'Memo', 'Gambar']);
    await user.click(container.querySelector('.dui-tree-twisty'));
    expect(texts(container)).toEqual(['Dokumen', 'Gambar']);
  });

  it('open=true pada node mulai terbuka', () => {
    const data = [{ id: 'a', text: 'A', open: true, items: [{ id: 'a1', text: 'A1' }] }];
    const { container } = renderWithUI(<Tree data={data} />);
    expect(texts(container)).toEqual(['A', 'A1']);
  });

  it('klik baris memilih node dan memanggil onSelect', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    renderWithUI(<Tree data={DATA} onSelect={onSelect} />);
    await user.click(screen.getByText('Gambar'));
    expect(onSelect).toHaveBeenCalledWith('img');
    expect(screen.getByText('Gambar').closest('.dui-tree-row')).toHaveClass('is-selected');
  });

  it('aria-expanded mencerminkan keadaan buka/tutup', async () => {
    const user = userEvent.setup();
    renderWithUI(<Tree data={DATA} />);
    const row = screen.getByText('Dokumen').closest('[role="treeitem"]');
    expect(row).toHaveAttribute('aria-expanded', 'false');
    await user.click(row.querySelector('.dui-tree-twisty'));
    expect(row).toHaveAttribute('aria-expanded', 'true');
  });

  it('panah kanan membuka node, panah kiri menutup, panah atas/bawah memindah seleksi', async () => {
    const { container } = renderWithUI(<Tree data={DATA} defaultSelected="docs" />);
    const tree = container.querySelector('.dui-tree');
    fireEvent.keyDown(tree, { key: 'ArrowRight' });
    expect(texts(container)).toContain('Laporan');
    fireEvent.keyDown(tree, { key: 'ArrowDown' });
    // Seleksi turun ke Laporan.
    expect(screen.getByText('Laporan').closest('.dui-tree-row')).toHaveClass('is-selected');
    fireEvent.keyDown(tree, { key: 'ArrowUp' });
    expect(screen.getByText('Dokumen').closest('.dui-tree-row')).toHaveClass('is-selected');
    fireEvent.keyDown(tree, { key: 'ArrowLeft' });
    expect(texts(container)).toEqual(['Dokumen', 'Gambar']);
  });

  it('Enter memicu onDoubleClick pada node terseleksi', () => {
    const onDoubleClick = vi.fn();
    const { container } = renderWithUI(<Tree data={DATA} defaultSelected="img" onDoubleClick={onDoubleClick} />);
    fireEvent.keyDown(container.querySelector('.dui-tree'), { key: 'Enter' });
    expect(onDoubleClick).toHaveBeenCalledWith(DATA[1]);
  });

  it('klik ganda pada node induk membuka anaknya', async () => {
    const user = userEvent.setup();
    const { container } = renderWithUI(<Tree data={DATA} />);
    await user.dblClick(screen.getByText('Dokumen'));
    expect(texts(container)).toContain('Laporan');
  });
});

describe('Tree: kotak centang tiga status', () => {
  const CHK = [
    { id: 'p', text: 'Induk', open: true, items: [{ id: 'c1', text: 'Anak1' }, { id: 'c2', text: 'Anak2' }] },
  ];

  it('mencentang induk mencentang semua turunan', async () => {
    const user = userEvent.setup();
    const onCheck = vi.fn();
    const { container } = renderWithUI(<Tree data={CHK} checkboxes onCheck={onCheck} />);
    const boxes = container.querySelectorAll('.dui-check-box');
    await user.click(boxes[0]);
    expect(onCheck).toHaveBeenCalledWith(['p', 'c1', 'c2']);
  });

  it('status sebagian (is-some) muncul saat hanya satu anak tercentang', () => {
    const { container } = renderWithUI(<Tree data={CHK} checkboxes defaultChecked={['c1']} />);
    const boxes = container.querySelectorAll('.dui-check-box');
    expect(boxes[0]).toHaveClass('is-some');
    expect(boxes[1]).toHaveClass('is-on');
    expect(boxes[2]).not.toHaveClass('is-on');
  });

  it('melepas centang induk mengosongkan semua turunan', async () => {
    const user = userEvent.setup();
    const onCheck = vi.fn();
    const { container } = renderWithUI(<Tree data={CHK} checkboxes defaultChecked={['p', 'c1', 'c2']} onCheck={onCheck} />);
    await user.click(container.querySelectorAll('.dui-check-box')[0]);
    expect(onCheck).toHaveBeenCalledWith([]);
  });

  it('Spasi pada node terseleksi membalik centangnya', () => {
    const onCheck = vi.fn();
    const { container } = renderWithUI(<Tree data={CHK} checkboxes defaultSelected="c1" onCheck={onCheck} />);
    fireEvent.keyDown(container.querySelector('.dui-tree'), { key: ' ' });
    expect(onCheck).toHaveBeenCalledWith(['c1']);
  });
});
