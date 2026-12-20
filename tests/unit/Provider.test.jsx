import { describe, it, expect, vi } from 'vitest';
import { screen, fireEvent, waitFor, within, render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithUI } from '../setup.js';
import { useDeskUI, useDialog, useMessage, useContextMenu, THEMES } from '../../src/Provider.jsx';
import React from 'react';

function CtxProbe({ fn }) {
  const ui = useDeskUI();
  React.useEffect(() => { if (fn) fn(ui); }, [ui, fn]);
  return <span data-testid="probe">{ui ? ui.theme : 'null'}</span>;
}

function DialogProbe() {
  const dialog = useDialog();
  return (
    <button
      onClick={async () => {
        const ok = await dialog.confirm('Hapus baris ini?');
        window.__confirmResult = ok;
      }}
    >
      buka confirm
    </button>
  );
}

function MessageProbe() {
  const message = useMessage();
  return <button onClick={() => message({ text: 'Berhasil disimpan', type: 'success' })}>kirim pesan</button>;
}

function MenuProbe({ onPick }) {
  const menu = useContextMenu();
  return (
    <div
      data-testid="area"
      onContextMenu={(e) => menu(e, [
        { id: 'open', text: 'Buka' },
        { id: 'del', text: 'Hapus', disabled: true },
        '-',
        { id: 'ren', text: 'Ubah nama' },
      ], onPick)}
    >
      area konteks
    </div>
  );
}

describe('DeskUIProvider', () => {
  it('merender anak dan kelas tema default flat', () => {
    const { container } = renderWithUI(<CtxProbe />);
    const root = container.firstChild;
    expect(root).toHaveClass('dui');
    expect(root).toHaveClass('dui-theme-flat');
    expect(screen.getByTestId('probe')).toHaveTextContent('flat');
  });

  it('theme mengganti kelas akar', () => {
    const { container } = renderWithUI(<CtxProbe />, { providerProps: { theme: 'mac' } });
    expect(container.firstChild).toHaveClass('dui-theme-mac');
    expect(screen.getByTestId('probe')).toHaveTextContent('mac');
  });

  it('meneruskan className dan style ke elemen akar', () => {
    const { container } = renderWithUI(<CtxProbe />, { providerProps: { className: 'app-x', style: { height: 400 } } });
    expect(container.firstChild).toHaveClass('app-x');
    expect(container.firstChild).toHaveStyle({ height: '400px' });
  });

  it('mengekspor THEMES dengan 4 tema bawaan', () => {
    expect(THEMES.map((t) => t.id)).toEqual(['flat', 'flat-dark', 'classic', 'mac']);
  });

  it('useDeskUI bernilai null di luar provider', () => {
    let seen = 'belum';
    function Luar() {
      seen = useDeskUI();
      return null;
    }
    render(<Luar />);
    expect(seen).toBeNull();
  });
});

describe('useDialog', () => {
  it('confirm resolve true saat "Ya" dan false saat "Batal"', async () => {
    const user = userEvent.setup();
    renderWithUI(<DialogProbe />);

    await user.click(screen.getByText('buka confirm'));
    let dlg = await screen.findByRole('dialog');
    expect(within(dlg).getByText('Hapus baris ini?')).toBeInTheDocument();
    await user.click(within(dlg).getByRole('button', { name: 'Ya' }));
    await waitFor(() => expect(window.__confirmResult).toBe(true));

    await user.click(screen.getByText('buka confirm'));
    dlg = await screen.findByRole('dialog');
    await user.click(within(dlg).getByRole('button', { name: 'Batal' }));
    await waitFor(() => expect(window.__confirmResult).toBe(false));
  });

  it('confirm resolve false saat Escape (tombol non-primer)', async () => {
    const user = userEvent.setup();
    renderWithUI(<DialogProbe />);
    await user.click(screen.getByText('buka confirm'));
    await screen.findByRole('dialog');
    await user.keyboard('{Escape}');
    await waitFor(() => expect(window.__confirmResult).toBe(false));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('alert menampilkan satu tombol OK dan resolve true', async () => {
    const user = userEvent.setup();
    window.__alertResult = undefined;
    function AlertProbe() {
      const dialog = useDialog();
      return <button onClick={async () => { window.__alertResult = await dialog.alert('Perhatian'); }}>alert</button>;
    }
    renderWithUI(<AlertProbe />);
    await user.click(screen.getByText('alert'));
    const dlg = await screen.findByRole('dialog');
    expect(within(dlg).getByText('Perhatian')).toBeInTheDocument();
    await user.click(within(dlg).getByRole('button', { name: 'OK' }));
    await waitFor(() => expect(window.__alertResult).toBe(true));
  });

  it('prompt resolve teks masukan dan null saat batal', async () => {
    const user = userEvent.setup();
    window.__promptResult = 'belum';
    function PromptProbe() {
      const dialog = useDialog();
      return <button onClick={async () => { window.__promptResult = await dialog.prompt('Nama file?', { value: 'draf' }); }}>prompt</button>;
    }
    renderWithUI(<PromptProbe />);
    await user.click(screen.getByText('prompt'));
    const dlg = await screen.findByRole('dialog');
    const input = dlg.querySelector('input.dui-input');
    expect(input).toHaveValue('draf');
    await user.clear(input);
    await user.type(input, 'laporan-2026');
    await user.click(within(dlg).getByRole('button', { name: 'OK' }));
    await waitFor(() => expect(window.__promptResult).toBe('laporan-2026'));

    await user.click(screen.getByText('prompt'));
    const dlg2 = await screen.findByRole('dialog');
    await user.click(within(dlg2).getByRole('button', { name: 'Batal' }));
    await waitFor(() => expect(window.__promptResult).toBeNull());
  });
});

describe('useMessage', () => {
  it('menampilkan toast lalu menghilang setelah expire', async () => {
    const user = userEvent.setup();
    function Cepat() {
      const message = useMessage();
      return <button onClick={() => message({ text: 'tersimpan', expire: 40 })}>kirim</button>;
    }
    renderWithUI(<Cepat />);
    await user.click(screen.getByText('kirim'));
    expect(await screen.findByText('tersimpan')).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByText('tersimpan')).toBeNull(), { timeout: 3000 });
  });

  it('toast punya kelas tipe dan bisa ditutup manual', async () => {
    const user = userEvent.setup();
    const { container } = renderWithUI(<MessageProbe />);
    await user.click(screen.getByText('kirim pesan'));
    const toast = container.querySelector('.dui-toast');
    expect(toast).toHaveClass('is-success');
    await user.click(within(toast).getByRole('button', { name: 'Tutup' }));
    expect(container.querySelector('.dui-toast')).toBeNull();
  });
});

describe('useContextMenu', () => {
  it('membuka menu di posisi klik kanan, memilih item, dan menutup', async () => {
    const user = userEvent.setup();
    const onPick = vi.fn();
    renderWithUI(<MenuProbe onPick={onPick} />);
    fireEvent.contextMenu(screen.getByTestId('area'), { clientX: 50, clientY: 60 });
    const menu = await screen.findByRole('menu');
    expect(menu).toBeInTheDocument();

    // Item disabled tidak memicu onSelect.
    await user.click(screen.getByText('Hapus'));
    expect(onPick).not.toHaveBeenCalled();
    expect(screen.getByRole('menu')).toBeInTheDocument();

    await user.click(screen.getByText('Buka'));
    expect(onPick).toHaveBeenCalledWith('open', expect.objectContaining({ id: 'open' }));
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('Escape menutup menu konteks', async () => {
    const user = userEvent.setup();
    renderWithUI(<MenuProbe onPick={() => {}} />);
    fireEvent.contextMenu(screen.getByTestId('area'));
    await screen.findByRole('menu');
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('menu')).toBeNull();
  });
});
