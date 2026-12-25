import React, { useState } from 'react';
import { readFileSync } from 'node:fs';
import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { renderWithUI } from '../setup.js';
import { DeskUIProvider } from '../../src/Provider.jsx';
import { ColorPicker } from '../../src/ColorPicker.jsx';
import { Combo, DatePicker, Field, NumberInput } from '../../src/Form.jsx';
import { MultiCombo } from '../../src/MultiCombo.jsx';
import { Sidebar } from '../../src/Sidebar.jsx';
import { TimePicker } from '../../src/TimePicker.jsx';

const hue = (container) => container.querySelector('.dui-hue');

describe('temuan tinjauan komponen', () => {
  it('ColorPicker mempertahankan hue walau induk menerapkan value belakangan', () => {
    vi.useFakeTimers();
    try {
      let setOutside;
      function Late() {
        const [color, setColor] = useState('#ff00aa');
        setOutside = setColor;
        return <ColorPicker inline value={color} onChange={(next) => setTimeout(() => setColor(next), 30)} />;
      }
      const { container } = renderWithUI(<Late />);
      fireEvent.click(screen.getByRole('button', { name: 'Kustom' }));
      expect(hue(container)).toHaveValue('320');
      const square = container.querySelector('.dui-sv');
      square.setPointerCapture = () => {};
      square.getBoundingClientRect = () => ({ left: 0, top: 0, width: 100, height: 100 });
      const drag = (type, clientX, clientY) => fireEvent(square, new MouseEvent(type, { bubbles: true, buttons: 1, clientX, clientY }));
      drag('pointerdown', 100, 50);
      drag('pointermove', 100, 97);
      drag('pointermove', 100, 100);
      act(() => vi.advanceTimersByTime(100));
      expect(hue(container)).toHaveValue('320');
      // Perubahan dari luar tetap diikuti.
      act(() => setOutside('#00ff00'));
      expect(hue(container)).toHaveValue('120');
    } finally {
      vi.useRealTimers();
    }
  });

  it('TimePicker menerima minuteStep berupa string angka', async () => {
    const user = userEvent.setup();
    renderWithUI(<TimePicker minuteStep="15" />);
    await user.click(screen.getByRole('button'));
    expect(document.querySelectorAll('.dui-time-col')[1].querySelectorAll('button')).toHaveLength(4);
  });

  it('klik teks chip MultiCombo membuka daftar', async () => {
    const user = userEvent.setup();
    renderWithUI(<MultiCombo options={['Satu', 'Dua']} defaultValue={['Satu']} />);
    await user.click(document.querySelector('.dui-chip'));
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    expect(document.activeElement.tagName).toBe('INPUT');
  });

  it.each([['Combo', Combo], ['MultiCombo', MultiCombo]])('Enter di %s yang terbuka tidak mengirim form', async (_name, Control) => {
    const user = userEvent.setup();
    const onSubmit = vi.fn((e) => e.preventDefault());
    renderWithUI(<form onSubmit={onSubmit}><Control options={[{ value: 'x', text: 'Xenon', disabled: true }, 'Argon']} /><button>Kirim</button></form>);
    const input = document.querySelector('input');
    await user.click(input);
    await user.type(input, 'Xen');
    await user.keyboard('{Enter}');
    expect(onSubmit).not.toHaveBeenCalled();
    await user.keyboard('{Escape}{Enter}');
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('tombol naik NumberInput lain tetap menyimpan draf kolom sebelumnya', async () => {
    const user = userEvent.setup();
    const onA = vi.fn();
    renderWithUI(<><NumberInput id="a" defaultValue={1} onChange={onA} /><NumberInput id="b" defaultValue={5} /></>);
    const a = document.getElementById('a');
    await user.clear(a);
    await user.type(a, '20');
    await user.click(document.querySelectorAll('.dui-number')[1].querySelector('button'));
    expect(onA).toHaveBeenLastCalledWith(20);
    expect(document.getElementById('b')).toHaveValue('6');
  });

  it('Sidebar tertutup menandai induk dari item yang aktif', () => {
    render(<DeskUIProvider><Sidebar collapsed selected="masuk" items={[{ id: 'stok', text: 'Stok', items: [{ id: 'masuk', text: 'Masuk' }] }]} /></DeskUIProvider>);
    expect(screen.getByRole('button', { name: 'Stok' })).toHaveAttribute('aria-current', 'true');
  });

  it('hover tidak menimpa warna segmen yang terpilih', () => {
    const css = readFileSync('src/styles/deskui.css', 'utf8');
    expect(css).toMatch(/\.dui-seg button:hover:not\(:disabled, \.is-on\)/);
  });

  it.each([['Combo', Combo, { options: ['A'] }], ['DatePicker', DatePicker, {}], ['TimePicker', TimePicker, {}]])('%s meneruskan ARIA dari Field', (_name, Control, props) => {
    renderWithUI(<Field label="Kota" error="Wajib diisi">{(control) => <Control {...control} {...props} />}</Field>);
    const input = screen.getByLabelText('Kota');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('Wajib diisi');
  });
});
