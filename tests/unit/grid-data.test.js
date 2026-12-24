import { describe, it, expect } from 'vitest';
import { aggregate, gridToCSV } from '../../src/Grid.jsx';

// matchFilter sengaja tetap internal — perilakunya diuji end-to-end
// lewat filter header Grid di Grid.test.jsx, bukan diekspor.

describe('aggregate', () => {
  const rows = [{ id: 1, n: 10 }, { id: 2, n: 20 }, { id: 3, n: 30 }];
  it('sum / avg / min / max / count', () => {
    expect(aggregate({ id: 'n', summary: 'sum' }, rows)).toBe(60);
    expect(aggregate({ id: 'n', summary: 'avg' }, rows)).toBe(20);
    expect(aggregate({ id: 'n', summary: 'min' }, rows)).toBe(10);
    expect(aggregate({ id: 'n', summary: 'max' }, rows)).toBe(30);
    expect(aggregate({ id: 'n', summary: 'count' }, rows)).toBe(3);
  });
  it('memakai col.value untuk nilai turunan', () => {
    const col = { id: 'n2', summary: 'sum', value: (r) => r.n * 2 };
    expect(aggregate(col, rows)).toBe(120);
  });
  it('summary fungsi menerima seluruh baris', () => {
    const col = { id: 'n', summary: (rs) => rs.length * 100 };
    expect(aggregate(col, rows)).toBe(300);
  });
  it('tanpa summary menghasilkan null', () => {
    expect(aggregate({ id: 'n' }, rows)).toBeNull();
  });
  it('avg/min/max pada data kosong tidak meledak', () => {
    expect(aggregate({ id: 'n', summary: 'avg' }, [])).toBe(0);
    expect(aggregate({ id: 'n', summary: 'min' }, [])).toBeNull();
    expect(aggregate({ id: 'n', summary: 'max' }, [])).toBeNull();
    expect(aggregate({ id: 'n', summary: 'sum' }, [])).toBe(0);
  });
  it('sum mentoleransi nilai non-angka', () => {
    expect(aggregate({ id: 'n', summary: 'sum' }, [{ n: 'x' }, { n: 5 }])).toBe(5);
  });
});

describe('gridToCSV', () => {
  const cols = [
    { id: 'nama', header: 'Nama' },
    { id: 'kota', header: 'Kota' },
    { id: 'rahasia', header: 'Rahasia', hidden: true },
  ];
  it('membentuk header + baris dengan pemisah default ";"', () => {
    const csv = gridToCSV(cols, [{ nama: 'Ana', kota: 'Bandung', rahasia: 'x' }]);
    expect(csv).toBe('Nama;Kota\nAna;Bandung');
  });
  it('melewati kolom hidden', () => {
    expect(gridToCSV(cols, [{ nama: 'a', kota: 'b' }]).split('\n')[0]).not.toContain('Rahasia');
  });
  it('mengutip sel yang mengandung pemisah, koma kutip, atau baris baru', () => {
    const csv = gridToCSV(cols, [{ nama: 'Ana;Sari', kota: 'Da"ta\nBaru' }]);
    expect(csv).toBe('Nama;Kota\n"Ana;Sari";"Da""ta\nBaru"');
  });
  it('mendukung pemisah lain', () => {
    const csv = gridToCSV(cols, [{ nama: 'Ana,Sari', kota: 'X' }], ',');
    expect(csv).toBe('Nama,Kota\n"Ana,Sari",X');
  });
  it('quotes carriage returns and treats the separator as literal text', () => {
    expect(gridToCSV(cols, [{ nama: 'Ana]Sari', kota: 'Line\rBreak' }], ']'))
      .toBe('Nama]Kota\n"Ana]Sari"]"Line\rBreak"');
  });
  it('memakai col.value untuk sel turunan dan null menjadi kosong', () => {
    const c = [{ id: 'x', header: 'X', value: (r) => r.a + r.b }, { id: 'kosong', header: 'K' }];
    expect(gridToCSV(c, [{ a: 1, b: 2 }])).toBe('X;K\n3;');
  });
  it('data kosong hanya menghasilkan header', () => {
    expect(gridToCSV(cols, [])).toBe('Nama;Kota');
  });
});
