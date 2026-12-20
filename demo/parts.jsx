import React, { useState } from 'react';
import { Form, Field, FormRow, Input, TextArea, NumberInput, Checkbox, Switch, RadioGroup, Combo, DatePicker } from 'deskui/Form';
import { Button } from 'deskui/Button';
import { Table } from 'deskui/Table';
import { CATEGORIES, WAREHOUSES, rupiah, num } from './data.js';

export function Properties({ row, onChange, onDelete }) {
  return (
    <Form labelWidth={70}>
      <Field label="Kode"><Input value={row.kode} readOnly /></Field>
      <Field label="Nama" required error={!row.nama.trim() ? 'Nama wajib diisi' : null}>
        <Input value={row.nama} onChange={(e) => onChange({ nama: e.target.value })} />
      </Field>
      <Field label="Kategori"><Combo options={CATEGORIES} value={row.kategori} onChange={(v) => onChange({ kategori: v })} /></Field>
      <Field label="Gudang"><Combo editable={false} options={WAREHOUSES} value={row.gudang} onChange={(v) => onChange({ gudang: v })} /></Field>
      <Field label="Stok" hint={row.stok < 20 ? 'Stok menipis' : null}><NumberInput value={row.stok} min={0} onChange={(v) => onChange({ stok: v })} /></Field>
      <Field label="Harga"><NumberInput value={row.harga} min={0} step={1000} onChange={(v) => onChange({ harga: v })} /></Field>
      <Field label="Masuk"><DatePicker value={row.masuk} onChange={(v) => onChange({ masuk: v })} /></Field>
      <Field label="Status"><Switch checked={row.aktif} onChange={(v) => onChange({ aktif: v })} label={row.aktif ? 'Aktif' : 'Nonaktif'} /></Field>
      <Field label="Catatan"><TextArea rows={3} value={row.catatan} onChange={(e) => onChange({ catatan: e.target.value })} /></Field>
      <div className="mt-1 p-2.5 rounded-dui bg-dui-surface-2 border border-dui-border flex justify-between items-center">
        <span className="text-dui-muted">Nilai stok</span>
        <b className="tabular-nums">{rupiah(row.stok * row.harga)}</b>
      </div>
      <div className="flex justify-end mt-1"><Button variant="danger" icon="trash" onClick={onDelete}>Hapus</Button></div>
    </Form>
  );
}

export function NewProduct({ onSave, onCancel }) {
  const today = new Date();
  const iso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const [p, setP] = useState({ nama: '', kategori: CATEGORIES[0], gudang: WAREHOUSES[0], stok: 0, harga: 0, masuk: iso, aktif: true, catatan: '' });
  const [tried, setTried] = useState(false);
  const set = (k) => (v) => setP((x) => ({ ...x, [k]: v && v.target ? v.target.value : v }));
  const save = () => { setTried(true); if (p.nama.trim()) onSave({ ...p, nama: p.nama.trim() }); };
  return (
    <>
      <div className="flex-1 overflow-auto p-3.5">
        <Form labelWidth={80} onSubmit={save}>
          <Field label="Nama" required error={tried && !p.nama.trim() ? 'Nama wajib diisi' : null}>
            <Input id="np-nama" autoFocus value={p.nama} onChange={set('nama')} placeholder="mis. Monitor 27 inci" />
          </Field>
          <Field label="Kategori"><Combo options={CATEGORIES} value={p.kategori} onChange={set('kategori')} /></Field>
          <Field label="Gudang"><RadioGroup options={WAREHOUSES} value={p.gudang} onChange={set('gudang')} /></Field>
          <FormRow>
            <Field label="Stok"><NumberInput value={p.stok} min={0} onChange={set('stok')} /></Field>
          </FormRow>
          <Field label="Harga"><NumberInput value={p.harga} min={0} step={1000} onChange={set('harga')} /></Field>
          <Field label="Masuk"><DatePicker value={p.masuk} onChange={set('masuk')} /></Field>
          <Field label=""><Checkbox checked={p.aktif} onChange={set('aktif')} label="Produk aktif" /></Field>
          <button type="submit" hidden />
        </Form>
      </div>
      <div className="dui-win-foot is-buttons">
        <Button onClick={onCancel}>Batal</Button>
        <Button variant="primary" icon="save" onClick={save}>Simpan</Button>
      </div>
    </>
  );
}

export function StockReport({ data }) {
  const rows = CATEGORIES.map((c) => {
    const r = data.filter((x) => x.kategori === c);
    return { id: c, kategori: c, jumlah: r.length, stok: r.reduce((s, x) => s + x.stok, 0), nilai: r.reduce((s, x) => s + x.stok * x.harga, 0) };
  }).sort((a, b) => b.nilai - a.nilai);
  const total = rows.reduce((s, r) => s + r.nilai, 0);
  const max = Math.max(...rows.map((r) => r.nilai), 1);
  return (
    <Table compact columns={[
      { id: 'kategori', header: 'Kategori' },
      { id: 'jumlah', header: 'Produk', align: 'right', format: num },
      { id: 'stok', header: 'Total stok', align: 'right', format: num },
      { id: 'nilai', header: 'Nilai stok', align: 'right', format: rupiah },
      { id: 'porsi', header: 'Porsi', width: '32%', format: (_, r) => (
        <div className="flex items-center gap-2">
          <div className="h-2.5 flex-1 bg-dui-surface-2 rounded-full overflow-hidden"><div className="h-full bg-dui-accent rounded-full" style={{ width: (r.nilai / max) * 100 + '%' }} /></div>
          <span className="w-10 text-right text-dui-muted">{total ? Math.round((r.nilai / total) * 100) : 0}%</span>
        </div>
      ) },
    ]} data={rows} footer={{ kategori: 'Total', jumlah: num(rows.reduce((s, r) => s + r.jumlah, 0)), stok: num(rows.reduce((s, r) => s + r.stok, 0)), nilai: rupiah(total) }} />
  );
}

export function toCSV(rows) {
  const esc = (v) => { const s = String(v ?? ''); return /[",;\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  const cols = ['kode', 'nama', 'kategori', 'gudang', 'stok', 'harga', 'masuk', 'aktif'];
  return [cols.join(';'), ...rows.map((r) => cols.map((c) => esc(r[c])).join(';'))].join('\n');
}

export function CopyFooter({ text, onClose, count }) {
  const [done, setDone] = useState(false);
  return (
    <>
      <span className="text-dui-muted text-xs">{num(count)} baris (pratinjau maks. 300)</span>
      <div className="ml-auto flex gap-2">
        <Button onClick={onClose}>Tutup</Button>
        <Button variant="primary" icon={done ? 'check' : 'copy'} onClick={async () => {
          try { await navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 1500); } catch { /* ditolak */ }
        }}>{done ? 'Tersalin' : 'Salin semua'}</Button>
      </div>
    </>
  );
}

/* ========================================================================= */

