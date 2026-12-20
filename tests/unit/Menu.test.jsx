import { describe, it, expect, vi } from 'vitest';
import { screen, fireEvent, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithUI } from '../setup.js';
import { MenuBar, MenuList } from '../../src/Menu.jsx';
import React from 'react';

const MENU = [
  { id: 'file', text: 'Berkas', items: [
    { id: 'new', text: 'Baru', hotkey: 'Ctrl+N' },
    { id: 'imp', text: 'Impor', items: [{ id: 'csv', text: 'Dari CSV' }, { id: 'xls', text: 'Dari Excel' }] },
    '-',
    { id: 'quit', text: 'Keluar', disabled: true },
  ] },
  { id: 'edit', text: 'Sunting', items: [{ id: 'undo', text: 'Urungkan' }] },
];

const renderBar = (onSelect) => renderWithUI(<MenuBar items={MENU} onSelect={onSelect} />);

describe('MenuBar', () => {
  it('klik item membuka menu, klik lagi menutup', async () => {
    const user = userEvent.setup();
    renderBar();
    const berkas = screen.getByText('Berkas');
    await user.click(berkas);
    expect(await screen.findByRole('menu')).toBeInTheDocument();
    await user.click(berkas);
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('hover berpindah ke menu lain saat satu terbuka', async () => {
    const user = userEvent.setup();
    renderBar();
    await user.click(screen.getByText('Berkas'));
    await screen.findByRole('menu');
    fireEvent.mouseEnter(screen.getByText('Sunting'));
    const menu = await screen.findByRole('menu');
    expect(within(menu).getByText('Urungkan')).toBeInTheDocument();
    expect(within(menu).queryByText('Baru')).toBeNull();
  });

  it('item disabled tidak memicu onSelect dan menu tetap terbuka', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    renderBar(onSelect);
    await user.click(screen.getByText('Berkas'));
    const keluar = within(await screen.findByRole('menu')).getByText('Keluar');
    expect(keluar.closest('[role="menuitem"]')).toHaveAttribute('aria-disabled', 'true');
    await user.click(keluar);
    expect(onSelect).not.toHaveBeenCalled();
    expect(screen.getByRole('menu')).toBeInTheDocument();
  });

  it('memilih item memanggil onSelect(id) dan menutup menu', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    renderBar(onSelect);
    await user.click(screen.getByText('Berkas'));
    await user.click(within(await screen.findByRole('menu')).getByText('Baru'));
    expect(onSelect).toHaveBeenCalledWith('new', expect.objectContaining({ id: 'new' }));
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('Escape menutup menu yang terbuka', async () => {
    const user = userEvent.setup();
    renderBar();
    await user.click(screen.getByText('Berkas'));
    await screen.findByRole('menu');
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('klik di luar menutup menu', async () => {
    const user = userEvent.setup();
    renderBar();
    await user.click(screen.getByText('Berkas'));
    await screen.findByRole('menu');
    fireEvent.pointerDown(document.body);
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('item bersusun terbuka lewat klik dan dapat dipilih', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    renderBar(onSelect);
    await user.click(screen.getByText('Berkas'));
    await user.click(within(await screen.findByRole('menu')).getByText('Impor'));
    await user.click(await screen.findByText('Dari CSV'));
    expect(onSelect).toHaveBeenCalledWith('csv', expect.objectContaining({ id: 'csv' }));
  });

  it('menampilkan hotkey dan pemisah', async () => {
    const user = userEvent.setup();
    const { container } = renderBar();
    await user.click(screen.getByText('Berkas'));
    expect(within(await screen.findByRole('menu')).getByText('Ctrl+N')).toBeInTheDocument();
    expect(container.querySelector('.dui-menu-sep')).toBeInTheDocument();
  });
});

describe('MenuList', () => {
  it('separator "-" dan {type:separator} dirender sebagai garis', () => {
    const { container } = renderWithUI(
      <MenuList items={[{ id: 'a', text: 'A' }, '-', { type: 'separator' }, { id: 'b', text: 'B' }]} x={0} y={0} />,
    );
    expect(container.querySelectorAll('.dui-menu-sep')).toHaveLength(2);
  });

  it('item.onClick(item) dipanggil bersama onSelect', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const onSelect = vi.fn();
    renderWithUI(<MenuList items={[{ id: 'x', text: 'X', onClick }]} x={0} y={0} onSelect={onSelect} />);
    await user.click(screen.getByText('X'));
    expect(onClick).toHaveBeenCalledWith(expect.objectContaining({ id: 'x' }));
    expect(onSelect).toHaveBeenCalledWith('x', expect.objectContaining({ id: 'x' }));
  });

  it('item checked menampilkan tanda centang', () => {
    renderWithUI(<MenuList items={[{ id: 'c', text: 'Cek', checked: true }]} x={0} y={0} />);
    expect(screen.getByText('Cek').closest('.dui-menu-item').querySelector('svg.dui-icon-check')).toBeInTheDocument();
  });
});
