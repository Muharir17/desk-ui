import { describe, it, expect, vi } from 'vitest';
import { fireEvent, renderHook, act } from '@testing-library/react';
import { cx, clamp, useControlled, walk, pad2, toISODate, parseISODate, startDrag } from '../../src/utils.js';

describe('cx', () => {
  it('menggabungkan nama kelas dan mengabaikan nilai falsy', () => {
    expect(cx('a', 'b')).toBe('a b');
    expect(cx('a', null, undefined, false, '', 'b')).toBe('a b');
  });
  it('meratakan array satu tingkat, mengabaikan falsy', () => {
    expect(cx(['a', 'b', false], 'c')).toBe('a b c');
    // flat() hanya satu tingkat: array di dalam array tetap utuh (ikut join).
    expect(cx(['a', ['b', false]], 'c')).toBe('a b,false c');
  });
  it('menghasilkan string kosong tanpa argumen', () => {
    expect(cx()).toBe('');
  });
});

describe('clamp', () => {
  it('membatasi nilai di dalam rentang', () => {
    expect(clamp(5, 0, 10)).toBe(5);
    expect(clamp(-3, 0, 10)).toBe(0);
    expect(clamp(99, 0, 10)).toBe(10);
  });
});

describe('pad2', () => {
  it('menambah nol di depan satu digit', () => {
    expect(pad2(3)).toBe('03');
    expect(pad2(12)).toBe('12');
  });
});

describe('toISODate / parseISODate', () => {
  it('membentuk YYYY-MM-DD dari Date lokal', () => {
    expect(toISODate(new Date(2026, 11, 5))).toBe('2026-12-05');
    expect(toISODate(new Date(2026, 0, 1))).toBe('2026-01-01');
  });
  it('mem-parse YYYY-MM-DD menjadi tanggal lokal, bukan UTC', () => {
    const d = parseISODate('2026-12-20');
    expect(d.getFullYear()).toBe(2026);
    expect(d.getMonth()).toBe(11);
    expect(d.getDate()).toBe(20);
    // Tanggal lokal: pulang-pergi harus stabil di semua zona waktu.
    expect(toISODate(d)).toBe('2026-12-20');
  });
  it('mengembalikan null untuk nilai kosong atau format salah', () => {
    expect(parseISODate(null)).toBeNull();
    expect(parseISODate('')).toBeNull();
    expect(parseISODate('20/12/2026')).toBeNull();
    expect(parseISODate('2026-2-3')).toBeNull();
  });
  it('meneruskan instance Date apa adanya', () => {
    const d = new Date(2026, 5, 15);
    expect(parseISODate(d)).toBe(d);
  });
});

describe('walk', () => {
  const data = [
    { id: 'a', items: [{ id: 'a1' }, { id: 'a2', items: [{ id: 'a2i' }] }] },
    { id: 'b' },
  ];
  it('menelusuri pohon depth-first dengan level dan induk', () => {
    const seen = [];
    walk(data, (n, level, parent) => seen.push([n.id, level, parent && parent.id]));
    expect(seen).toEqual([
      ['a', 0, null], ['a1', 1, 'a'], ['a2', 1, 'a'], ['a2i', 2, 'a2'], ['b', 0, null],
    ]);
  });
  it('aman untuk input kosong/null', () => {
    const fn = vi.fn();
    walk(null, fn);
    walk([], fn);
    expect(fn).not.toHaveBeenCalled();
  });
});

describe('useControlled', () => {
  it('uncontrolled: menyimpan nilai internal dari defaultValue', () => {
    const onChange = vi.fn();
    const { result } = renderHook(() => useControlled(undefined, 'awal', onChange));
    expect(result.current[0]).toBe('awal');
    act(() => result.current[1]('baru'));
    expect(result.current[0]).toBe('baru');
    expect(onChange).toHaveBeenCalledWith('baru');
  });
  it('controlled: nilai mengikuti prop dan tetap memanggil onChange', () => {
    const onChange = vi.fn();
    const { result, rerender } = renderHook(({ v }) => useControlled(v, 'x', onChange), { initialProps: { v: 'dari-props' } });
    act(() => result.current[1]('coba'));
    // Nilai tampil tetap dari props sampai induk memperbarui.
    expect(result.current[0]).toBe('dari-props');
    expect(onChange).toHaveBeenCalledWith('coba');
    rerender({ v: 'coba' });
    expect(result.current[0]).toBe('coba');
  });
  it('tanpa onChange tidak error', () => {
    const { result } = renderHook(() => useControlled(undefined, 1));
    act(() => result.current[1](2));
    expect(result.current[0]).toBe(2);
  });
});

describe('startDrag', () => {
  it('memanggil move dengan delta pointer dan end saat lepas', () => {
    const move = vi.fn();
    const end = vi.fn();
    const down = { clientX: 100, clientY: 50 };
    startDrag(down, move, end, 'col-resize');
    expect(document.body.style.userSelect).toBe('none');
    expect(document.body.style.cursor).toBe('col-resize');

    fireEvent(window, new MouseEvent('pointermove', { clientX: 130, clientY: 60 }));
    expect(move).toHaveBeenCalledWith(30, 10, expect.anything());

    fireEvent(window, new MouseEvent('pointerup', {}));
    expect(end).toHaveBeenCalledTimes(1);
    expect(document.body.style.cursor).toBe('');
    expect(document.body.style.userSelect).toBe('');

    // Listener sudah dilepas — gerakan berikutnya tidak memicu move lagi.
    fireEvent(window, new MouseEvent('pointermove', { clientX: 200, clientY: 200 }));
    expect(move).toHaveBeenCalledTimes(1);
  });
});
