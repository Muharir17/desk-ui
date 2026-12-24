import { describe, it, expect, vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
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

const FOLDER = { id: 'remote', text: 'Folder', hasChildren: true };
const CHILD = { id: 'child', text: 'Loaded child' };
const treeItem = (text) => screen.getByText(text).closest('[role="treeitem"]');
const twisty = (text) => treeItem(text).querySelector('.dui-tree-twisty');

describe('Tree: loading branches', () => {
  it('loads on expansion, preserves keyboard navigation, and reuses the cached children', async () => {
    const loadChildren = vi.fn(() => [CHILD]);
    renderWithUI(<Tree data={[FOLDER]} defaultSelected={FOLDER.id} loadChildren={loadChildren} />);
    const tree = screen.getByRole('tree');
    expect(loadChildren).not.toHaveBeenCalled();
    expect(treeItem('Folder')).toHaveAttribute('aria-expanded', 'false');

    fireEvent.keyDown(tree, { key: 'ArrowRight' });
    expect(screen.getByRole('status')).toHaveTextContent('Memuat');
    expect(await screen.findByText('Loaded child')).toBeVisible();
    expect(loadChildren).toHaveBeenCalledExactlyOnceWith(FOLDER, expect.any(AbortSignal));
    expect(treeItem('Loaded child')).toHaveAttribute('aria-level', '2');
    fireEvent.keyDown(tree, { key: 'ArrowRight' });
    expect(treeItem('Loaded child')).toHaveAttribute('aria-selected', 'true');

    fireEvent.click(twisty('Folder'));
    expect(screen.queryByText('Loaded child')).toBeNull();
    fireEvent.click(twisty('Folder'));
    expect(screen.getByText('Loaded child')).toBeVisible();
    expect(loadChildren).toHaveBeenCalledTimes(1);
  });

  it('loads an initially open branch once in StrictMode and inherits its check selection', async () => {
    const loadChildren = vi.fn(() => [CHILD]);
    const onCheck = vi.fn();
    renderWithUI(
      <React.StrictMode>
        <Tree data={[{ ...FOLDER, open: true }]} loadChildren={loadChildren}
          checkboxes defaultChecked={[FOLDER.id]} onCheck={onCheck} />
      </React.StrictMode>,
    );
    await screen.findByText('Loaded child');
    expect(loadChildren).toHaveBeenCalledTimes(1);
    expect(treeItem('Loaded child')).toHaveAttribute('aria-checked', 'true');
    expect(onCheck).toHaveBeenCalledExactlyOnceWith([FOLDER.id, CHILD.id]);

    fireEvent.click(treeItem('Loaded child').querySelector('.dui-check-box'));
    expect(treeItem('Folder')).toHaveAttribute('aria-checked', 'false');
    expect(onCheck).toHaveBeenLastCalledWith([FOLDER.id]);
  });

  it('retries a failed branch and removes the expander after an empty result', async () => {
    const loadChildren = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce([]);
    renderWithUI(<Tree data={[FOLDER]} loadChildren={loadChildren} />);
    fireEvent.click(twisty('Folder'));
    expect(await screen.findByRole('alert')).toHaveTextContent('Gagal memuat anak.');
    fireEvent.click(screen.getByRole('button', { name: 'Coba lagi' }));
    await waitFor(() => expect(treeItem('Folder')).not.toHaveAttribute('aria-expanded'));
    expect(loadChildren).toHaveBeenCalledTimes(2);
    expect(screen.queryByRole('alert')).toBeNull();
    fireEvent.click(twisty('Folder'));
    expect(loadChildren).toHaveBeenCalledTimes(2);
  });

  it('aborts obsolete requests when switching sources and ignores replies that still arrive', async () => {
    let resolveOld;
    const previous = new Promise((resolve) => { resolveOld = resolve; });
    const loadChildren = vi.fn().mockReturnValueOnce(previous).mockResolvedValueOnce([CHILD]);
    const data = [{ ...FOLDER, open: true }];
    const { rerender } = render(<Tree data={data} loadChildren={loadChildren} loadKey="old" />);
    await waitFor(() => expect(loadChildren).toHaveBeenCalledTimes(1));
    const oldSignal = loadChildren.mock.calls[0][1];

    rerender(<Tree data={data} loadChildren={loadChildren} loadKey="new" />);
    expect(oldSignal.aborted).toBe(true);
    expect(await screen.findByText('Loaded child')).toBeVisible();
    await act(async () => resolveOld([{ id: 'stale', text: 'Stale child' }]));
    expect(screen.queryByText('Stale child')).toBeNull();
    expect(loadChildren).toHaveBeenCalledTimes(2);
  });

  it('rejects duplicate IDs in loaded branches and preserves authoritative inline children', async () => {
    const invalid = { id: FOLDER.id, text: 'Duplicate' };
    const loadChildren = vi.fn(() => [invalid]);
    const open = { ...FOLDER, open: true };
    const { rerender } = render(<Tree data={[open]} loadChildren={loadChildren} />);
    expect(await screen.findByRole('alert')).toBeVisible();
    expect(screen.queryByText('Duplicate')).toBeNull();

    rerender(<Tree data={[{ ...open, items: [CHILD] }]} loadChildren={loadChildren} />);
    expect(screen.getByText('Loaded child')).toBeVisible();
    expect(screen.queryByRole('alert')).toBeNull();
    expect(loadChildren).toHaveBeenCalledTimes(1);
  });
});

function dragEvent(element, type, clientY, dataTransfer) {
  const event = new MouseEvent(type, { bubbles: true, cancelable: true, clientY });
  Object.defineProperty(event, 'dataTransfer', { value: dataTransfer });
  return fireEvent(element, event);
}

function dragBetween(source, target, offset) {
  const transfer = { setData: vi.fn() };
  dragEvent(treeItem(source), 'dragstart', 0, transfer);
  const accepted = !dragEvent(treeItem(target), 'dragover', offset, transfer);
  dragEvent(treeItem(target), 'drop', offset, transfer);
  return accepted;
}

describe('Tree: moving nodes', () => {
  it('moves before, after, and inside using new controlled data and preserves the source input', () => {
    const initial = [
      { id: 'a', text: 'Alpha' },
      { id: 'b', text: 'Beta' },
      { id: 'c', text: 'Gamma' },
    ];
    const onMove = vi.fn();
    function Demo() {
      const [data, setData] = React.useState(initial);
      return <Tree data={data} onMove={(next, move) => { onMove(next, move); setData(next); }} />;
    }
    const { container } = render(<Demo />);

    expect(dragBetween('Gamma', 'Alpha', 2)).toBe(true);
    expect(texts(container)).toEqual(['Gamma', 'Alpha', 'Beta']);
    expect(onMove.mock.lastCall[1]).toEqual({ sourceId: 'c', targetId: 'a', position: 'before', parentId: null, index: 0 });

    expect(dragBetween('Gamma', 'Beta', 27)).toBe(true);
    expect(texts(container)).toEqual(['Alpha', 'Beta', 'Gamma']);
    expect(onMove.mock.lastCall[1]).toMatchObject({ position: 'after', index: 2 });

    expect(dragBetween('Alpha', 'Beta', 14)).toBe(true);
    expect(texts(container)).toEqual(['Beta', 'Alpha', 'Gamma']);
    expect(treeItem('Alpha')).toHaveAttribute('aria-level', '2');
    expect(onMove.mock.lastCall[1]).toMatchObject({ position: 'inside', parentId: 'b', index: 0 });
    expect(initial).toEqual([{ id: 'a', text: 'Alpha' }, { id: 'b', text: 'Beta' }, { id: 'c', text: 'Gamma' }]);
  });

  it('ignores self-drops and descendant drops and announces only valid targets visually', () => {
    const onMove = vi.fn();
    render(<Tree data={[{ ...FOLDER, open: true, items: [CHILD] }, { id: 'other', text: 'Other' }]} onMove={onMove} />);
    expect(dragBetween('Folder', 'Loaded child', 14)).toBe(false);
    expect(dragBetween('Folder', 'Loaded child', 2)).toBe(false);
    expect(dragBetween('Folder', 'Folder', 14)).toBe(false);
    expect(onMove).not.toHaveBeenCalled();

    const transfer = { setData: vi.fn() };
    dragEvent(treeItem('Other'), 'dragstart', 0, transfer);
    dragEvent(treeItem('Folder'), 'dragover', 14, transfer);
    expect(treeItem('Folder')).toHaveClass('is-drop-inside');
    dragEvent(treeItem('Other'), 'dragend', 0, transfer);
    expect(treeItem('Folder')).not.toHaveClass('is-drop-inside');
  });

  it('allows dropping inside a remote branch once loaded and preserves existing loaded children', async () => {
    const onMove = vi.fn();
    const loadChildren = vi.fn(() => [CHILD]);
    render(<Tree data={[FOLDER, { id: 'other', text: 'Other' }]} loadChildren={loadChildren} onMove={onMove} />);
    expect(dragBetween('Other', 'Folder', 14)).toBe(false);
    expect(onMove).not.toHaveBeenCalled();
    fireEvent.click(twisty('Folder'));
    await within(screen.getByRole('tree')).findByText('Loaded child');
    expect(dragBetween('Other', 'Folder', 14)).toBe(true);
    expect(onMove).toHaveBeenCalledExactlyOnceWith(
      [{ ...FOLDER, items: [CHILD, { id: 'other', text: 'Other' }] }],
      { sourceId: 'other', targetId: 'remote', parentId: 'remote', index: 1, position: 'inside' },
    );
  });
});
