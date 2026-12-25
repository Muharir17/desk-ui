import { describe, it, expect, vi } from 'vitest';
import { screen, fireEvent, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithUI } from '../setup.js';
import { TimePicker } from '../../src/TimePicker.jsx';
import { ColorPicker } from '../../src/ColorPicker.jsx';
import { MultiCombo } from '../../src/MultiCombo.jsx';
import { Slider } from '../../src/Slider.jsx';
import { CheckboxGroup, ToggleGroup } from '../../src/ToggleGroup.jsx';
import { FileUpload } from '../../src/FileUpload.jsx';
import { Avatar } from '../../src/Avatar.jsx';
import { Tooltip } from '../../src/Tooltip.jsx';
import React from 'react';

describe('TimePicker', () => {
  const input = () => document.querySelector('.dui-combo input');

  it('ketik "9:05" mengirim "09:05" saat blur', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithUI(<TimePicker onChange={onChange} />);
    await user.type(input(), '9:05');
    fireEvent.blur(input());
    expect(onChange).toHaveBeenCalledWith('09:05');
  });

  it('input tidak valid ditolak; kosong mengirim null', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithUI(<TimePicker defaultValue="08:30" onChange={onChange} />);
    await user.clear(input());
    await user.type(input(), '25:99');
    fireEvent.blur(input());
    expect(onChange).not.toHaveBeenCalled();
    expect(input()).toHaveValue('08:30');

    await user.clear(input());
    fireEvent.blur(input());
    expect(onChange).toHaveBeenCalledWith(null);
  });

  it('popup memilih jam dan menit menghasilkan HH:mm', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithUI(<TimePicker onChange={onChange} minuteStep={15} />);
    await user.click(screen.getByRole('button', { name: 'Pilih jam' }));
    const pop = document.querySelector('.dui-timepop');
    expect(pop).toBeInTheDocument();
    // Pilih jam 14 lalu menit 30.
    const [jamCol, menitCol] = pop.querySelectorAll('.dui-time-col');
    await user.click([...jamCol.querySelectorAll('button')].find((b) => b.textContent === '14'));
    await user.click([...menitCol.querySelectorAll('button')].find((b) => b.textContent === '30'));
    expect(onChange).toHaveBeenCalledWith('14:30');
  });

  it('"Sekarang" mengisi jam lokal', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithUI(<TimePicker onChange={onChange} />);
    await user.click(screen.getByRole('button', { name: 'Pilih jam' }));
    await user.click(screen.getByRole('button', { name: 'Sekarang' }));
    const d = new Date();
    const now = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    expect(onChange).toHaveBeenCalledWith(now);
  });
});

describe('ColorPicker', () => {
  it('inline: klik swatch mengirim hex', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithUI(<ColorPicker inline onChange={onChange} />);
    await user.click(screen.getByRole('button', { name: '#43a047' }));
    expect(onChange).toHaveBeenCalledWith('#43a047');
  });

  it('swatch terpilih diberi kelas is-sel', () => {
    renderWithUI(<ColorPicker inline value="#1e88e5" />);
    expect(screen.getByRole('button', { name: '#1e88e5' })).toHaveClass('is-sel');
  });

  it('input hex mengubah nilai', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithUI(<ColorPicker inline onChange={onChange} />);
    const hex = screen.getByLabelText('Hex');
    await user.clear(hex);
    await user.type(hex, '#ff0000');
    expect(onChange).toHaveBeenLastCalledWith('#ff0000');
  });

  it('mode Kustom menampilkan area SV dan slider hue', async () => {
    const user = userEvent.setup();
    const { container } = renderWithUI(<ColorPicker inline />);
    await user.click(screen.getByRole('button', { name: 'Kustom' }));
    expect(container.querySelector('.dui-sv')).toBeInTheDocument();
    expect(screen.getByLabelText('Hue')).toBeInTheDocument();
    // Geser hue ke 0 → area SV jadi merah murni (jsdom serialisasi hsl → rgb).
    fireEvent.change(screen.getByLabelText('Hue'), { target: { value: '0' } });
    expect(container.querySelector('.dui-sv').style.background).toContain('rgb(255, 0, 0)');
  });

  it('mode combo: tombol membuka panel dalam popup', async () => {
    const user = userEvent.setup();
    renderWithUI(<ColorPicker />);
    expect(document.querySelector('.dui-colorpanel')).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Pilih warna' }));
    expect(document.querySelector('.dui-colorpanel')).toBeInTheDocument();
  });
});

describe('MultiCombo', () => {
  const options = ['Apel', 'Bayam', 'Ceri'];

  it('memilih opsi menambah chip dan memanggil onChange', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithUI(<MultiCombo options={options} onChange={onChange} />);
    await user.click(screen.getByLabelText('Pilih…'));
    await user.click(await screen.findByText('Bayam'));
    expect(onChange).toHaveBeenCalledWith(['Bayam']);
    expect(document.querySelector('.dui-chip')).toHaveTextContent('Bayam');
  });

  it('"Pilih semua" dan "Kosongkan" mengatur seluruh nilai', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithUI(<MultiCombo options={options} onChange={onChange} />);
    await user.click(screen.getByLabelText('Pilih…'));
    await user.click(await screen.findByText('Pilih semua'));
    expect(onChange).toHaveBeenCalledWith(['Apel', 'Bayam', 'Ceri']);
    await user.click(screen.getByText('Kosongkan'));
    expect(onChange).toHaveBeenLastCalledWith([]);
  });

  it('Backspace menghapus tag terakhir', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithUI(<MultiCombo options={options} value={['Apel', 'Ceri']} onChange={onChange} />);
    const input = screen.getByLabelText('Pilih…');
    await user.click(input);
    await user.keyboard('{Backspace}');
    expect(onChange).toHaveBeenCalledWith(['Apel']);
  });

  it('tombol x pada chip menghapus nilai itu', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithUI(<MultiCombo options={options} value={['Apel', 'Ceri']} onChange={onChange} />);
    await user.click(screen.getAllByRole('button', { name: 'Hapus' })[0]);
    expect(onChange).toHaveBeenCalledWith(['Ceri']);
  });

  it('ketik menyaring daftar opsi', async () => {
    const user = userEvent.setup();
    renderWithUI(<MultiCombo options={options} />);
    const input = screen.getByLabelText('Pilih…');
    await user.click(input);
    await user.type(input, 'bay');
    expect(document.querySelector('.dui-listpop')).toHaveTextContent('Bayam');
    expect(document.querySelector('.dui-listpop')).not.toHaveTextContent('Ceri');
  });

  it('Enter memilih opsi tersorot dari daftar', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithUI(<MultiCombo options={options} onChange={onChange} />);
    const input = screen.getByLabelText('Pilih…');
    await user.click(input);
    await user.keyboard('{ArrowDown}{Enter}');
    expect(onChange).toHaveBeenCalledWith(['Bayam']);
  });
});

describe('Slider', () => {
  it('keyboard: panah, PageUp/Down, Home/End', () => {
    const onChange = vi.fn();
    renderWithUI(<Slider defaultValue={50} step={5} onChange={onChange} />);
    const thumb = screen.getByRole('slider');
    fireEvent.keyDown(thumb, { key: 'ArrowRight' });
    expect(onChange).toHaveBeenLastCalledWith(55);
    fireEvent.keyDown(thumb, { key: 'ArrowLeft' });
    expect(onChange).toHaveBeenLastCalledWith(50);
    fireEvent.keyDown(thumb, { key: 'PageUp' });
    expect(onChange).toHaveBeenLastCalledWith(100);
    fireEvent.keyDown(thumb, { key: 'PageDown' });
    expect(onChange).toHaveBeenLastCalledWith(50);
    fireEvent.keyDown(thumb, { key: 'Home' });
    expect(onChange).toHaveBeenLastCalledWith(0);
    fireEvent.keyDown(thumb, { key: 'End' });
    expect(onChange).toHaveBeenLastCalledWith(100);
  });

  it('aria-valuenow mencerminkan nilai', () => {
    renderWithUI(<Slider value={42} onChange={() => {}} min={0} max={200} />);
    const thumb = screen.getByRole('slider');
    expect(thumb).toHaveAttribute('aria-valuenow', '42');
    expect(thumb).toHaveAttribute('aria-valuemin', '0');
    expect(thumb).toHaveAttribute('aria-valuemax', '200');
  });

  it('range: dua thumb, batas bawah tidak bisa melewati atas', () => {
    const onChange = vi.fn();
    const { unmount } = renderWithUI(<Slider range defaultValue={[20, 80]} onChange={onChange} />);
    const thumbs = screen.getAllByRole('slider');
    expect(thumbs).toHaveLength(2);
    // Thumb kiri didorong melewati kanan — dijepit di 80.
    fireEvent.keyDown(thumbs[0], { key: 'End' });
    expect(onChange).toHaveBeenLastCalledWith([80, 80]);
    unmount();
    renderWithUI(<Slider range defaultValue={[20, 80]} onChange={onChange} />);
    // Thumb kanan ditarik di bawah kiri — dijepit di 20.
    fireEvent.keyDown(screen.getAllByRole('slider')[1], { key: 'Home' });
    expect(onChange).toHaveBeenLastCalledWith([20, 20]);
  });

  it('disabled: thumb tidak fokusable', () => {
    renderWithUI(<Slider disabled defaultValue={10} />);
    expect(screen.getByRole('slider')).toHaveAttribute('tabindex', '-1');
  });
});

describe('CheckboxGroup & ToggleGroup', () => {
  const opts = [{ value: 'a', text: 'A' }, { value: 'b', text: 'B' }];

  it('CheckboxGroup memilih banyak nilai', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithUI(<CheckboxGroup options={opts} onChange={onChange} />);
    await user.click(screen.getByLabelText('A'));
    expect(onChange).toHaveBeenLastCalledWith(['a']);
    await user.click(screen.getByLabelText('B'));
    expect(onChange).toHaveBeenLastCalledWith(['a', 'b']);
    await user.click(screen.getByLabelText('A'));
    expect(onChange).toHaveBeenLastCalledWith(['b']);
  });

  it('ToggleGroup tunggal memakai role radio dan memilih satu nilai', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithUI(<ToggleGroup options={opts} onChange={onChange} />);
    const b = screen.getByRole('radio', { name: 'B' });
    await user.click(b);
    expect(onChange).toHaveBeenLastCalledWith('b');
    expect(b).toHaveAttribute('aria-checked', 'true');
    expect(b).not.toHaveAttribute('aria-pressed');
    await user.click(screen.getByRole('radio', { name: 'A' }));
    expect(onChange).toHaveBeenLastCalledWith('a');
  });

  it('ToggleGroup multi memilih array dan aria-pressed', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithUI(<ToggleGroup options={opts} multi onChange={onChange} />);
    const a = screen.getByRole('button', { name: 'A' });
    await user.click(a);
    expect(onChange).toHaveBeenLastCalledWith(['a']);
    expect(a).toHaveAttribute('aria-pressed', 'true');
  });
});

describe('FileUpload', () => {
  const dropFiles = (container, files) => {
    const zone = container.querySelector('.dui-upload-drop');
    fireEvent.drop(zone, { dataTransfer: { files } });
  };
  const file = (name, size) => new File([new Uint8Array(size)], name);

  it('drop berkas menambah daftar dengan ukuran terformat', () => {
    const onChange = vi.fn();
    const { container } = renderWithUI(<FileUpload onChange={onChange} />);
    dropFiles(container, [file('laporan.pdf', 2048), file('nota.txt', 500)]);
    const items = container.querySelectorAll('.dui-upload-item');
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent('laporan.pdf');
    expect(items[0]).toHaveTextContent('2 KB');
    expect(items[1]).toHaveTextContent('500 B');
    expect(onChange).toHaveBeenCalled();
    expect(onChange.mock.calls[0][0]).toHaveLength(2);
  });

  it('berkas melebihi maxSize ditandai galat', () => {
    const { container } = renderWithUI(<FileUpload maxSize={1024} />);
    dropFiles(container, [file('besar.bin', 3 * 1024 * 1024)]);
    const item = container.querySelector('.dui-upload-item');
    expect(item).toHaveClass('is-error');
    expect(item).toHaveTextContent('Melebihi 1 KB');
  });

  it('tombol hapus membuang berkas dari daftar', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = renderWithUI(<FileUpload defaultValue={[{ id: 'f1', name: 'a.txt', size: 10 }]} onChange={onChange} />);
    await user.click(screen.getByRole('button', { name: 'Hapus a.txt' }));
    expect(onChange).toHaveBeenCalledWith([]);
    expect(container.querySelector('.dui-upload-item')).toBeNull();
  });

  it('multiple=false hanya menyimpan satu berkas', () => {
    const onChange = vi.fn();
    const { container } = renderWithUI(<FileUpload multiple={false} onChange={onChange} />);
    dropFiles(container, [file('a.txt', 10), file('b.txt', 10)]);
    expect(onChange.mock.calls[0][0]).toHaveLength(1);
  });
});

describe('Avatar', () => {
  it('menampilkan inisial dari dua kata pertama', () => {
    renderWithUI(<Avatar name="Budi Santoso Wijaya" />);
    expect(screen.getByText('BS')).toBeInTheDocument();
  });

  it('satu kata menghasilkan satu huruf; tanpa nama menampilkan ikon', () => {
    const { unmount } = renderWithUI(<Avatar name="Admin" />);
    expect(screen.getByText('A')).toBeInTheDocument();
    unmount();
    const { container: c2 } = renderWithUI(<Avatar name="" />);
    expect(c2.querySelector('svg')).toBeInTheDocument();
  });

  it('src menampilkan gambar dengan alt nama', () => {
    renderWithUI(<Avatar name="Budi" src="data:image/png;base64,x" />);
    expect(screen.getByAltText('Budi')).toBeInTheDocument();
  });
});

describe('Tooltip', () => {
  it('muncul setelah delay dan hilang saat mouse keluar', () => {
    vi.useFakeTimers();
    try {
      renderWithUI(<Tooltip text="Info penting" delay={50}><button>arahkan</button></Tooltip>);
      fireEvent.pointerEnter(screen.getByText('arahkan'));
      expect(screen.queryByText('Info penting')).toBeNull();
      act(() => vi.advanceTimersByTime(60));
      expect(screen.getByText('Info penting')).toBeInTheDocument();
      fireEvent.pointerLeave(screen.getByText('arahkan'));
      act(() => vi.advanceTimersByTime(120));
      expect(screen.queryByText('Info penting')).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });
});
