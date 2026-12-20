import { describe, it, expect, vi } from 'vitest';
import { screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithUI } from '../setup.js';
import { Pagination } from '../../src/Pagination.jsx';
import React from 'react';

describe('Pagination', () => {
  it('menghitung jumlah halaman dan menandai halaman aktif', () => {
    renderWithUI(<Pagination total={95} pageSize={10} />);
    // ceil(95/10) = 10 halaman; jendela nomor dibatasi 5.
    expect(screen.getByRole('navigation', { name: 'Halaman' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '1' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('button', { name: '5' })).toBeInTheDocument();
    expect(screen.getAllByText('…')).not.toHaveLength(0);
  });

  it('menampilkan info rentang "1–10 dari N" dengan format id-ID', () => {
    renderWithUI(<Pagination total={1234} pageSize={10} />);
    expect(screen.getByText('1–10 dari 1.234')).toBeInTheDocument();
  });

  it('navigasi pertama/sebelumnya/berikutnya/terakhir', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithUI(<Pagination total={100} pageSize={10} onChange={onChange} />);

    await user.click(screen.getByRole('button', { name: 'Berikutnya' }));
    expect(onChange).toHaveBeenLastCalledWith(1);
    await user.click(screen.getByRole('button', { name: 'Halaman terakhir' }));
    expect(onChange).toHaveBeenLastCalledWith(9);
    await user.click(screen.getByRole('button', { name: 'Sebelumnya' }));
    expect(onChange).toHaveBeenLastCalledWith(8);
    await user.click(screen.getByRole('button', { name: 'Halaman pertama' }));
    expect(onChange).toHaveBeenLastCalledWith(0);
  });

  it('tombol tepi dinonaktifkan di halaman pertama/terakhir', () => {
    const { unmount } = renderWithUI(<Pagination total={30} pageSize={10} defaultPage={0} />);
    expect(screen.getByRole('button', { name: 'Halaman pertama' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Sebelumnya' })).toBeDisabled();
    unmount();
    renderWithUI(<Pagination total={30} pageSize={10} defaultPage={2} />);
    expect(screen.getByRole('button', { name: 'Berikutnya' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Halaman terakhir' })).toBeDisabled();
  });

  it('klik nomor halaman langsung lompat', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithUI(<Pagination total={100} pageSize={10} onChange={onChange} />);
    await user.click(screen.getByRole('button', { name: '4' }));
    expect(onChange).toHaveBeenCalledWith(3);
  });

  it('page di luar rentang dijepit ke halaman terakhir', () => {
    renderWithUI(<Pagination total={30} pageSize={10} page={99} onChange={() => {}} />);
    expect(screen.getByRole('button', { name: '3' })).toHaveAttribute('aria-current', 'page');
  });

  it('pilihan ukuran halaman memanggil onPageSizeChange dan kembali ke halaman 1', () => {
    const onPageSizeChange = vi.fn();
    const onChange = vi.fn();
    renderWithUI(<Pagination total={100} pageSize={10} defaultPage={2} onChange={onChange} onPageSizeChange={onPageSizeChange} pageSizes={[10, 25, 50]} />);
    fireEvent.change(screen.getByLabelText('Baris per halaman'), { target: { value: '25' } });
    expect(onPageSizeChange).toHaveBeenCalledWith(25);
    expect(onChange).toHaveBeenCalledWith(0);
  });

  it('total 0 menampilkan rentang kosong', () => {
    renderWithUI(<Pagination total={0} pageSize={10} />);
    expect(screen.getByText('0–0 dari 0')).toBeInTheDocument();
  });
});
