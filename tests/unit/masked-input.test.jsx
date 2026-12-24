import React, { StrictMode, createRef, useState } from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { toHaveNoViolations } from 'vitest-axe/dist/matchers.js';
import { renderWithUI } from '../setup.js';
import { DeskUIProvider, Form, Field, Button, MaskedInput, CurrencyInput } from '../../src/index.js';

expect.extend({ toHaveNoViolations });

const auditAxe = (container) => axe(container, { rules: { 'color-contrast': { enabled: false } } });

describe('MaskedInput — preset dan pola kustom', () => {
  it('memformat NIK 16 digit dan melaporkan nilai mentah serta status complete', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithUI(<MaskedInput mask="nik" aria-label="NIK" onChange={onChange} />);
    const input = screen.getByRole('textbox', { name: 'NIK' });
    expect(input).toHaveAttribute('inputmode', 'numeric');

    await user.type(input, '11112222');
    expect(input).toHaveValue('1111 2222');
    expect(onChange).toHaveBeenLastCalledWith('11112222', { formatted: '1111 2222', complete: false });

    await user.type(input, '3333444499');
    expect(input).toHaveValue('1111 2222 3333 4444');
    expect(onChange).toHaveBeenLastCalledWith('1111222233334444', {
      formatted: '1111 2222 3333 4444',
      complete: true,
    });
  });

  it('mendukung NPWP format 15 digit lama dan 16 digit baru sebagai sama-sama lengkap', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithUI(<MaskedInput mask="npwp" aria-label="NPWP" onChange={onChange} />);
    const input = screen.getByRole('textbox', { name: 'NPWP' });
    expect(input).toHaveAttribute('inputmode', 'numeric');

    await user.type(input, '00111222344455');
    expect(input).toHaveValue('00.111.222.3-444.55');
    expect(onChange).toHaveBeenLastCalledWith('00111222344455', {
      formatted: '00.111.222.3-444.55',
      complete: false,
    });

    await user.type(input, '5');
    expect(input).toHaveValue('00.111.222.3-444.555');
    expect(onChange).toHaveBeenLastCalledWith('001112223444555', {
      formatted: '00.111.222.3-444.555',
      complete: true,
    });

    await user.type(input, '6');
    expect(input).toHaveValue('0011 1222 3444 5556');
    expect(onChange).toHaveBeenLastCalledWith('0011122234445556', {
      formatted: '0011 1222 3444 5556',
      complete: true,
    });

    await user.keyboard('{Backspace}');
    expect(input).toHaveValue('00.111.222.3-444.555');
    expect(onChange).toHaveBeenLastCalledWith('001112223444555', {
      formatted: '00.111.222.3-444.555',
      complete: true,
    });
  });

  it('menormalisasi telepon 08…, 628…, dan +628… ke nilai mentah berawalan 0 (lengkap 10–13 digit)', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithUI(<MaskedInput mask="phone" aria-label="Telepon" onChange={onChange} />);
    const input = screen.getByRole('textbox', { name: 'Telepon' });
    expect(input).toHaveAttribute('inputmode', 'tel');
    expect(input).toHaveAttribute('autocomplete', 'tel');

    await user.type(input, '+6281234567');
    expect(input).toHaveValue('0812-3456-7');
    expect(onChange).toHaveBeenLastCalledWith('081234567', { formatted: '0812-3456-7', complete: false });

    await user.type(input, '8');
    expect(input).toHaveValue('0812-3456-78');
    expect(onChange).toHaveBeenLastCalledWith('0812345678', { formatted: '0812-3456-78', complete: true });

    await user.type(input, '90199');
    expect(input).toHaveValue('0812-3456-78901');
    expect(onChange).toHaveBeenLastCalledWith('0812345678901', {
      formatted: '0812-3456-78901',
      complete: true,
    });

    await user.clear(input);
    await user.type(input, '6281234567890');
    expect(input).toHaveValue('0812-3456-7890');
    expect(onChange).toHaveBeenLastCalledWith('081234567890', {
      formatted: '0812-3456-7890',
      complete: true,
    });

    await user.clear(input);
    await user.type(input, '081200000000');
    expect(input).toHaveValue('0812-0000-0000');
    expect(onChange).toHaveBeenLastCalledWith('081200000000', {
      formatted: '0812-0000-0000',
      complete: true,
    });
  });

  it('mendukung pola mask kustom (9, A, *, dan literal)', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithUI(<MaskedInput mask="AA-9999-**" aria-label="Kode" onChange={onChange} />);
    const input = screen.getByRole('textbox', { name: 'Kode' });

    await user.type(input, '12DA9988X7!');
    expect(input).toHaveValue('DA-9988-X7');
    expect(onChange).toHaveBeenLastCalledWith('DA9988X7', { formatted: 'DA-9988-X7', complete: true });

    const { unmount } = renderWithUI(<MaskedInput mask="INV-AA/999X" aria-label="Faktur" defaultValue="AB123" />);
    expect(screen.getByRole('textbox', { name: 'Faktur' })).toHaveValue('INV-AB/123X');
    unmount();
  });

  it('menangani paste nomor telepon +62, NPWP 15 & 16 digit terformat, serta teks bercampur karakter tidak valid', async () => {
    const user = userEvent.setup();
    const onPhone = vi.fn();
    const onNpwp = vi.fn();
    const onCustom = vi.fn();

    renderWithUI(
      <div>
        <MaskedInput mask="phone" aria-label="HP" onChange={onPhone} />
        <MaskedInput mask="npwp" aria-label="NPWP" onChange={onNpwp} />
        <MaskedInput mask="INV-AA/999" aria-label="Faktur" onChange={onCustom} />
      </div>,
    );

    const hp = screen.getByRole('textbox', { name: 'HP' });
    await user.click(hp);
    await user.paste('+62 812-3456-7890');
    expect(hp).toHaveValue('0812-3456-7890');
    expect(onPhone).toHaveBeenLastCalledWith('081234567890', {
      formatted: '0812-3456-7890',
      complete: true,
    });

    const npwp = screen.getByRole('textbox', { name: 'NPWP' });
    await user.click(npwp);
    await user.paste('11.222.333.4-555.666');
    expect(npwp).toHaveValue('11.222.333.4-555.666');
    expect(onNpwp).toHaveBeenLastCalledWith('112223334555666', {
      formatted: '11.222.333.4-555.666',
      complete: true,
    });

    await user.clear(npwp);
    await user.paste('9999 8888 7777 6666');
    expect(npwp).toHaveValue('9999 8888 7777 6666');
    expect(onNpwp).toHaveBeenLastCalledWith('9999888877776666', {
      formatted: '9999 8888 7777 6666',
      complete: true,
    });

    const faktur = screen.getByRole('textbox', { name: 'Faktur' });
    await user.click(faktur);
    await user.paste('$$12ab--98765xyz');
    expect(faktur).toHaveValue('INV-ab/987');
    expect(onCustom).toHaveBeenLastCalledWith('ab987', { formatted: 'INV-ab/987', complete: true });
  });

  it('tidak memformat ulang selama komposisi IME berlangsung', () => {
    const onChange = vi.fn();
    renderWithUI(<MaskedInput mask="nik" aria-label="NIK" defaultValue="1111" onChange={onChange} />);
    const input = screen.getByRole('textbox', { name: 'NIK' });

    fireEvent.compositionStart(input);
    fireEvent.change(input, { target: { value: '1111abc22' } });
    expect(input).toHaveValue('1111abc22');
    expect(onChange).not.toHaveBeenCalled();

    fireEvent.compositionEnd(input, { target: { value: '1111abc22' } });
    expect(input).toHaveValue('1111 22');
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith('111122', { formatted: '1111 22', complete: false });
  });
});

describe('MaskedInput — posisi kursor, edit di tengah, dan pemisah', () => {
  it('menjaga posisi kursor logis saat menyisipkan, mengganti seleksi, dan menempel di tengah', async () => {
    const user = userEvent.setup();
    renderWithUI(<MaskedInput mask="nik" aria-label="NIK" defaultValue="11114444" />);
    const input = screen.getByRole('textbox', { name: 'NIK' });
    expect(input).toHaveValue('1111 4444');

    // Sisip satu digit tepat sebelum pemisah spasi: '1111| 4444' -> '1111 9|444 4'
    input.focus();
    input.setSelectionRange(4, 4);
    await user.keyboard('9');
    expect(input).toHaveValue('1111 9444 4');
    expect(input.selectionStart).toBe(6);

    // Ganti rentang seleksi yang melintasi pemisah: '111[1 94]44 4' -> '1118| 444'
    input.setSelectionRange(3, 7);
    await user.keyboard('8');
    expect(input).toHaveValue('1118 444');
    expect(input.selectionStart).toBe(4);

    // Paste teks terformat di tengah: '1118 |444' + '22-33' -> '1118 2233| 444'
    input.setSelectionRange(5, 5);
    await user.paste('22-33');
    expect(input).toHaveValue('1118 2233 444');
    expect(input.selectionStart).toBe(9);
  });

  it('Backspace dan Delete di samping pemisah menghapus karakter di seberang pemisah', async () => {
    const user = userEvent.setup();
    renderWithUI(<MaskedInput mask="npwp" aria-label="NPWP" defaultValue="112223334555666" />);
    const input = screen.getByRole('textbox', { name: 'NPWP' });
    expect(input).toHaveValue('11.222.333.4-555.666');

    // Kursor tepat sesudah '-' (indeks 13: '11.222.333.4-|555.666'), Backspace menghapus '4'
    input.focus();
    input.setSelectionRange(13, 13);
    await user.keyboard('{Backspace}');
    expect(input).toHaveValue('11.222.333.5-556.66');
    expect(input.selectionStart).toBe(10);

    // Kursor tepat sebelum '.' pertama (indeks 2: '11|.222.333.5-556.66'), Delete menghapus '2' pertama
    input.setSelectionRange(2, 2);
    await user.keyboard('{Delete}');
    expect(input).toHaveValue('11.223.335.5-566.6');
    expect(input.selectionStart).toBe(2);
  });

  it('mendukung controlled dan mengembalikan nilai serta kursor saat perubahan ditolak', async () => {
    const user = userEvent.setup();
    function RejectingNik() {
      const [val, setVal] = useState('11112222');
      return (
        <MaskedInput
          mask="nik"
          aria-label="NIK Terkunci"
          value={val}
          onChange={(next) => {
            if (!next.includes('9')) setVal(next);
          }}
        />
      );
    }
    renderWithUI(<RejectingNik />);
    const input = screen.getByRole('textbox', { name: 'NIK Terkunci' });
    expect(input).toHaveValue('1111 2222');

    // Perubahan diterima
    input.focus();
    input.setSelectionRange(2, 2);
    await user.keyboard('5');
    expect(input).toHaveValue('1151 1222 2');
    expect(input.selectionStart).toBe(3);

    // Perubahan ditolak (mengandung '9'): nilai dan kursor tetap di posisi 3
    await user.keyboard('9');
    expect(input).toHaveValue('1151 1222 2');
    expect(input.selectionStart).toBe(3);
  });
});

describe('CurrencyInput — locale, desimal, negatif, min/max, dan kursor', () => {
  it('memformat ribuan dan desimal sesuai locale Provider (id dan en) serta menampilkan prefix mata uang', () => {
    const { rerender, container } = render(
      <DeskUIProvider locale="id">
        <CurrencyInput aria-label="Nominal" value={1234567.89} decimals={2} />
      </DeskUIProvider>,
    );
    const input = screen.getByRole('textbox', { name: 'Nominal' });
    expect(container.textContent).toContain('IDR');
    expect(input).toHaveValue('1.234.567,89');
    expect(input).toHaveAttribute('inputmode', 'decimal');

    rerender(
      <DeskUIProvider locale="en">
        <CurrencyInput aria-label="Nominal" value={1234567.89} decimals={2} currency="USD" />
      </DeskUIProvider>,
    );
    expect(container.textContent).toContain('USD');
    expect(input).toHaveValue('1,234,567.89');
  });

  it('menangani ketikan, pengosongan (null), desimal saat mengetik vs blur, dan allowNegative', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { rerender } = renderWithUI(
      <CurrencyInput aria-label="Harga" decimals={2} onChange={onChange} />,
    );
    const input = screen.getByRole('textbox', { name: 'Harga' });

    // allowNegative default false: tanda '-' diabaikan
    await user.type(input, '-1250,5');
    expect(input).toHaveValue('1.250,5');
    expect(onChange).toHaveBeenLastCalledWith(1250.5);

    fireEvent.blur(input);
    expect(input).toHaveValue('1.250,50');

    await user.clear(input);
    expect(input).toHaveValue('');
    expect(onChange).toHaveBeenLastCalledWith(null);

    rerender(
      <DeskUIProvider>
        <CurrencyInput aria-label="Harga" decimals={2} allowNegative onChange={onChange} />
      </DeskUIProvider>,
    );
    await user.type(input, '-25000,05');
    expect(input).toHaveValue('-25.000,05');
    expect(onChange).toHaveBeenLastCalledWith(-25000.05);

    // Tanda '-' tunggal kembali kosong (null) saat blur, dan '-0' menghasilkan 0 (bukan -0)
    await user.clear(input);
    await user.type(input, '-');
    expect(input).toHaveValue('-');
    fireEvent.blur(input);
    expect(input).toHaveValue('');

    await user.type(input, '-0');
    expect(Object.is(onChange.mock.calls.at(-1)[0], 0)).toBe(true);
  });

  it('mendukung ketikan dan paste pada locale en serta komposisi IME pada CurrencyInput', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithUI(
      <CurrencyInput aria-label="Amount" currency="USD" decimals={2} allowNegative onChange={onChange} />,
      { providerProps: { locale: 'en' } },
    );
    const input = screen.getByRole('textbox', { name: 'Amount' });

    await user.click(input);
    await user.paste('USD -1,234,567.899');
    expect(input).toHaveValue('-1,234,567.899');
    expect(onChange).toHaveBeenLastCalledWith(-1234567.9);
    fireEvent.blur(input);
    expect(input).toHaveValue('-1,234,567.90');

    fireEvent.compositionStart(input);
    fireEvent.change(input, { target: { value: 'abc5000.25' } });
    expect(input).toHaveValue('abc5000.25');
    expect(onChange).toHaveBeenCalledTimes(1);

    fireEvent.compositionEnd(input, { target: { value: 'abc5000.25' } });
    expect(input).toHaveValue('5,000.25');
    expect(onChange).toHaveBeenLastCalledWith(5000.25);
  });

  it('menjepit nilai ke min dan max saat blur tetapi membiarkan input kosong tetap null', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithUI(<CurrencyInput aria-label="Anggaran" min={1000} max={50000} onChange={onChange} />);
    const input = screen.getByRole('textbox', { name: 'Anggaran' });
    expect(input).toHaveAttribute('inputmode', 'numeric');

    await user.type(input, '250');
    expect(onChange).toHaveBeenLastCalledWith(250);
    fireEvent.blur(input);
    expect(input).toHaveValue('1.000');
    expect(onChange).toHaveBeenLastCalledWith(1000);

    await user.clear(input);
    await user.type(input, '95000');
    fireEvent.blur(input);
    expect(input).toHaveValue('50.000');
    expect(onChange).toHaveBeenLastCalledWith(50000);

    await user.clear(input);
    fireEvent.blur(input);
    expect(input).toHaveValue('');
    expect(onChange).toHaveBeenLastCalledWith(null);
  });

  it('menjaga kursor logis saat edit tengah, paste, Backspace/Delete di pemisah ribuan, dan penolakan controlled', async () => {
    const user = userEvent.setup();
    renderWithUI(<CurrencyInput aria-label="Total" defaultValue={1234567} />);
    const input = screen.getByRole('textbox', { name: 'Total' });
    expect(input).toHaveValue('1.234.567');

    // Sisip di tengah: '1.2|34.567' + '9' -> '12.9|34.567' (indeks 4)
    input.focus();
    input.setSelectionRange(3, 3);
    await user.keyboard('9');
    expect(input).toHaveValue('12.934.567');
    expect(input.selectionStart).toBe(4);

    // Backspace tepat sesudah pemisah '.': '12.|934.567' (indeks 3) menghapus '2' -> '1|.934.567' (indeks 1)
    input.setSelectionRange(3, 3);
    await user.keyboard('{Backspace}');
    expect(input).toHaveValue('1.934.567');
    expect(input.selectionStart).toBe(1);

    // Delete tepat sebelum pemisah '.': '1|.934.567' (indeks 1) menghapus '9' -> '1|34.567' (indeks 1)
    await user.keyboard('{Delete}');
    expect(input).toHaveValue('134.567');
    expect(input.selectionStart).toBe(1);

    // Paste teks bercampur di tengah: '1|34.567' + 'Rp 88' -> '18.8|34.567' (indeks 4)
    await user.paste('Rp 88');
    expect(input).toHaveValue('18.834.567');
    expect(input.selectionStart).toBe(4);

    // Ganti seleksi '834' dengan satu digit: '18.[834].567' -> '189.|567' (indeks 3)
    input.setSelectionRange(3, 6);
    await user.keyboard('9');
    expect(input).toHaveValue('189.567');
    expect(input.selectionStart).toBe(3);
  });

  it('mengembalikan tampilan dan kursor saat perubahan controlled pada CurrencyInput ditolak', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithUI(<CurrencyInput aria-label=" Terkunci" value={1000} onChange={onChange} />);
    const input = screen.getByRole('textbox', { name: 'Terkunci' });
    expect(input).toHaveValue('1.000');

    input.focus();
    input.setSelectionRange(3, 3); // '1.0|00'
    await user.keyboard('5');
    expect(onChange).toHaveBeenCalledWith(10500);
    expect(input).toHaveValue('1.000');
    expect(input.selectionStart).toBe(3);
  });
});

describe('Integrasi Form, FormData, reset, disabled, Field validate, ref, dan axe', () => {
  it('mengirim nilai mentah lewat satu-satunya input bernama (hidden), menghormati disabled dan reset form', async () => {
    const user = userEvent.setup();
    let submitted = null;

    const { container, rerender } = renderWithUI(
      <Form onSubmit={(e) => { submitted = new FormData(e.currentTarget); }}>
        <MaskedInput mask="nik" name="nik" aria-label="NIK" defaultValue="1111222233334444" />
        <MaskedInput mask="phone" name="telepon" aria-label="Telepon" defaultValue="+62 812-3456-7890" />
        <CurrencyInput name="nominal" aria-label="Nominal" defaultValue={1500000} />
        <Button type="submit">Kirim</Button>
        <Button type="reset">Reset</Button>
      </Form>,
    );

    // Hanya input hidden yang memiliki atribut name
    expect(container.querySelectorAll('[name="nik"]')).toHaveLength(1);
    expect(container.querySelector('[name="nik"]')).toHaveAttribute('type', 'hidden');
    expect(container.querySelectorAll('[name="nominal"]')).toHaveLength(1);
    expect(container.querySelector('[name="nominal"]')).toHaveAttribute('type', 'hidden');

    await user.click(screen.getByRole('button', { name: 'Kirim' }));
    expect(submitted.get('nik')).toBe('1111222233334444');
    expect(submitted.get('telepon')).toBe('081234567890');
    expect(submitted.get('nominal')).toBe('1500000');

    // Ubah nilai lalu reset form
    const nikInput = screen.getByRole('textbox', { name: 'NIK' });
    const nomInput = screen.getByRole('textbox', { name: 'Nominal' });
    await user.clear(nikInput);
    await user.type(nikInput, '9999888877776666');
    await user.clear(nomInput);
    await user.type(nomInput, '250000');
    expect(nikInput).toHaveValue('9999 8888 7777 6666');
    expect(nomInput).toHaveValue('250.000');

    await user.click(screen.getByRole('button', { name: 'Reset' }));
    expect(nikInput).toHaveValue('1111 2222 3333 4444');
    expect(nomInput).toHaveValue('1.500.000');
    const afterReset = new FormData(container.querySelector('form'));
    expect(afterReset.get('nik')).toBe('1111222233334444');
    expect(afterReset.get('nominal')).toBe('1500000');

    // Kontrol disabled tidak masuk FormData
    rerender(
      <Form>
        <MaskedInput mask="nik" name="nik" aria-label="NIK" defaultValue="1111222233334444" disabled />
        <CurrencyInput name="nominal" aria-label="Nominal" defaultValue={1500000} disabled />
      </Form>,
    );
    const disabledData = new FormData(container.querySelector('form'));
    expect(disabledData.has('nik')).toBe(false);
    expect(disabledData.has('nominal')).toBe(false);
  });

  it('bekerja dengan Field control props, Field validate, forwardRef, dan lolos audit axe', async () => {
    const user = userEvent.setup();
    const nikRef = createRef();
    const curRef = createRef();
    const onSubmit = vi.fn((e) => new FormData(e.currentTarget));

    const { container } = renderWithUI(
      <Form onSubmit={onSubmit}>
        <Field
          label="NIK Pemohon"
          hint="16 digit sesuai format"
          validate={(values) => {
            if (String(values.get('nik') ?? '').length !== 16) return 'NIK harus 16 digit.';
          }}
        >
          {(control) => <MaskedInput {...control} ref={nikRef} mask="nik" name="nik" />}
        </Field>
        <Field
          label="Nilai Pengajuan"
          validate={(values) => {
            const n = Number(values.get('nilai'));
            if (!values.get('nilai') || n < 100000) return 'Minimal IDR 100.000.';
          }}
        >
          {(control) => <CurrencyInput {...control} ref={curRef} name="nilai" />}
        </Field>
        <Button type="submit">Simpan</Button>
      </Form>,
    );

    expect(nikRef.current).toBeInstanceOf(HTMLInputElement);
    expect(nikRef.current.type).toBe('text');
    expect(curRef.current).toBeInstanceOf(HTMLInputElement);
    expect(curRef.current.type).toBe('text');
    expect(await auditAxe(container)).toHaveNoViolations();

    // Submit awal gagal validasi
    await user.click(screen.getByRole('button', { name: 'Simpan' }));
    expect(onSubmit).not.toHaveBeenCalled();
    expect(nikRef.current).toHaveAttribute('aria-invalid', 'true');
    expect(nikRef.current).toHaveAccessibleDescription('NIK harus 16 digit.');
    expect(curRef.current).toHaveAttribute('aria-invalid', 'true');
    expect(curRef.current).toHaveAccessibleDescription(/Minimal IDR 100\.000\./);
    expect(curRef.current).toHaveAccessibleDescription(/IDR/);
    expect(await auditAxe(container)).toHaveNoViolations();

    // Isi dengan nilai fiktif valid lalu submit ulang
    await user.type(nikRef.current, '1111222233334444');
    await user.type(curRef.current, '250000');
    await user.click(screen.getByRole('button', { name: 'Simpan' }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
    const fd = onSubmit.mock.results[0].value;
    expect(fd.get('nik')).toBe('1111222233334444');
    expect(fd.get('nilai')).toBe('250000');
    expect(nikRef.current).not.toHaveAttribute('aria-invalid');
    expect(curRef.current).not.toHaveAttribute('aria-invalid');
  });
});

describe('Review — CurrencyInput: desimal, nol di depan, blur, min/max, dan hidden', () => {
  it('mengenali pemisah desimal locale saat mengetik meski decimals=0, membulatkan setengah menjauhi nol, dan memangkas digit berlebih saat blur', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithUI(<CurrencyInput aria-label="Nominal" decimals={0} onChange={onChange} />);
    const input = screen.getByRole('textbox', { name: 'Nominal' });

    await user.type(input, '1250,50');
    expect(input).toHaveValue('1.250,50');
    expect(onChange).toHaveBeenLastCalledWith(1251);

    fireEvent.blur(input);
    expect(input).toHaveValue('1.251');
  });

  it('membedakan pemisah ribuan dan desimal pada paste locale id', async () => {
    const user = userEvent.setup();
    const onZero = vi.fn();
    const onTwo = vi.fn();
    renderWithUI(
      <div>
        <CurrencyInput aria-label="Nol" decimals={0} onChange={onZero} />
        <CurrencyInput aria-label="Dua" decimals={2} onChange={onTwo} />
      </div>,
    );

    const nol = screen.getByRole('textbox', { name: 'Nol' });
    await user.click(nol);
    await user.paste('Rp 1.250.000,00');
    expect(onZero).toHaveBeenLastCalledWith(1250000);

    const dua = screen.getByRole('textbox', { name: 'Dua' });
    await user.click(dua);
    await user.paste('1500000.50');
    expect(onTwo).toHaveBeenLastCalledWith(1500000.5);

    await user.clear(dua);
    await user.paste('1.5');
    expect(onTwo).toHaveBeenLastCalledWith(1.5);

    await user.clear(dua);
    await user.paste('1.500');
    expect(onTwo).toHaveBeenLastCalledWith(1500);
  });

  it('membedakan pemisah ribuan dan desimal pada paste locale en', async () => {
    const user = userEvent.setup();
    const onZero = vi.fn();
    const onTwo = vi.fn();
    renderWithUI(
      <div>
        <CurrencyInput aria-label="Zero" decimals={0} onChange={onZero} />
        <CurrencyInput aria-label="Two" decimals={2} onChange={onTwo} />
      </div>,
      { providerProps: { locale: 'en' } },
    );

    const zero = screen.getByRole('textbox', { name: 'Zero' });
    await user.click(zero);
    await user.paste('1,250.75');
    expect(onZero).toHaveBeenLastCalledWith(1251);

    const two = screen.getByRole('textbox', { name: 'Two' });
    await user.click(two);
    await user.paste('1,500');
    expect(onTwo).toHaveBeenLastCalledWith(1500);

    await user.clear(two);
    await user.paste('1.500');
    expect(onTwo).toHaveBeenLastCalledWith(1.5);
  });

  it('menyimpan nol di depan dalam draft sehingga mengganti digit pertama jutaan tidak membuang digit lain', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithUI(<CurrencyInput aria-label="Nominal" defaultValue={1000000} onChange={onChange} />);
    const input = screen.getByRole('textbox', { name: 'Nominal' });
    expect(input).toHaveValue('1.000.000');

    input.focus();
    input.setSelectionRange(1, 1);
    await user.keyboard('{Backspace}');
    expect(input).toHaveValue('000.000');

    await user.keyboard('2');
    expect(input).toHaveValue('2.000.000');
    expect(onChange).toHaveBeenLastCalledWith(2000000);

    fireEvent.blur(input);
    expect(input).toHaveValue('2.000.000');
  });

  it('blur tanpa edit tidak memanggil onChange atau mengubah nilai, juga untuk readOnly dan disabled', async () => {
    const onChange = vi.fn();
    const { unmount } = renderWithUI(
      <CurrencyInput aria-label="Terkontrol" value={250} min={1000} onChange={onChange} />,
    );
    const input = screen.getByRole('textbox', { name: 'Terkontrol' });
    input.focus();
    fireEvent.blur(input);
    expect(onChange).not.toHaveBeenCalled();
    expect(input).toHaveValue('250');
    unmount();

    const onReadonly = vi.fn();
    const { unmount: unmountRo } = renderWithUI(
      <CurrencyInput aria-label="Bacaan" defaultValue={250} min={1000} readOnly onChange={onReadonly} />,
    );
    const ro = screen.getByRole('textbox', { name: 'Bacaan' });
    ro.focus();
    fireEvent.blur(ro);
    expect(onReadonly).not.toHaveBeenCalled();
    expect(ro).toHaveValue('250');
    unmountRo();

    const onDisabled = vi.fn();
    renderWithUI(
      <CurrencyInput aria-label="Mati" defaultValue={250} min={1000} disabled onChange={onDisabled} />,
    );
    const off = screen.getByRole('textbox', { name: 'Mati' });
    fireEvent.blur(off);
    expect(onDisabled).not.toHaveBeenCalled();
    expect(off).toHaveValue('250');
  });

  it('tampilan dan nilai hidden menunjukkan angka yang sama pada presisi yang sama', () => {
    const { container } = renderWithUI(
      <CurrencyInput aria-label="Nominal" name="nominal" value={1234.56} decimals={0} onChange={() => {}} />,
    );
    expect(screen.getByRole('textbox', { name: 'Nominal' })).toHaveValue('1.235');
    expect(container.querySelector('[name="nominal"]').value).toBe('1235');
  });

  it('min/max berlaku saat Enter sebelum FormData dibaca', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = renderWithUI(
      <Form>
        <CurrencyInput aria-label="Anggaran" name="anggaran" min={1000} onChange={onChange} />
      </Form>,
    );
    const input = screen.getByRole('textbox', { name: 'Anggaran' });
    await user.type(input, '250');
    expect(container.querySelector('[name="anggaran"]').value).toBe('250');

    await user.keyboard('{Enter}');
    expect(onChange).toHaveBeenLastCalledWith(1000);
    expect(new FormData(container.querySelector('form')).get('anggaran')).toBe('1000');
  });

  it('pembulatan clamp masuk: max=10.5 decimals=0 menghasilkan 10 dan min=10.5 menghasilkan 11', async () => {
    const user = userEvent.setup();
    const onMax = vi.fn();
    const { unmount } = renderWithUI(
      <CurrencyInput aria-label="Maks" max={10.5} decimals={0} onChange={onMax} />,
    );
    const maks = screen.getByRole('textbox', { name: 'Maks' });
    await user.type(maks, '200');
    fireEvent.blur(maks);
    expect(onMax).toHaveBeenLastCalledWith(10);
    expect(maks).toHaveValue('10');
    unmount();

    const onMin = vi.fn();
    renderWithUI(<CurrencyInput aria-label="Minim" min={10.5} decimals={0} onChange={onMin} />);
    const minim = screen.getByRole('textbox', { name: 'Minim' });
    await user.type(minim, '5');
    fireEvent.blur(minim);
    expect(onMin).toHaveBeenLastCalledWith(11);
    expect(minim).toHaveValue('11');
  });

  it('tidak menjepit selama mengetik', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithUI(<CurrencyInput aria-label="Nominal" min={1000} max={5000} onChange={onChange} />);
    const input = screen.getByRole('textbox', { name: 'Nominal' });
    await user.type(input, '250');
    expect(onChange).toHaveBeenLastCalledWith(250);
    expect(input).toHaveValue('250');
  });

  it('nilai hidden tidak pernah memakai notasi eksponen', () => {
    const { container } = renderWithUI(
      <CurrencyInput aria-label="Besar" name="besar" value={1e21} onChange={() => {}} />,
    );
    const hidden = container.querySelector('[name="besar"]');
    expect(hidden.value).toBe('1000000000000000000000');
    expect(hidden.value).not.toMatch(/e/i);
  });

  it('memakai inputMode yang bisa mengetik minus saat allowNegative', () => {
    renderWithUI(<CurrencyInput aria-label="Negatif" allowNegative />);
    expect(screen.getByRole('textbox', { name: 'Negatif' })).toHaveAttribute('inputmode', 'text');
  });

  it('mengumumkan mata uang lewat aria-describedby yang digabung dengan milik Field', () => {
    renderWithUI(
      <Form>
        <Field label="Harga" hint="Isi nominal">
          {(control) => <CurrencyInput {...control} currency="IDR" name="harga" />}
        </Field>
      </Form>,
    );
    const input = screen.getByRole('textbox', { name: 'Harga' });
    const describedby = input.getAttribute('aria-describedby') || '';
    expect(describedby.split(/\s+/).length).toBeGreaterThanOrEqual(2);
    expect(input).toHaveAccessibleDescription(/IDR/);
    expect(input).toHaveAccessibleDescription(/Isi nominal/);
  });
});

describe('Review — MaskedInput: penghapusan, telepon, literal, dan perubahan mask', () => {
  it('menolak penghapusan internal yang membuat sisa karakter tidak cocok dengan pola (AA-999)', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithUI(<MaskedInput mask="AA-999" aria-label="Kode" defaultValue="AB123" onChange={onChange} />);
    const input = screen.getByRole('textbox', { name: 'Kode' });
    expect(input).toHaveValue('AB-123');

    input.focus();
    input.setSelectionRange(2, 2);
    await user.keyboard('{Backspace}');
    expect(input).toHaveValue('AB-123');
    expect(input.selectionStart).toBe(2);
    expect(onChange).not.toHaveBeenCalled();

    // Penghapusan digit yang tetap cocok dengan pola tetap berjalan
    input.setSelectionRange(6, 6);
    await user.keyboard('{Backspace}');
    expect(input).toHaveValue('AB-12');
    expect(onChange).toHaveBeenLastCalledWith('AB12', { formatted: 'AB-12', complete: false });
  });

  it('telepon: nomor telanjur berawalan 8 mendapatkan awalan 0 dan lengkap hanya jika berawalan 0', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithUI(<MaskedInput mask="phone" aria-label="HP" onChange={onChange} />);
    const input = screen.getByRole('textbox', { name: 'HP' });

    await user.type(input, '8123456789');
    expect(onChange).toHaveBeenLastCalledWith('08123456789', {
      formatted: '0812-3456-789',
      complete: true,
    });
  });

  it('telepon: +62 0812… dan 62 0812… menghasilkan 0812… bukan 00812…', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithUI(<MaskedInput mask="phone" aria-label="HP" onChange={onChange} />);
    const input = screen.getByRole('textbox', { name: 'HP' });

    await user.click(input);
    await user.paste('+62 0812-3456-7890');
    expect(onChange).toHaveBeenLastCalledWith('081234567890', {
      formatted: '0812-3456-7890',
      complete: true,
    });

    await user.clear(input);
    await user.paste('62 0812 3456 7890');
    expect(onChange).toHaveBeenLastCalledWith('081234567890', {
      formatted: '0812-3456-7890',
      complete: true,
    });
  });

  it('telepon: +1 415 555 2671 tidak lengkap dan tidak diubah menjadi nomor Indonesia', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithUI(<MaskedInput mask="phone" aria-label="HP" onChange={onChange} />);
    const input = screen.getByRole('textbox', { name: 'HP' });

    await user.click(input);
    await user.paste('+1 415 555 2671');
    expect(onChange).toHaveBeenLastCalledWith('14155552671', {
      formatted: '1415-5552-671',
      complete: false,
    });
  });

  it('konversi 62 ke 0 tidak berlaku sebagai efek samping penghapusan', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithUI(<MaskedInput mask="phone" aria-label="HP" onChange={onChange} />);
    const input = screen.getByRole('textbox', { name: 'HP' });

    await user.click(input);
    await user.paste('0623123456');
    expect(onChange).toHaveBeenLastCalledWith('0623123456', {
      formatted: '0623-1234-56',
      complete: true,
    });

    input.setSelectionRange(1, 1);
    await user.keyboard('{Backspace}');
    expect(onChange).toHaveBeenLastCalledWith('623123456', {
      formatted: '6231-2345-6',
      complete: false,
    });
  });

  it('mask dengan literal digit menempatkan literal berdasarkan posisi dan tidak menguraikan nilai mentah sebagai teks terformat', () => {
    const onChange = vi.fn();
    const { container } = renderWithUI(
      <MaskedInput mask="99099" name="kode" aria-label="Kode" defaultValue="1203" onChange={onChange} />,
    );
    const input = screen.getByRole('textbox', { name: 'Kode' });
    expect(input).toHaveValue('12003');
    expect(container.querySelector('[name="kode"]').value).toBe('1203');
  });

  it('literal +62 pada mask kustom tidak terserap ke nilai mentah saat mengetik di posisi Home', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithUI(<MaskedInput mask="+62 999-999" aria-label="Seluler" defaultValue="81234" onChange={onChange} />);
    const input = screen.getByRole('textbox', { name: 'Seluler' });
    expect(input).toHaveValue('+62 812-34');

    input.focus();
    input.setSelectionRange(0, 0);
    await user.keyboard('9');
    expect(onChange).toHaveBeenLastCalledWith('981234', { formatted: '+62 981-234', complete: true });
    expect(input).toHaveValue('+62 981-234');
  });

  it('field tak terkontrol menormalisasi ulang nilai mentah saat mask berubah', () => {
    const { container, rerender } = renderWithUI(
      <MaskedInput mask="AA-99" name="kode" aria-label="Kode" defaultValue="AB12" />,
    );
    const input = screen.getByRole('textbox', { name: 'Kode' });
    expect(input).toHaveValue('AB-12');
    expect(container.querySelector('[name="kode"]').value).toBe('AB12');

    rerender(
      <DeskUIProvider>
        <MaskedInput mask="99-99" name="kode" aria-label="Kode" defaultValue="AB12" />
      </DeskUIProvider>,
    );
    expect(input).toHaveValue('12');
    expect(container.querySelector('[name="kode"]').value).toBe('12');
  });

  it('CurrencyInput menormalisasi ulang nilai saat decimals atau locale berubah dengan nilai terisi', () => {
    const onChange = vi.fn();
    const { container, rerender } = renderWithUI(
      <CurrencyInput aria-label="Nominal" name="nominal" defaultValue={1234.56} decimals={2} onChange={onChange} />,
    );
    const input = screen.getByRole('textbox', { name: 'Nominal' });
    expect(input).toHaveValue('1.234,56');
    expect(container.querySelector('[name="nominal"]').value).toBe('1234.56');

    rerender(
      <DeskUIProvider>
        <CurrencyInput aria-label="Nominal" name="nominal" defaultValue={1234.56} decimals={0} onChange={onChange} />
      </DeskUIProvider>,
    );
    expect(input).toHaveValue('1.235');
    expect(container.querySelector('[name="nominal"]').value).toBe('1235');
    expect(onChange).not.toHaveBeenCalled();

    rerender(
      <DeskUIProvider locale="en">
        <CurrencyInput aria-label="Nominal" name="nominal" defaultValue={1234.56} decimals={0} onChange={onChange} />
      </DeskUIProvider>,
    );
    expect(input).toHaveValue('1,235');
    expect(container.querySelector('[name="nominal"]').value).toBe('1235');
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe('Review — perilaku bersama: form, reset, ref, dan validasi', () => {
  it('meneruskan atribut form ke input hidden sehingga nilai ikut FormData form luar', () => {
    const { container } = renderWithUI(
      <div>
        <form id="form-luar" />
        <MaskedInput mask="nik" name="nik" form="form-luar" defaultValue="1111222233334444" />
        <CurrencyInput name="nominal" form="form-luar" defaultValue={2500} />
      </div>,
    );
    const data = new FormData(container.querySelector('#form-luar'));
    expect(data.get('nik')).toBe('1111222233334444');
    expect(data.get('nominal')).toBe('2500');
  });

  it('reset form yang dibatalkan preventDefault tidak mengatur ulang field, termasuk listener yang berjalan setelahnya', async () => {
    const user = userEvent.setup();
    const { container } = renderWithUI(
      <form
        onReset={(e) => {
          e.preventDefault();
        }}
      >
        <MaskedInput mask="nik" name="nik" aria-label="NIK" defaultValue="1111222233334444" />
        <CurrencyInput name="nominal" aria-label="Nominal" defaultValue={1500000} />
      </form>,
    );
    const form = container.querySelector('form');
    const nik = screen.getByRole('textbox', { name: 'NIK' });
    const nominal = screen.getByRole('textbox', { name: 'Nominal' });

    await user.clear(nik);
    await user.type(nik, '9999888877776666');
    await user.clear(nominal);
    await user.type(nominal, '250000');
    expect(nik).toHaveValue('9999 8888 7777 6666');

    form.reset();
    await new Promise((resolve) => { setTimeout(resolve, 0); });
    expect(nik).toHaveValue('9999 8888 7777 6666');
    expect(nominal).toHaveValue('250.000');
    const data = new FormData(form);
    expect(data.get('nik')).toBe('9999888877776666');
    expect(data.get('nominal')).toBe('250000');
  });

  it('reset form yang tidak dibatalkan mengembalikan nilai awal', async () => {
    const user = userEvent.setup();
    const { container } = renderWithUI(
      <form>
        <MaskedInput mask="nik" name="nik" aria-label="NIK" defaultValue="1111222233334444" />
      </form>,
    );
    const form = container.querySelector('form');
    const nik = screen.getByRole('textbox', { name: 'NIK' });
    await user.clear(nik);
    await user.type(nik, '9999888877776666');
    expect(nik).toHaveValue('9999 8888 7777 6666');

    form.reset();
    await new Promise((resolve) => { setTimeout(resolve, 0); });
    expect(nik).toHaveValue('1111 2222 3333 4444');
    expect(new FormData(form).get('nik')).toBe('1111222233334444');
  });

  it('reset pada field controlled menampilkan nilai controlled terkini', async () => {
    const user = userEvent.setup();
    function ControlledForm() {
      const [val, setVal] = useState('111122223333');
      return (
        <form>
          <MaskedInput mask="nik" name="nik" aria-label="NIK" value={val} onChange={setVal} />
        </form>
      );
    }
    const { container } = renderWithUI(<ControlledForm />);
    const form = container.querySelector('form');
    const nik = screen.getByRole('textbox', { name: 'NIK' });

    await user.type(nik, '4444');
    expect(nik).toHaveValue('1111 2222 3333 4444');

    form.reset();
    await new Promise((resolve) => { setTimeout(resolve, 0); });
    expect(nik).toHaveValue('1111 2222 3333 4444');
    expect(new FormData(form).get('nik')).toBe('1111222233334444');
  });

  it('ref callback berjalan tanpa peringatan dan meneruskan fungsi cleanup ala React 19', () => {
    const errors = [];
    const error = vi.spyOn(console, 'error').mockImplementation((message) => errors.push(String(message)));
    try {
      const cleanupFn = vi.fn();
      const refFn = vi.fn(() => cleanupFn);
      const { unmount } = renderWithUI(<MaskedInput mask="nik" aria-label="NIK" ref={refFn} />);
      expect(refFn).toHaveBeenCalledWith(expect.any(HTMLInputElement));
      unmount();
      expect(cleanupFn).toHaveBeenCalledTimes(1);
      expect(errors).toEqual([]);
    } finally {
      error.mockRestore();
    }
  });

  it('menangani event input deleteContentBackward/Forward tanpa keydown (keyboard virtual)', () => {
    const onMask = vi.fn();
    const onCur = vi.fn();
    renderWithUI(
      <div>
        <MaskedInput mask="nik" aria-label="NIK" defaultValue="11112222" onChange={onMask} />
        <CurrencyInput aria-label="Nominal" defaultValue={1234} onChange={onCur} />
      </div>,
    );
    const nik = screen.getByRole('textbox', { name: 'NIK' });
    expect(nik).toHaveValue('1111 2222');
    nik.focus();
    fireEvent.input(nik, { target: { value: '11112222', selectionStart: 3 }, inputType: 'deleteContentBackward' });
    expect(nik).toHaveValue('1112 222');
    expect(onMask).toHaveBeenLastCalledWith('1112222', { formatted: '1112 222', complete: false });

    const nominal = screen.getByRole('textbox', { name: 'Nominal' });
    expect(nominal).toHaveValue('1.234');
    nominal.focus();
    fireEvent.input(nominal, { target: { value: '1234', selectionStart: 1 }, inputType: 'deleteContentBackward' });
    expect(nominal).toHaveValue('234');
    expect(onCur).toHaveBeenLastCalledWith(234);

    fireEvent.input(nominal, { target: { value: '23', selectionStart: 1 }, inputType: 'deleteContentForward' });
    expect(nominal).toHaveValue('23');
    expect(onCur).toHaveBeenLastCalledWith(23);
  });

  it('bekerja di dalam StrictMode tanpa peringatan', async () => {
    const errors = [];
    const error = vi.spyOn(console, 'error').mockImplementation((message) => errors.push(String(message)));
    try {
      const user = userEvent.setup();
      const onChange = vi.fn();
      renderWithUI(
        <StrictMode>
          <MaskedInput mask="nik" aria-label="NIK" onChange={onChange} />
          <CurrencyInput aria-label="Nominal" onChange={onChange} />
        </StrictMode>,
      );
      const nik = screen.getByRole('textbox', { name: 'NIK' });
      await user.type(nik, '1111');
      expect(nik).toHaveValue('1111');
      const nominal = screen.getByRole('textbox', { name: 'Nominal' });
      await user.type(nominal, '1500');
      expect(nominal).toHaveValue('1.500');
      expect(errors.filter((m) => !m.includes('useLayoutEffect'))).toEqual([]);
    } finally {
      error.mockRestore();
    }
  });

  it('field required kosong memblokir validasi native form sampai diisi', async () => {
    const user = userEvent.setup();
    const { container } = renderWithUI(
      <form>
        <MaskedInput mask="nik" name="nik" aria-label="NIK" required />
        <CurrencyInput name="nominal" aria-label="Nominal" required />
      </form>,
    );
    const form = container.querySelector('form');
    expect(form.checkValidity()).toBe(false);

    const nik = screen.getByRole('textbox', { name: 'NIK' });
    const nominal = screen.getByRole('textbox', { name: 'Nominal' });
    await user.type(nik, '1111222233334444');
    expect(form.checkValidity()).toBe(false);
    await user.type(nominal, '1500');
    expect(form.checkValidity()).toBe(true);
  });
});

describe('SSR dan hydration', () => {
  it('merender markup server deterministik dan hydration tanpa warning sebelum input tetap bisa diedit', async () => {
    const errors = [];
    const error = vi.spyOn(console, 'error').mockImplementation((message) => errors.push(String(message)));
    const app = (
      <DeskUIProvider locale="id">
        <form>
          <MaskedInput mask="nik" name="nik" aria-label="NIK SSR" defaultValue="123456789012" />
          <MaskedInput mask="phone" name="telepon" aria-label="Telepon SSR" defaultValue="+62 812-0000-0000" />
          <CurrencyInput name="nominal" aria-label="Nominal SSR" defaultValue={1250000} />
        </form>
      </DeskUIProvider>
    );
    const container = document.createElement('div');
    document.body.appendChild(container);
    try {
      const html = renderToString(app);
      expect(html).toContain('value="1234 5678 9012"');
      expect(html).toContain('name="nik" value="123456789012"');
      expect(html).toContain('value="0812-0000-0000"');
      expect(html).toContain('name="telepon" value="081200000000"');
      expect(html).toContain('value="1.250.000"');
      expect(html).toContain('name="nominal" value="1250000"');
      expect(renderToString(app)).toBe(html);

      container.innerHTML = html;
      render(app, { container, hydrate: true });
      // renderToString di dalam jsdom memicu peringatan useLayoutEffect tiruan;
      // lingkungan server asli diuji pada ssr-contract tanpa window.
      expect(errors.filter((message) => !message.includes('useLayoutEffect does nothing on the server'))).toEqual([]);
      const nik = screen.getByRole('textbox', { name: 'NIK SSR' });
      expect(nik).toHaveValue('1234 5678 9012');
      const user = userEvent.setup();
      await user.type(nik, '3456');
      expect(nik).toHaveValue('1234 5678 9012 3456');
      expect(new FormData(container.querySelector('form')).get('nik')).toBe('1234567890123456');
    } finally {
      error.mockRestore();
      container.remove();
    }
  });
});


it.each([
  [{ min: 1.1 }, '1', 1.1], [{ max: 0.29 }, '9', 0.29], [{ min: 1.115 }, '1', 1.12], [{ max: 1.115 }, '9', 1.11], [{ min: -1.1, allowNegative: true }, '-5', -1.1],
])('batas pecahan %j tidak bergeser karena floating point', async (bounds, typed, expected) => {
  const user = userEvent.setup();
  const change = vi.fn();
  renderWithUI(<CurrencyInput aria-label="Nominal" decimals={2} onChange={change} {...bounds} />);
  await user.type(screen.getByLabelText('Nominal'), typed);
  await user.tab();
  expect(change).toHaveBeenLastCalledWith(expected);
});
