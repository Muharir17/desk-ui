import { describe, it, expect, vi } from 'vitest';
import { screen, fireEvent, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithUI } from '../setup.js';
import { Splitter, Pane, Panel, Tabs } from '../../src/Layout.jsx';
import { Accordion } from '../../src/Accordion.jsx';
import { Sidebar } from '../../src/Sidebar.jsx';
import { Ribbon } from '../../src/Ribbon.jsx';
import { Desktop, Window } from '../../src/Window.jsx';
import { Dialog } from '../../src/Dialog.jsx';
import React from 'react';

describe('Splitter', () => {
  const make = (props = {}) => renderWithUI(
    <Splitter {...props}>
      <Pane size={200} collapsible><span>Kiri</span></Pane>
      <Pane><span>Kanan</span></Pane>
    </Splitter>,
  );

  it('pane dengan size dipasang flex-basis px, sisanya mengisi', () => {
    const { container } = make();
    const panes = container.querySelectorAll('.dui-pane');
    expect(panes[0].style.flex).toBe('0 0 200px');
    expect(panes[1].style.flex).toBe('1 1 0px');
    expect(container.querySelector('.dui-divider')).toBeInTheDocument();
  });

  it('seret pembatas mengubah ukuran dalam batas min/max', () => {
    const { container } = make();
    const divider = container.querySelector('.dui-divider');
    // Pane kiri offsetWidth ditiru (offsetWidth=120 via setup); target pane 0.
    fireEvent.pointerDown(divider, { clientX: 0, button: 0 });
    fireEvent.pointerMove(window, { clientX: 80 });
    fireEvent.pointerUp(window);
    const pane = container.querySelectorAll('.dui-pane')[0];
    const basis = parseInt(pane.style.flexBasis || pane.style.flex.split(' ')[2], 10);
    expect(basis).toBe(200); // offsetWidth tiruan 120 + dx 80 = 200
  });

  it('klik ganda pembatas menutup pane collapsible', async () => {
    const user = userEvent.setup();
    const { container } = make();
    const divider = container.querySelector('.dui-divider');
    await user.dblClick(divider);
    expect(container.querySelectorAll('.dui-pane')[0].style.display).toBe('none');
    await user.dblClick(divider);
    expect(container.querySelectorAll('.dui-pane')[0].style.display).not.toBe('none');
  });

  it('arah vertikal memakai kelas is-v dan aria-orientation', () => {
    const { container } = make({ direction: 'vertical' });
    expect(container.querySelector('.dui-splitter')).toHaveClass('is-v');
    expect(container.querySelector('.dui-divider')).toHaveAttribute('aria-orientation', 'horizontal');
  });
});

describe('Panel', () => {
  it('judul + isi; collapsible menutup lewat twisty', async () => {
    const user = userEvent.setup();
    const { container } = renderWithUI(<Panel title="Properti" collapsible><span>isi panel</span></Panel>);
    expect(screen.getByText('isi panel')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Buka/tutup panel' }));
    expect(screen.queryByText('isi panel')).toBeNull();
    expect(container.querySelector('.dui-panel')).toHaveClass('is-collapsed');
  });

  it('footer hanya tampil saat terbuka', () => {
    renderWithUI(<Panel title="P" footer={<em>foot</em>}><span>b</span></Panel>);
    expect(screen.getByText('foot')).toBeInTheDocument();
  });
});

describe('Tabs', () => {
  const items = [
    { id: 'a', text: 'Tab A', content: <span data-testid="ca">isi A</span> },
    { id: 'b', text: 'Tab B', closable: true, content: <span data-testid="cb">isi B</span> },
  ];

  it('tab kedua dirender malas: baru muncul setelah dibuka lalu dipertahankan', async () => {
    const user = userEvent.setup();
    renderWithUI(<Tabs items={items} />);
    expect(screen.queryByTestId('cb')).toBeNull(); // lazy: belum dikunjungi
    await user.click(screen.getByText('Tab B'));
    expect(screen.getByTestId('cb')).toBeInTheDocument();
    await user.click(screen.getByText('Tab A'));
    // keepAlive: tetap di DOM meski disembunyikan.
    expect(screen.getByTestId('cb')).toBeInTheDocument();
    expect(screen.getByTestId('cb').parentElement.style.display).toBe('none');
  });

  it('keepAlive=false hanya merender tab aktif', async () => {
    const user = userEvent.setup();
    renderWithUI(<Tabs items={items} keepAlive={false} />);
    await user.click(screen.getByText('Tab B'));
    expect(screen.queryByTestId('ca')).toBeNull();
    expect(screen.getByTestId('cb')).toBeInTheDocument();
  });

  it('aria-selected pada tab aktif dan Enter mengganti tab', () => {
    renderWithUI(<Tabs items={items} />);
    const [a, b] = screen.getAllByRole('tab');
    expect(a).toHaveAttribute('aria-selected', 'true');
    expect(b).toHaveAttribute('aria-selected', 'false');
    fireEvent.keyDown(b, { key: 'Enter' });
    expect(b).toHaveAttribute('aria-selected', 'true');
  });

  it('tombol tutup memanggil onClose(id)', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    renderWithUI(<Tabs items={items} onClose={onClose} />);
    await user.click(screen.getByRole('button', { name: 'Tutup tab' }));
    expect(onClose).toHaveBeenCalledWith('b');
  });
});

describe('Accordion', () => {
  const items = [
    { id: 'x', title: 'Sel X', content: <span>isi X</span> },
    { id: 'y', title: 'Sel Y', content: <span>isi Y</span> },
  ];

  it('satu sel terbuka pada satu waktu (default)', async () => {
    const user = userEvent.setup();
    renderWithUI(<Accordion items={items} />);
    await user.click(screen.getByText('Sel X'));
    expect(screen.getByText('isi X')).toBeInTheDocument();
    await user.click(screen.getByText('Sel Y'));
    expect(screen.getByText('isi Y')).toBeInTheDocument();
    expect(screen.queryByText('isi X')).toBeNull();
  });

  it('multi boleh membuka banyak sel', async () => {
    const user = userEvent.setup();
    renderWithUI(<Accordion items={items} multi />);
    await user.click(screen.getByText('Sel X'));
    await user.click(screen.getByText('Sel Y'));
    expect(screen.getByText('isi X')).toBeInTheDocument();
    expect(screen.getByText('isi Y')).toBeInTheDocument();
  });

  it('aria-expanded mencerminkan sel terbuka', async () => {
    const user = userEvent.setup();
    renderWithUI(<Accordion items={items} />);
    const head = screen.getByText('Sel X').closest('button');
    expect(head).toHaveAttribute('aria-expanded', 'false');
    await user.click(head);
    expect(head).toHaveAttribute('aria-expanded', 'true');
  });
});

describe('Sidebar', () => {
  it('Enter dan Spasi mengaktifkan item; cabang dan item aktif terbaca pembaca layar', () => {
    const onPick = vi.fn();
    renderWithUI(<Sidebar onSelect={onPick} items={[
      { id: 'home', text: 'Beranda' },
      { id: 'stok', text: 'Stok', items: [{ id: 'masuk', text: 'Masuk' }] },
    ]} />);
    const home = screen.getByRole('button', { name: 'Beranda' });
    const branch = screen.getByRole('button', { name: 'Stok' });
    expect(fireEvent.keyDown(home, { key: ' ' })).toBe(false);
    expect(onPick).toHaveBeenCalledTimes(1);
    expect(onPick).toHaveBeenLastCalledWith('home');
    expect(home).toHaveAttribute('aria-current', 'page');
    expect(home).not.toHaveAttribute('aria-expanded');
    expect(branch).toHaveAttribute('aria-expanded', 'false');
    fireEvent.keyDown(branch, { key: 'Enter' });
    expect(branch).toHaveAttribute('aria-expanded', 'true');
    fireEvent.keyDown(branch, { key: ' ', repeat: true });
    expect(branch).toHaveAttribute('aria-expanded', 'true');
  });

  const items = [
    { id: 'dash', text: 'Dasbor', icon: 'home' },
    '-',
    { type: 'title', text: 'Data' },
    { id: 'grp', text: 'Grup', icon: 'folder', items: [{ id: 'sub', text: 'Submenu' }] },
  ];

  it('klik item memilih id dan memanggil onSelect', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    renderWithUI(<Sidebar items={items} onSelect={onSelect} />);
    await user.click(screen.getByText('Dasbor'));
    expect(onSelect).toHaveBeenCalledWith('dash');
  });

  it('item beranak membuka/menutup submenu', async () => {
    const user = userEvent.setup();
    renderWithUI(<Sidebar items={items} />);
    expect(screen.queryByText('Submenu')).toBeNull();
    await user.click(screen.getByText('Grup'));
    expect(screen.getByText('Submenu')).toBeInTheDocument();
  });

  it('tombol ciutkan menyempitkan sidebar dan memanggil onCollapse', async () => {
    const user = userEvent.setup();
    const onCollapse = vi.fn();
    const { container } = renderWithUI(<Sidebar items={items} onCollapse={onCollapse} />);
    await user.click(screen.getByRole('button', { name: 'Ciutkan sidebar' }));
    expect(onCollapse).toHaveBeenCalledWith(true);
    expect(container.querySelector('.dui-sidebar')).toHaveClass('is-collapsed');
    expect(screen.queryByText('Dasbor')).toBeNull(); // teks disembunyikan saat ciut
  });
});

describe('Ribbon', () => {
  const tabs = [
    { id: 'home', text: 'Beranda', groups: [
      { text: 'Clipboard', items: [
        { id: 'paste', text: 'Tempel', icon: 'paste', size: 'large' },
        '-',
        { id: 'cut', text: 'Potong', icon: 'cut', size: 'small' },
        { id: 'copy', text: 'Salin', icon: 'copy', size: 'small' },
      ] },
    ] },
    { id: 'ins', text: 'Sisipkan', groups: [{ text: 'Tabel', items: [{ id: 'tbl', text: 'Tabel', icon: 'grid' }] }] },
  ];

  it('ganti tab menampilkan grupnya', async () => {
    const user = userEvent.setup();
    const { container } = renderWithUI(<Ribbon tabs={tabs} />);
    expect(screen.getByText('Tempel')).toBeInTheDocument();
    await user.click(screen.getByText('Sisipkan'));
    const ribbonBody = container.querySelector('.dui-ribbon-body');
    expect(within(ribbonBody).getByRole('button', { name: 'Tabel' })).toBeInTheDocument();
    expect(screen.queryByText('Tempel')).toBeNull();
  });

  it('klik tombol ribbon memanggil onClick(id)', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    renderWithUI(<Ribbon tabs={tabs} onClick={onClick} />);
    await user.click(screen.getByText('Tempel'));
    expect(onClick).toHaveBeenCalledWith('paste', expect.objectContaining({ id: 'paste' }));
  });

  it('item ber-items membuka menu bawah', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const t = [{ id: 'x', text: 'X', groups: [{ text: 'G', items: [
      { id: 'opt', text: 'Opsi', icon: 'settings', items: [{ id: 'a', text: 'Opsi A' }] },
    ] }] }];
    renderWithUI(<Ribbon tabs={t} onClick={onClick} />);
    await user.click(screen.getByText('Opsi'));
    await user.click(await screen.findByText('Opsi A'));
    expect(onClick).toHaveBeenCalledWith('a', expect.objectContaining({ id: 'a' }));
  });

  it('pin menciutkan ribbon (mode mini)', async () => {
    const user = userEvent.setup();
    const { container } = renderWithUI(<Ribbon tabs={tabs} />);
    await user.click(container.querySelector('.dui-ribbon-pin'));
    expect(container.querySelector('.dui-ribbon')).toHaveClass('is-mini');
    expect(screen.queryByText('Tempel')).toBeNull();
  });
});

describe('Desktop & Window', () => {
  it('jendela tampil dengan judul dan tombol maksimalkan', async () => {
    const user = userEvent.setup();
    renderWithUI(
      <Desktop><Window title="Editor" /></Desktop>,
    );
    const win = screen.getByRole('dialog', { name: 'Editor' });
    expect(win).toBeInTheDocument();
    await user.click(within(win).getByRole('button', { name: 'Maksimalkan' }));
    expect(win).toHaveClass('is-max');
    await user.click(within(win).getByRole('button', { name: 'Pulihkan' }));
    expect(win).not.toHaveClass('is-max');
  });

  it('minimalkan memindahkan jendela ke taskbar lalu memulihkan', async () => {
    const user = userEvent.setup();
    const { container } = renderWithUI(
      <Desktop><Window title="Laporan" /></Desktop>,
    );
    const win = screen.getByRole('dialog', { name: 'Laporan' });
    await user.click(within(win).getByRole('button', { name: 'Minimalkan' }));
    const task = container.querySelector('.dui-taskbar .dui-task');
    expect(task).toHaveTextContent('Laporan');
    expect(win.style.display).toBe('none');
    await user.click(task);
    expect(win.style.display).not.toBe('none');
    expect(container.querySelector('.dui-taskbar')).toBeNull();
  });

  it('onClose dari tombol tutup judul', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    renderWithUI(<Desktop><Window title="W" onClose={onClose} /></Desktop>);
    await user.click(screen.getByRole('button', { name: 'Tutup' }));
    expect(onClose).toHaveBeenCalled();
  });
});

describe('Dialog', () => {
  it('merender dialog modal dan Escape memanggil onClose', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    renderWithUI(<Dialog title="Tentang" onClose={onClose}><span>isi dialog</span></Dialog>);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('isi dialog')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalled();
  });

  it('open=false tidak merender apa pun', () => {
    renderWithUI(<Dialog open={false} title="X"><span>y</span></Dialog>);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('footer dirender saat diberikan', () => {
    renderWithUI(<Dialog title="D" footer={<button>OK</button>}><span>b</span></Dialog>);
    expect(screen.getByRole('button', { name: 'OK' })).toBeInTheDocument();
  });
});
