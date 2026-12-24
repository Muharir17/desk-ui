import { describe, it, expect, vi } from 'vitest';
import { render, act } from '@testing-library/react';
import React from 'react';

// Potongan Dialog.jsx gagal dimuat: semua jalan harus jatuh ke window.*.
vi.mock('../../src/Dialog.jsx', async () => {
  throw new Error('potongan dialog gagal dimuat');
});

const { DeskUIProvider } = await import('../../src/Provider.jsx');
const { useDialog } = await import('../../src/Provider.jsx');

let api;
function Trigger() {
  api = useDialog();
  return <button onClick={() => api.alert('tes')}>tanya</button>;
}
const mount = () => render(<DeskUIProvider><Trigger /></DeskUIProvider>);
const flush = () => act(async () => { await Promise.resolve(); await Promise.resolve(); });

describe('Dialog: fallback bawaan saat potongan gagal dimuat', () => {
  it('alert/confirm/prompt jatuh ke window.* dan tetap resolve', async () => {
    window.alert = vi.fn();
    window.confirm = vi.fn(() => true);
    window.prompt = vi.fn(() => 'isi');
    mount();
    await flush(); // beri waktu impor gagal + flush kotak antre

    await expect(api.alert('halo')).resolves.toBe(true);
    expect(window.alert).toHaveBeenCalledWith('halo');
    await expect(api.confirm('yakin?')).resolves.toBe(true);
    expect(window.confirm).toHaveBeenCalledWith('yakin?');
    await expect(api.prompt('nama', { value: 'bawaan' })).resolves.toBe('isi');
    expect(window.prompt).toHaveBeenCalledWith('nama', 'bawaan');
  });

  it('kotak yang antre sebelum kegagalan tetap diselesaikan (tak pending)', async () => {
    window.confirm = vi.fn(() => false);
    mount();
    // Panggil sebelum kegagalan dimuat: kotak antre di state, lalu impor gagal.
    const pending = api.confirm('masih?');
    await flush();
    await expect(pending).resolves.toBe(false);
    expect(window.confirm).toHaveBeenCalledWith('masih?');
    // Tak ada kotak dialog yang tersangkut di lapisan.
    expect(document.querySelectorAll('.dui-modal').length).toBe(0);
  });

  it('prompt batal (null) dan dua confirm berurutan sama-sama jalan', async () => {
    window.confirm = vi.fn(() => true);
    window.prompt = vi.fn(() => null);
    mount();
    await flush();
    await expect(api.prompt('isian')).resolves.toBeNull();
    await expect(api.confirm('satu')).resolves.toBe(true);
    await expect(api.confirm('dua')).resolves.toBe(true);
    expect(window.confirm).toHaveBeenCalledTimes(2);
  });

  it('konfirmasi bertipe warning tetap meminta persetujuan dan memakai nilai tombol', async () => {
    window.alert = vi.fn();
    window.confirm = vi.fn(() => false);
    mount();
    await flush();
    await expect(api.confirm('Hapus?', { type: 'warning' })).resolves.toBe(false);
    expect(window.alert).not.toHaveBeenCalled();
    const buttons = [{ text: 'Hapus', value: 'delete', primary: true }, { text: 'Buang', value: 'discard' }];
    // Tombol Batal bawaan browser tidak boleh berarti "Buang".
    await expect(api.confirm('Hapus?', { buttons })).resolves.toBeUndefined();
    window.confirm = vi.fn(() => true);
    await expect(api.confirm('Hapus?', { buttons })).resolves.toBe('delete');
  });

  it('pilihan yang tidak bisa ditampilkan tidak pernah dianggap disetujui', async () => {
    window.confirm = vi.fn(() => true);
    window.alert = vi.fn();
    window.prompt = vi.fn(() => { throw new Error('tidak didukung'); });
    mount();
    await flush();
    await expect(api.confirm(<b>Hapus?</b>)).resolves.toBeUndefined();
    await expect(api.confirm('Hapus?', { buttons: [{ text: 'Hapus', value: 'delete' }, { text: 'Batal', value: null }] })).resolves.toBeNull();
    expect(window.confirm).not.toHaveBeenCalled();
    await expect(api.alert('Info', { buttons: undefined })).resolves.toBe(true);
    await expect(api.prompt('Nama')).resolves.toBeUndefined();
  });

  it('tidak membuka dialog bawaan setelah Provider dilepas', async () => {
    window.confirm = vi.fn(() => true);
    const { unmount } = mount();
    api.confirm('Hapus?');
    unmount();
    await flush();
    expect(window.confirm).not.toHaveBeenCalled();
  });
});
