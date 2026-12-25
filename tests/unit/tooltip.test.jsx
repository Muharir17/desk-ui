import React, { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { renderWithUI } from '../setup.js';
import { DeskUIProvider } from '../../src/Provider.jsx';
import { Button, ToolButton, ToolMenuButton } from '../../src/Button.jsx';
import { Tooltip } from '../../src/Tooltip.jsx';
import { Dialog } from '../../src/Dialog.jsx';
import { TitleBar } from '../../src/TitleBar.jsx';
import { Sidebar } from '../../src/Sidebar.jsx';
import { Grid } from '../../src/Grid.jsx';
import { ToggleGroup } from '../../src/ToggleGroup.jsx';
import { Avatar } from '../../src/Avatar.jsx';
import { ColorPicker } from '../../src/ColorPicker.jsx';
import { placeTooltip, resetTooltipLayer } from '../../src/tooltipLayer.js';

afterEach(() => {
  resetTooltipLayer(document);
  vi.useRealTimers();
});

async function settleLayer() {
  await act(async () => {
    await import('../../src/tooltipLayer.js');
    await Promise.resolve();
  });
}

function advance(ms) {
  act(() => vi.advanceTimersByTime(ms));
}

async function hover(element) {
  fireEvent.pointerOver(element);
  await settleLayer();
}

async function openShared(element, text) {
  await hover(element);
  advance(400);
  return screen.getByRole('tooltip', text ? { name: text } : undefined);
}

function mockRect(element, rect) {
  element.__mockRect = {
    x: rect.left, y: rect.top, width: rect.width, height: rect.height,
    right: rect.left + rect.width, bottom: rect.top + rect.height,
    ...rect, toJSON: () => ({}),
  };
}

describe('lapisan tooltip bersama', () => {
  it('memuat tooltip setelah +/-400 ms dan membersihkan timer saat pointer pergi', async () => {
    vi.useFakeTimers();
    renderWithUI(<button type="button" data-dui-tip="Keterangan"> </button>);
    const button = screen.getByRole('button');
    await hover(button);
    expect(screen.queryByRole('tooltip')).toBeNull();
    advance(399);
    expect(screen.queryByRole('tooltip')).toBeNull();
    advance(1);
    expect(screen.getByRole('tooltip')).toHaveTextContent('Keterangan');

    resetTooltipLayer(document);
    vi.clearAllTimers();
    renderWithUI(<button type="button" data-dui-tip="Kedua"> </button>);
    const second = screen.getAllByRole('button').at(-1);
    fireEvent.pointerOver(second);
    await settleLayer();
    fireEvent.pointerOut(second);
    advance(500);
    expect(screen.queryByText('Kedua')).toBeNull();
  });

  it('berpindah ke kontrol tetangga hampir seketika', async () => {
    vi.useFakeTimers();
    renderWithUI(<>
      <button type="button" data-dui-tip="Satu"> </button>
      <button type="button" data-dui-tip="Dua"> </button>
    </>);
    const [first, second] = screen.getAllByRole('button');
    await openShared(first);
    fireEvent.pointerOut(first, { relatedTarget: second });
    fireEvent.pointerOver(second);
    await settleLayer();
    advance(59);
    expect(screen.queryByText('Dua')).toBeNull();
    advance(1);
    expect(screen.getByRole('tooltip')).toHaveTextContent('Dua');
    expect(document.querySelectorAll('.dui-tooltip')).toHaveLength(1);
  });

  it('mode overflow hanya tampil saat teks terpotong', async () => {
    vi.useFakeTimers();
    renderWithUI(<div tabIndex={0} data-dui-tip-overflow="Nama lengkap" style={{ overflow: 'hidden' }}>Nama lengkap</div>);
    const cell = screen.getByText('Nama lengkap');
    Object.defineProperty(cell, 'clientWidth', { configurable: true, value: 60 });
    Object.defineProperty(cell, 'scrollWidth', { configurable: true, value: 60 });
    await hover(cell);
    advance(400);
    expect(screen.queryByRole('tooltip')).toBeNull();

    Object.defineProperty(cell, 'scrollWidth', { configurable: true, value: 140 });
    fireEvent.pointerOut(cell);
    fireEvent.pointerOver(cell);
    await settleLayer();
    advance(400);
    expect(screen.getByRole('tooltip')).toHaveTextContent('Nama lengkap');
  });

  it('mode overflow dapat membaca textContent saat atribut kosong', async () => {
    vi.useFakeTimers();
    renderWithUI(<div data-dui-tip-overflow="" style={{ overflow: 'hidden' }}>Isi sel panjang</div>);
    const cell = screen.getByText('Isi sel panjang');
    Object.defineProperty(cell, 'clientWidth', { configurable: true, value: 50 });
    Object.defineProperty(cell, 'scrollWidth', { configurable: true, value: 130 });
    await hover(cell);
    advance(400);
    expect(screen.getByRole('tooltip')).toHaveTextContent('Isi sel panjang');
  });

  it('bekerja di dalam dialog portal', async () => {
    vi.useFakeTimers();
    renderWithUI(<Dialog title="Pengaturan"><button type="button" data-dui-tip="Di dalam dialog"> </button></Dialog>);
    const button = screen.getByRole('button');
    await openShared(button);
    expect(screen.getByRole('tooltip')).toHaveTextContent('Di dalam dialog');
    expect(document.querySelector('.dui-layer .dui-tooltip')).toBeInTheDocument();
  });

  it('beberapa Provider tidak menggandakan tooltip', async () => {
    vi.useFakeTimers();
    render(<>
      <DeskUIProvider><button type="button" data-dui-tip="Provider satu"> </button></DeskUIProvider>
      <DeskUIProvider><button type="button" data-dui-tip="Provider dua"> </button></DeskUIProvider>
    </>);
    const [first, second] = screen.getAllByRole('button');
    await openShared(first);
    fireEvent.pointerOver(second);
    await settleLayer();
    advance(60);
    expect(screen.getByRole('tooltip')).toHaveTextContent('Provider dua');
    expect(document.querySelectorAll('.dui-tooltip')).toHaveLength(1);
  });

  it('tanpa Provider kontrol tetap berfungsi dan tidak memakai title native', async () => {
    const onClick = vi.fn();
    render(<Button icon="save" title="Simpan" onClick={onClick} />);
    const button = screen.getByRole('button', { name: 'Simpan' });
    expect(button).not.toHaveAttribute('title');
    expect(button).toHaveAttribute('data-dui-tip', 'Simpan');
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalled();
    fireEvent.pointerOver(button);
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it('tidak menampilkan tooltip yang hanya mengulang teks terlihat penuh', async () => {
    vi.useFakeTimers();
    renderWithUI(<ToolButton icon="save" text="Simpan" />);
    await hover(screen.getByRole('button', { name: 'Simpan' }));
    advance(400);
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it('kontrol ikon saja tetap memiliki nama dan menampilkan tooltip', async () => {
    vi.useFakeTimers();
    renderWithUI(<ToolButton icon="undo" text="Batalkan" showText={false} />);
    const button = screen.getByRole('button', { name: 'Batalkan' });
    expect(button).toHaveAttribute('aria-label', 'Batalkan');
    await openShared(button);
    expect(screen.getByRole('tooltip')).toHaveTextContent('Batalkan');
    expect(button).not.toHaveAttribute('aria-describedby');
  });

  it('title berbeda dari teks terlihat tetap tampil dan hotkey ikut ditampilkan', async () => {
    vi.useFakeTimers();
    renderWithUI(<ToolButton icon="save" text="Simpan" title="Simpan semua perubahan" hotkey="Ctrl+S" />);
    const button = screen.getByRole('button', { name: 'Simpan' });
    await openShared(button);
    const tip = screen.getByRole('tooltip');
    expect(tip).toHaveTextContent('Simpan semua perubahan');
    expect(tip).toHaveTextContent('Ctrl+S');
    expect(button).toHaveAttribute('aria-describedby', expect.stringContaining(tip.id));
  });

  it('aria-describedby digabung lalu dipulihkan persis', async () => {
    vi.useFakeTimers();
    renderWithUI(<>
      <span id="hint">petunjuk lain</span>
      <button type="button" aria-describedby="hint" data-dui-tip="Deskripsi tambahan"> </button>
    </>);
    const button = screen.getByRole('button');
    const tip = await openShared(button);
    expect(button).toHaveAttribute('aria-describedby', `hint ${tip.id}`);
    fireEvent.pointerOut(button);
    advance(120);
    expect(button).toHaveAttribute('aria-describedby', 'hint');
  });

  it('tooltip keyboard hanya untuk :focus-visible', async () => {
    vi.useFakeTimers();
    renderWithUI(<button type="button" data-dui-tip="Nama tombol"> </button>);
    const button = screen.getByRole('button');
    const nativeMatches = button.matches.bind(button);
    let visible = false;
    button.matches = vi.fn((selector) => (selector === ':focus-visible' ? visible : nativeMatches(selector)));
    fireEvent.focus(button);
    await settleLayer();
    advance(500);
    expect(screen.queryByRole('tooltip')).toBeNull();
    visible = true;
    fireEvent.focus(button);
    await settleLayer();
    advance(400);
    expect(screen.getByRole('tooltip')).toHaveTextContent('Nama tombol');
  });

  it('Escape menutup tooltip saja, lalu Escape berikutnya tetap sampai ke dialog', async () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    renderWithUI(<Dialog title="Pengaturan" onClose={onClose}><button type="button" data-dui-tip="Tutup cepat"> </button></Dialog>);
    const button = document.querySelector('[data-dui-tip="Tutup cepat"]');
    await openShared(button);
    fireEvent.keyDown(button, { key: 'Escape' });
    expect(screen.queryByRole('tooltip')).toBeNull();
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    fireEvent.keyDown(button, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('pointer boleh berpindah ke tooltip tanpa menutupnya', async () => {
    vi.useFakeTimers();
    renderWithUI(<button type="button" data-dui-tip="Tahan hover"> </button>);
    const button = screen.getByRole('button');
    await openShared(button);
    // jsdom memberi rect nol, jadi (1,1) berada di dalam tooltip dan (500,500) di luar.
    const move = (x, y) => fireEvent(document, new MouseEvent('pointermove', { bubbles: true, clientX: x, clientY: y }));
    fireEvent.pointerOut(button, { relatedTarget: document.body });
    advance(60);
    move(1, 1);
    advance(250);
    expect(screen.getByRole('tooltip')).toBeInTheDocument();
    move(500, 500);
    advance(120);
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it('tooltip bersama tembus pointer agar kontrol di bawahnya tetap bisa dihover', async () => {
    vi.useFakeTimers();
    renderWithUI(<button type="button" data-dui-tip="Tembus"> </button>);
    await openShared(screen.getByRole('button'));
    expect(screen.getByRole('tooltip')).toHaveClass('dui-shared-tip');
  });

  it('sentuhan tidak memicu tooltip hover', async () => {
    vi.useFakeTimers();
    renderWithUI(<button type="button" data-dui-tip="Jangan tampil"> </button>);
    const button = screen.getByRole('button');
    const event = new MouseEvent('pointerover', { bubbles: true });
    Object.defineProperty(event, 'pointerType', { value: 'touch' });
    fireEvent(button, event);
    await settleLayer();
    advance(500);
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it('scroll, resize, dan pointerdown menutup tooltip', async () => {
    vi.useFakeTimers();
    renderWithUI(<button type="button" data-dui-tip="Tutup"> </button>);
    const button = screen.getByRole('button');
    await openShared(button);
    fireEvent.scroll(document);
    expect(screen.queryByRole('tooltip')).toBeNull();

    fireEvent.pointerOver(button);
    await settleLayer();
    advance(60);
    expect(screen.getByRole('tooltip')).toBeInTheDocument();
    act(() => { window.dispatchEvent(new Event('resize')); });
    expect(screen.queryByRole('tooltip')).toBeNull();

    fireEvent.pointerOver(button);
    await settleLayer();
    advance(60);
    fireEvent.pointerDown(button);
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it('anchor yang dilepas saat menunggu atau terbuka membatalkan tooltip', async () => {
    vi.useFakeTimers();
    function Probe() {
      const [there, setThere] = useState(true);
      return <>
        <button type="button" onClick={() => setThere(false)}>hapus</button>
        {there && <button type="button" data-dui-tip="Hilang"> </button>}
      </>;
    }
    renderWithUI(<Probe />);
    const target = screen.getAllByRole('button')[1];
    await hover(target);
    fireEvent.click(screen.getByRole('button', { name: 'hapus' }));
    advance(500);
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it('anchor yang dilepas saat tooltip terbuka juga menutupnya', async () => {
    vi.useFakeTimers();
    function Probe() {
      const [there, setThere] = useState(true);
      return <>
        <button type="button" onClick={() => setThere(false)}>hapus</button>
        {there && <button type="button" data-dui-tip="Hilang"> </button>}
      </>;
    }
    renderWithUI(<Probe />);
    await openShared(screen.getAllByRole('button')[1]);
    expect(screen.getByRole('tooltip')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'hapus' }));
    await act(async () => Promise.resolve());
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it('posisi dibaca saat tooltip dibuka, bukan saat hover dimulai', async () => {
    vi.useFakeTimers();
    renderWithUI(<button type="button" data-dui-tip="Posisi"> </button>);
    const button = screen.getByRole('button');
    mockRect(button, { left: 0, top: 0, width: 100, height: 30 });
    await hover(button);
    mockRect(button, { left: 100, top: 100, width: 100, height: 30 });
    advance(400);
    const tip = screen.getByRole('tooltip');
    expect(tip.style.left).toBe('90px');
    expect(tip.style.top).toBe('136px');
  });

  it('aria-expanded disclosure yang bukan menu tidak menyembunyikan tooltip', async () => {
    vi.useFakeTimers();
    renderWithUI(<button type="button" aria-expanded="true" data-dui-tip="Ciutkan panel"> </button>);
    await openShared(screen.getByRole('button'));
    expect(screen.getByRole('tooltip')).toHaveTextContent('Ciutkan panel');
  });

  it('menu milik kontrol yang sama menyembunyikan tooltip', async () => {
    vi.useFakeTimers();
    renderWithUI(<ToolMenuButton text="Berkas" items={[{ id: 'open', text: 'Buka' }]} />);
    const button = screen.getByRole('button', { name: 'Berkas' });
    button.focus();
    fireEvent.focus(button);
    await settleLayer();
    // Tooltip teks penuh memang disupresi, jadi beri title berbeda untuk kasus ini.
    button.setAttribute('data-dui-tip', 'Menu berkas');
    advance(400);
    expect(screen.getByRole('tooltip')).toBeInTheDocument();
    fireEvent.keyDown(button, { key: 'ArrowDown' });
    await act(async () => Promise.resolve());
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it('tombol disabled masih dapat menampilkan tooltip hover', async () => {
    vi.useFakeTimers();
    renderWithUI(<ToolButton icon="trash" text="Hapus" showText={false} disabled />);
    const button = screen.getByRole('button', { name: 'Hapus' });
    await openShared(button);
    expect(screen.getByRole('tooltip')).toHaveTextContent('Hapus');
    expect(button).toBeDisabled();
  });

  it('kontrol bawaan memakai data attribute, bukan title native', () => {
    renderWithUI(<>
      <ToolButton icon="undo" text="Batalkan" showText={false} />
      <ToggleGroup options={[{ value: 'grid', icon: 'grid', title: 'Tampilan grid' }]} defaultValue="grid" />
      <TitleBar title="Jendela" onClose={() => {}} />
      <Avatar name="Budi" />
      <ColorPicker inline value="#000000" />
    </>);
    for (const element of document.querySelectorAll('[data-dui-tip]')) expect(element).not.toHaveAttribute('title');
    expect(document.querySelector('.dui-win-btn')).toHaveAttribute('data-dui-tip');
    expect(screen.getByRole('radio', { name: 'Tampilan grid' })).toHaveAttribute('data-dui-tip', 'Tampilan grid');
    expect(screen.getByRole('button', { name: '#000000' })).toHaveAttribute('data-dui-tip', '#000000');
  });
});

describe('penempatan tooltip', () => {
  const rect = { left: 480, top: 350, width: 64, height: 30, right: 544, bottom: 380 };
  const view = { width: 1024, height: 768 };

  it('membalik dari bawah ke atas di tepi viewport', () => {
    const nearBottom = { ...rect, top: 740, bottom: 770 };
    const pos = placeTooltip(nearBottom, 120, 40, 'bottom', view);
    expect(pos.placement).toBe('top');
    expect(pos.y).toBeLessThan(740);
  });

  it('membalik dari kanan ke kiri di tepi viewport', () => {
    const nearRight = { ...rect, left: 980, right: 1044 };
    const pos = placeTooltip(nearRight, 120, 40, 'right', view);
    expect(pos.placement).toBe('left');
    expect(pos.x + 120).toBeLessThanOrEqual(980);
  });

  it('mendukung kiri dan selalu menjepit ke dalam viewport', () => {
    const nearLeft = { ...rect, left: 0, right: 64 };
    const pos = placeTooltip(nearLeft, 120, 40, 'left', view);
    expect(pos.placement).not.toBe('left');
    expect(pos.x).toBeGreaterThanOrEqual(4);
    expect(pos.y).toBeGreaterThanOrEqual(4);
  });

  it('overflow horizontal pada placement bawah diklem tanpa berpindah sisi', () => {
    const nearLeft = { ...rect, left: 0, right: 82, top: 100, bottom: 130 };
    const pos = placeTooltip(nearLeft, 276, 30, 'bottom', view);
    expect(pos.placement).toBe('bottom');
    expect(pos.x).toBe(4);
    expect(pos.y).toBe(136);
  });

  it('viewport sangat kecil tetap tidak menghasilkan posisi negatif', () => {
    const pos = placeTooltip(rect, 500, 300, 'bottom', { width: 100, height: 80 });
    expect(pos.x).toBeGreaterThanOrEqual(4);
    expect(pos.y).toBeGreaterThanOrEqual(4);
  });
});

describe('komponen Tooltip', () => {
  it('menampilkan rich text setelah delay dan menutup saat pointer keluar', async () => {
    vi.useFakeTimers();
    renderWithUI(<Tooltip text={<b>Info <em>penting</em></b>} delay={50}><button type="button">arahkan</button></Tooltip>);
    fireEvent.pointerEnter(screen.getByText('arahkan'));
    expect(screen.queryByRole('tooltip')).toBeNull();
    advance(60);
    expect(screen.getByRole('tooltip')).toHaveTextContent('Info penting');
    expect(screen.getByRole('tooltip').querySelector('b')).toBeInTheDocument();
    fireEvent.pointerLeave(screen.getByText('arahkan'));
    advance(120);
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it('mendukung placement left dan disabled', async () => {
    vi.useFakeTimers();
    const { rerender } = renderWithUI(<Tooltip text="Kiri" placement="left" delay={20}><button type="button">arahkan</button></Tooltip>);
    const wrapper = document.querySelector('.dui-tip-anchor');
    mockRect(wrapper, { left: 200, top: 100, width: 80, height: 28 });
    fireEvent.pointerEnter(screen.getByText('arahkan'));
    advance(20);
    expect(screen.getByRole('tooltip')).toHaveAttribute('data-placement', 'left');

    rerender(<DeskUIProvider><Tooltip text="Kiri" placement="left" delay={20} disabled><button type="button">arahkan</button></Tooltip></DeskUIProvider>);
    fireEvent.pointerLeave(screen.getByText('arahkan'));
    fireEvent.pointerEnter(screen.getByText('arahkan'));
    advance(100);
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it('teks kosong tidak menampilkan apa pun', () => {
    vi.useFakeTimers();
    renderWithUI(<Tooltip text=""><button type="button">arahkan</button></Tooltip>);
    fireEvent.pointerEnter(screen.getByText('arahkan'));
    advance(500);
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it('anchor komponen yang dilepas saat tooltip terbuka juga menutupnya', async () => {
    vi.useFakeTimers();
    function Probe() {
      const [there, setThere] = useState(true);
      return <>
        <button type="button" onClick={() => setThere(false)}>hapus</button>
        {there && <Tooltip text="Hilang" delay={30}><button type="button">target</button></Tooltip>}
      </>;
    }
    renderWithUI(<Probe />);
    fireEvent.pointerEnter(screen.getByText('target'));
    advance(30);
    expect(screen.getByRole('tooltip')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'hapus' }));
    await act(async () => Promise.resolve());
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it('Escape menutup tooltip komponen tanpa menutup dialog di belakangnya', async () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    renderWithUI(<Dialog title="Dialog" onClose={onClose}>
      <Tooltip text="Petunjuk" delay={10}><button type="button">arahkan</button></Tooltip>
    </Dialog>);
    fireEvent.pointerEnter(screen.getByText('arahkan'));
    advance(10);
    expect(screen.getByRole('tooltip')).toBeInTheDocument();
    fireEvent.keyDown(screen.getByText('arahkan'), { key: 'Escape' });
    expect(screen.queryByRole('tooltip')).toBeNull();
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.keyDown(screen.getByText('arahkan'), { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('anchor yang di-unmount membersihkan timer dan aria', async () => {
    vi.useFakeTimers();
    function Probe() {
      const [there, setThere] = useState(true);
      return <>
        <button type="button" onClick={() => setThere(false)}>hapus</button>
        {there && <Tooltip text="Hilang" delay={30}><button type="button">target</button></Tooltip>}
      </>;
    }
    renderWithUI(<Probe />);
    fireEvent.pointerEnter(screen.getByText('target'));
    fireEvent.click(screen.getByRole('button', { name: 'hapus' }));
    advance(100);
    expect(screen.queryByRole('tooltip')).toBeNull();
  });
});

describe('tooltip pada Sidebar dan Grid', () => {
  it('item Sidebar yang diciutkan tetap punya nama aksesibel', () => {
    renderWithUI(<Sidebar defaultCollapsed items={[{ id: 'a', text: 'Laporan', icon: 'file' }]} />);
    expect(screen.getByRole('button', { name: 'Laporan' })).toBeInTheDocument();
  });

  it('sel Grid menampilkan teks lengkap hanya bila terpotong', async () => {
    const { container } = renderWithUI(<Grid columns={[{ id: 'n', header: 'Nama' }]} data={[{ id: 1, n: 'Teks yang sangat panjang' }]} />);
    const cell = container.querySelector('.dui-grid-canvas .dui-grid-cell');
    vi.useFakeTimers();
    await hover(cell);
    advance(400);
    expect(screen.queryByRole('tooltip')).toBeNull();
    fireEvent.pointerOut(cell);
    advance(200);
    cell.style.overflow = 'hidden';
    Object.defineProperty(cell, 'scrollWidth', { value: 300 });
    Object.defineProperty(cell, 'clientWidth', { value: 100, configurable: true });
    await hover(cell);
    advance(400);
    expect(screen.getByRole('tooltip')).toHaveTextContent('Teks yang sangat panjang');
  });
});

describe('temuan tinjauan', () => {
  it('kontrol ikon tetap punya nama walau isinya kosong atau hanya ikon', () => {
    renderWithUI(<>
      <Button title="A1"><i /></Button><Button icon="trash" title="A2">{false}</Button><Button title="A3">{''}</Button>
      <ToolButton title="A4" text="" /><ToolButton title="A5" tooltip="Keterangan" text={false} /><ToolMenuButton title="A6" text="" items={[]} />
      <ToggleGroup options={[{ value: 'b', title: 'A7', text: <i /> }]} /><Button title="Judul">Teks</Button>
    </>);
    for (const name of ['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'Teks']) expect(screen.getByRole('button', { name })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'A7' })).toBeInTheDocument();
  });

  it('pintasan tampil walau teksnya sama dengan label', async () => {
    vi.useFakeTimers();
    renderWithUI(<><ToolButton text="Simpan" hotkey="Ctrl+S" /><Button hotkey="Ctrl+P">Cetak</Button></>);
    await openShared(screen.getByRole('button', { name: 'Simpan' }));
    expect(screen.getByRole('tooltip')).toHaveTextContent('SimpanCtrl+S');
    await openShared(screen.getByRole('button', { name: 'Cetak' }));
    expect(screen.getByRole('tooltip')).toHaveTextContent('CetakCtrl+P');
  });

  it('aria-describedby baru dari React tidak ditimpa saat tooltip menutup', async () => {
    vi.useFakeTimers();
    const ui = (d) => <DeskUIProvider><input data-dui-tip="Tip" aria-describedby={d} /><Tooltip text="Kaya"><textarea aria-describedby={d} /></Tooltip></DeskUIProvider>;
    const { rerender, container } = render(ui('help'));
    const input = container.querySelector('input');
    const area = container.querySelector('textarea');
    await openShared(input);
    fireEvent.pointerEnter(area.parentElement);
    advance(400);
    expect(area.getAttribute('aria-describedby')).toMatch(/^help ./);
    rerender(ui('err'));
    fireEvent.pointerDown(document.body);
    expect(input).toHaveAttribute('aria-describedby', 'err');
    expect(area).toHaveAttribute('aria-describedby', 'err');
  });

  it('tooltip yang ditutup tidak muncul lagi di kontrol yang sama atau selama menyeret', async () => {
    vi.useFakeTimers();
    renderWithUI(<button type="button" data-dui-tip="Tip"><b>a</b><i>b</i></button>);
    const button = screen.getByRole('button');
    await openShared(button);
    fireEvent.pointerDown(button);
    const over = (el, init) => { const e = new MouseEvent('pointerover', { bubbles: true, ...init }); fireEvent(el, e); };
    over(button.lastChild, { relatedTarget: button.firstChild });
    advance(500);
    expect(screen.queryByRole('tooltip')).toBeNull();
    over(button, { relatedTarget: document.body, buttons: 1 });
    advance(500);
    expect(screen.queryByRole('tooltip')).toBeNull();
    over(button, { relatedTarget: document.body });
    advance(500);
    expect(screen.getByRole('tooltip')).toBeInTheDocument();
  });

  it('teks tooltip mengikuti perubahan dan menutup saat Enter', async () => {
    const { rerender } = render(<DeskUIProvider><button type="button" data-dui-tip="Lama" /></DeskUIProvider>);
    await hover(screen.getByRole('button'));
    await screen.findByRole('tooltip');
    rerender(<DeskUIProvider><button type="button" data-dui-tip="Baru" /></DeskUIProvider>);
    await vi.waitFor(() => expect(screen.getByRole('tooltip')).toHaveTextContent('Baru'));
    fireEvent.keyDown(screen.getByRole('button'), { key: 'Enter' });
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it('tombol di dalam tooltip kaya bisa diklik; pembungkus menggantikan tooltip kontrol', async () => {
    vi.useFakeTimers();
    const click = vi.fn();
    renderWithUI(<Tooltip text={<button type="button" onClick={click}>Aksi</button>}><ToolButton icon="save" text="Simpan" showText={false} /></Tooltip>);
    const target = screen.getByRole('button', { name: 'Simpan' });
    fireEvent.pointerEnter(target.parentElement);
    await hover(target);
    advance(400);
    expect(screen.getAllByRole('tooltip')).toHaveLength(1);
    const action = screen.getByRole('button', { name: 'Aksi' });
    fireEvent.pointerDown(action);
    fireEvent.click(action);
    expect(click).toHaveBeenCalledTimes(1);
  });
});
