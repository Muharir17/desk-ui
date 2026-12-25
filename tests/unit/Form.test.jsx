import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithUI } from '../setup.js';
import {
  Form, Field, FieldSet, FormRow, Input, TextArea, NumberInput, Checkbox, Switch,
  RadioGroup, Combo, Calendar, DatePicker, MONTHS, DAYS,
} from '../../src/Form.jsx';
import React from 'react';

describe('Form & Field', () => {
  it('onSubmit dipanggil tanpa reload (preventDefault)', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    renderWithUI(
      <Form onSubmit={onSubmit}>
        <Field label="Nama" htmlFor="nm"><Input id="nm" /></Field>
        <button type="submit">Simpan</button>
      </Form>,
    );
    await user.click(screen.getByRole('button', { name: 'Simpan' }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0][0].defaultPrevented).toBe(true);
  });

  it('meneruskan atribut form sehingga tombol di luar form bisa mengirim', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    const onReset = vi.fn();
    const { container } = renderWithUI(
      <>
        <Form id="profil" name="profil" autoComplete="off" aria-label="Profil" data-uji="ya" noValidate
          style={{ width: 300 }} className="khusus" onSubmit={onSubmit} onReset={onReset}>
          <Input name="nama" />
          <button type="reset">Ulang</button>
        </Form>
        <button type="submit" form="profil">Simpan</button>
      </>,
    );
    const form = container.querySelector('form');
    expect(form).toHaveAttribute('id', 'profil');
    expect(form).toHaveAttribute('name', 'profil');
    expect(form).toHaveAttribute('autocomplete', 'off');
    expect(form).toHaveAttribute('aria-label', 'Profil');
    expect(form).toHaveAttribute('data-uji', 'ya');
    expect(form.noValidate).toBe(true);
    expect(form).toHaveClass('dui-form', 'khusus');
    expect(form).toHaveStyle({ width: '300px' });
    await user.click(screen.getByRole('button', { name: 'Simpan' }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
    await user.click(screen.getByRole('button', { name: 'Ulang' }));
    expect(onReset).toHaveBeenCalledTimes(1);
  });

  it('Field menampilkan label, tanda wajib, dan hint', () => {
    const { container } = renderWithUI(<Field label="Email" required hint="isi email" htmlFor="e"><Input id="e" /></Field>);
    expect(screen.getByText('Email')).toBeInTheDocument();
    expect(container.querySelector('.dui-req')).toHaveTextContent('*');
    expect(container.querySelector('.dui-field-note')).toHaveTextContent('isi email');
  });

  it('Field dengan error menambah kelas has-error dan menampilkan pesan', () => {
    const { container } = renderWithUI(<Field label="Email" error="Format salah"><Input /></Field>);
    expect(container.querySelector('.dui-field')).toHaveClass('has-error');
    expect(container.querySelector('.dui-field-note.is-error')).toHaveTextContent('Format salah');
  });

  it('labelPosition top dari Form diteruskan ke Field', () => {
    const { container } = renderWithUI(
      <Form labelPosition="top"><Field label="A"><Input /></Field></Form>,
    );
    expect(container.querySelector('.dui-field')).toHaveClass('is-top');
  });

  it('FieldSet merender legend dan FormRow membungkus anak', () => {
    const { container } = renderWithUI(
      <FieldSet legend="Grup"><FormRow><span>isi</span></FormRow></FieldSet>,
    );
    expect(container.querySelector('legend')).toHaveTextContent('Grup');
    expect(container.querySelector('.dui-form-row')).toHaveTextContent('isi');
  });
});

describe('Form validation', () => {
  it('runs every rule on submit and clears errors as each field passes on retry', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn((event) => new FormData(event.currentTarget));
    renderWithUI(
      <Form onSubmit={onSubmit}>
        <Field label="Guest" hint="Use the full name." validate={(values) => {
          if (!values.get('guest')?.trim()) return 'Enter the guest name.';
        }}>
          {(control) => <Input {...control} name="guest" defaultValue="  " />}
        </Field>
        <Field label="Confirmation" validate={(values) => {
          if (values.get('confirm') !== values.get('guest')) return 'The names must match.';
        }}>
          {(control) => <Input {...control} name="confirm" />}
        </Field>
        <button type="submit">Save</button>
      </Form>,
    );
    const save = screen.getByRole('button', { name: 'Save' });
    const guest = screen.getByRole('textbox', { name: 'Guest' });
    const confirmation = screen.getByRole('textbox', { name: 'Confirmation' });
    expect(guest).toHaveAccessibleDescription('Use the full name.');

    await user.click(save);
    expect(onSubmit).not.toHaveBeenCalled();
    expect(guest).toHaveAttribute('aria-invalid', 'true');
    expect(guest).toHaveAccessibleDescription('Enter the guest name.');
    expect(confirmation).toHaveAccessibleDescription('The names must match.');

    await user.clear(guest);
    await user.type(guest, 'Nadia');
    await user.click(save);
    expect(onSubmit).not.toHaveBeenCalled();
    expect(guest).not.toHaveAttribute('aria-invalid');
    expect(guest).toHaveAccessibleDescription('Use the full name.');

    await user.type(confirmation, 'Nadia');
    await user.click(save);
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.results[0].value.get('guest')).toBe('Nadia');
    expect(confirmation).not.toHaveAttribute('aria-invalid');
    expect(confirmation).not.toHaveAccessibleDescription();
  });

  it('validates the latest mounted rules after fields update and unmount in StrictMode', async () => {
    const user = userEvent.setup();
    const original = vi.fn(() => 'Initial error');
    const replacement = vi.fn(() => 'Updated error');
    const onSubmit = vi.fn();
    function TestForm({ rule }) {
      return (
        <React.StrictMode>
          <Form onSubmit={onSubmit}>
            {rule && <Field validate={rule}><Input aria-label="Guest" /></Field>}
            <button type="submit">Save</button>
          </Form>
        </React.StrictMode>
      );
    }
    const { rerender } = render(<TestForm rule={original} />);
    const save = screen.getByRole('button', { name: 'Save' });
    await user.click(save);
    expect(original).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Initial error')).toBeVisible();

    rerender(<TestForm rule={replacement} />);
    await user.click(save);
    expect(original).toHaveBeenCalledTimes(1);
    expect(replacement).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Updated error')).toBeVisible();

    rerender(<TestForm />);
    await user.click(save);
    expect(replacement).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('keeps native constraints by default and exposes the submit button value to custom rules', async () => {
    const user = userEvent.setup();
    const validate = vi.fn((values) => {
      if (values.get('intent') !== 'draft') return 'Enter the guest name.';
    });
    const onSubmit = vi.fn();
    function TestForm({ noValidate }) {
      return (
        <Form noValidate={noValidate} onSubmit={onSubmit}>
          <Field label="Guest" validate={validate}>
            {(control) => <Input {...control} name="guest" required />}
          </Field>
          <button type="submit" name="intent" value="draft">Save draft</button>
        </Form>
      );
    }
    const { rerender } = render(<TestForm />);
    const save = screen.getByRole('button', { name: 'Save draft' });
    await user.click(save);
    expect(validate).not.toHaveBeenCalled();
    expect(onSubmit).not.toHaveBeenCalled();

    rerender(<TestForm noValidate />);
    await user.click(save);
    expect(validate).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });
});

describe('Input & TextArea', () => {
  it('Input meneruskan props native dan event', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithUI(<Input placeholder="ketik" name="x" onChange={onChange} />);
    const el = screen.getByPlaceholderText('ketik');
    await user.type(el, 'halo');
    expect(el).toHaveValue('halo');
    expect(onChange).toHaveBeenCalled();
  });

  it('Input dengan icon membungkus dalam dui-inputwrap', () => {
    const { container } = renderWithUI(<Input icon="search" />);
    expect(container.querySelector('.dui-inputwrap')).toBeInTheDocument();
    expect(container.querySelector('.dui-inputwrap svg')).toBeInTheDocument();
  });

  it('TextArea merender textarea dengan kelas dui-input', () => {
    const { container } = renderWithUI(<TextArea defaultValue="isi" />);
    const ta = container.querySelector('textarea');
    expect(ta).toHaveClass('dui-input', 'dui-textarea');
    expect(ta).toHaveValue('isi');
  });
});

describe('NumberInput', () => {
  it('menampilkan defaultValue dan menyunting lewat ketikan + blur', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithUI(<NumberInput defaultValue={5} onChange={onChange} />);
    const el = document.querySelector('.dui-number input');
    expect(el).toHaveValue('5');
    await user.clear(el);
    await user.type(el, '42');
    fireEvent.blur(el);
    expect(onChange).toHaveBeenCalledWith(42);
  });

  it('ArrowUp/ArrowDown menaikkan dan menurunkan sesuai step', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithUI(<NumberInput defaultValue={10} step={5} onChange={onChange} />);
    const el = document.querySelector('.dui-number input');
    await user.click(el);
    await user.keyboard('{ArrowUp}');
    expect(onChange).toHaveBeenLastCalledWith(15);
    await user.keyboard('{ArrowDown}');
    await user.keyboard('{ArrowDown}');
    expect(onChange).toHaveBeenLastCalledWith(5);
  });

  it('menghormati batas min/max', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithUI(<NumberInput defaultValue={0} min={0} max={3} onChange={onChange} />);
    const el = document.querySelector('.dui-number input');
    await user.click(el);
    await user.keyboard('{ArrowDown}');
    expect(onChange).toHaveBeenLastCalledWith(0);
    for (let i = 0; i < 10; i++) await user.keyboard('{ArrowUp}');
    expect(onChange).toHaveBeenLastCalledWith(3);
  });

  it('angka tidak valid saat blur tidak mengubah nilai', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithUI(<NumberInput defaultValue={7} onChange={onChange} />);
    const el = document.querySelector('.dui-number input');
    await user.clear(el);
    await user.type(el, 'bukan-angka');
    fireEvent.blur(el);
    expect(onChange).not.toHaveBeenCalled();
    expect(el).toHaveValue('7');
  });

  it('menerima desimal koma gaya Indonesia', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithUI(<NumberInput defaultValue={0} onChange={onChange} />);
    const el = document.querySelector('.dui-number input');
    await user.clear(el);
    await user.type(el, '2,5');
    fireEvent.blur(el);
    expect(onChange).toHaveBeenCalledWith(2.5);
  });

  it('tombol spin menambah/mengurangi', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithUI(<NumberInput defaultValue={1} onChange={onChange} />);
    await user.click(screen.getByRole('button', { name: 'Tambah' }));
    expect(onChange).toHaveBeenLastCalledWith(2);
    await user.click(screen.getByRole('button', { name: 'Kurangi' }));
    await user.click(screen.getByRole('button', { name: 'Kurangi' }));
    expect(onChange).toHaveBeenLastCalledWith(0);
  });
});

describe('Checkbox, Switch, RadioGroup', () => {
  it('Checkbox toggle uncontrolled + onChange boolean', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithUI(<Checkbox label="Setuju" onChange={onChange} />);
    const box = screen.getByRole('checkbox');
    await user.click(box);
    expect(onChange).toHaveBeenLastCalledWith(true);
    await user.click(box);
    expect(onChange).toHaveBeenLastCalledWith(false);
  });

  it('Checkbox controlled mengikuti prop checked', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithUI(<Checkbox checked={false} onChange={onChange} />);
    const box = screen.getByRole('checkbox');
    await user.click(box);
    expect(onChange).toHaveBeenCalledWith(true);
    expect(box).not.toBeChecked(); // tetap ikut prop sampai induk mengubahnya
  });

  it('Switch memakai role switch dan toggle', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithUI(<Switch label="Aktif" onChange={onChange} />);
    const sw = screen.getByRole('switch');
    await user.click(sw);
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it('RadioGroup memilih satu opsi dan memanggil onChange', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithUI(<RadioGroup options={[{ value: 'a', text: 'Alpha' }, { value: 'b', text: 'Beta' }]} onChange={onChange} />);
    expect(screen.getByRole('radiogroup')).toBeInTheDocument();
    await user.click(screen.getByLabelText('Beta'));
    expect(onChange).toHaveBeenCalledWith('b');
    await user.click(screen.getByLabelText('Alpha'));
    expect(onChange).toHaveBeenCalledWith('a');
  });
});

describe('Combo', () => {
  const options = ['Apel', 'Anggur', 'Belimbing', 'Ceri'];

  it('ketik menyaring opsi dan Enter memilih yang tersorot', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithUI(<Combo options={options} onChange={onChange} />);
    const input = screen.getByRole('combobox');
    await user.click(input);
    await user.type(input, 'ang');
    const listbox = await screen.findByRole('listbox');
    expect(listbox).toHaveTextContent('Anggur');
    expect(listbox).not.toHaveTextContent('Apel');
    await user.keyboard('{Enter}');
    expect(onChange).toHaveBeenCalledWith('Anggur');
  });

  it('panah bawah/atas menggerakkan sorotan lalu Enter memilih', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithUI(<Combo options={options} onChange={onChange} />);
    const input = screen.getByRole('combobox');
    await user.click(input);
    await user.keyboard('{ArrowDown}{ArrowDown}{ArrowUp}{Enter}');
    expect(onChange).toHaveBeenCalledWith('Anggur');
  });

  it('Escape menutup daftar tanpa mengubah nilai', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithUI(<Combo options={options} onChange={onChange} />);
    const input = screen.getByRole('combobox');
    await user.click(input);
    await screen.findByRole('listbox');
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('listbox')).toBeNull();
    expect(onChange).not.toHaveBeenCalled();
  });

  it('editable={false}: input readOnly, klik membuka/menutup daftar', async () => {
    const user = userEvent.setup();
    renderWithUI(<Combo options={options} editable={false} />);
    const input = screen.getByRole('combobox');
    expect(input).toHaveAttribute('readonly');
    await user.click(input);
    expect(await screen.findByRole('listbox')).toBeInTheDocument();
    await user.click(input);
    expect(screen.queryByRole('listbox')).toBeNull();
  });

  it('menampilkan "Tidak ditemukan" untuk filter tanpa hasil', async () => {
    const user = userEvent.setup();
    renderWithUI(<Combo options={options} />);
    const input = screen.getByRole('combobox');
    await user.click(input);
    await user.type(input, 'zzz');
    expect(await screen.findByText('Tidak ditemukan')).toBeInTheDocument();
  });

  it('opsi objek {value,text} menampilkan text dan mengirim value', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithUI(<Combo options={[{ value: 'jkt', text: 'Jakarta' }, { value: 'bdg', text: 'Bandung' }]} onChange={onChange} />);
    const input = screen.getByRole('combobox');
    await user.click(input);
    await user.click(await screen.findByText('Bandung'));
    expect(onChange).toHaveBeenCalledWith('bdg');
    expect(input).toHaveValue('Bandung');
  });
});

describe('Calendar', () => {
  it('minggu dimulai Senin dan menampilkan nama bulan', () => {
    const { container } = renderWithUI(<Calendar value="2026-12-15" />);
    const dows = [...container.querySelectorAll('.dui-cal-dow')].map((x) => x.textContent);
    expect(dows).toEqual(DAYS);
    expect(dows[0]).toBe('Sn');
    expect(container.querySelector('.dui-cal-head span')).toHaveTextContent('Desember 2026');
    expect(MONTHS).toHaveLength(12);
  });

  it('navigasi bulan maju dan mundur', async () => {
    const user = userEvent.setup();
    const { container } = renderWithUI(<Calendar value="2026-12-15" />);
    await user.click(screen.getByRole('button', { name: 'Bulan berikutnya' }));
    expect(container.querySelector('.dui-cal-head span')).toHaveTextContent('Januari 2027');
    await user.click(screen.getByRole('button', { name: 'Bulan sebelumnya' }));
    await user.click(screen.getByRole('button', { name: 'Bulan sebelumnya' }));
    expect(container.querySelector('.dui-cal-head span')).toHaveTextContent('November 2026');
  });

  it('klik tanggal mengirim ISO lokal YYYY-MM-DD', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = renderWithUI(<Calendar value="2026-12-15" onChange={onChange} />);
    const day20 = [...container.querySelectorAll('.dui-cal-day')].find(
      (b) => b.textContent === '20' && !b.classList.contains('is-out'),
    );
    await user.click(day20);
    expect(onChange).toHaveBeenCalledWith('2026-12-20');
  });

  it('tanggal terpilih dan hari ini diberi kelas khusus; "Hari ini" memilih tanggal lokal', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = renderWithUI(<Calendar value="2026-12-15" onChange={onChange} />);
    expect(container.querySelector('.dui-cal-day.is-sel')).toHaveTextContent('15');
    expect(container.querySelector('.dui-cal-day.is-today')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Hari ini' }));
    const d = new Date();
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    expect(onChange).toHaveBeenCalledWith(iso);
  });
});

describe('DatePicker', () => {
  it('mengetik 31/12/2026 mengirim 2026-12-31 saat blur', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithUI(<DatePicker onChange={onChange} />);
    const input = document.querySelector('.dui-date input');
    await user.type(input, '31/12/2026');
    fireEvent.blur(input);
    expect(onChange).toHaveBeenCalledWith('2026-12-31');
  });

  it('tanggal mustahil 31/02/2026 ditolak (tidak jatuh ke Maret)', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithUI(<DatePicker defaultValue="2026-01-10" onChange={onChange} />);
    const input = document.querySelector('.dui-date input');
    await user.clear(input);
    await user.type(input, '31/02/2026');
    fireEvent.blur(input);
    expect(onChange).not.toHaveBeenCalledWith('2026-02-31');
    expect(onChange).not.toHaveBeenCalledWith('2026-03-03');
    // Nilai lama tampil kembali.
    await waitFor(() => expect(input).toHaveValue('10/01/2026'));
  });

  it('mengosongkan input mengirim null', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithUI(<DatePicker defaultValue="2026-06-15" onChange={onChange} />);
    const input = document.querySelector('.dui-date input');
    await user.clear(input);
    fireEvent.blur(input);
    expect(onChange).toHaveBeenCalledWith(null);
  });

  it('tombol kalender membuka popup dan pilihan tanggal mengisi nilai', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithUI(<DatePicker defaultValue="2026-12-10" onChange={onChange} />);
    await user.click(screen.getByRole('button', { name: 'Pilih tanggal' }));
    const cal = document.querySelector('.dui-datepop .dui-cal');
    expect(cal).toBeInTheDocument();
    expect(cal).toHaveTextContent('Desember 2026');
  });

  it('nilai terformat DD/MM/YYYY sesuai kontrak', () => {
    renderWithUI(<DatePicker value="2026-12-31" />);
    expect(document.querySelector('.dui-date input')).toHaveValue('31/12/2026');
  });
});
