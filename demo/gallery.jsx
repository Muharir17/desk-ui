import React, { useState } from 'react';
import { Panel } from 'deskui/Layout';
import { Skeleton, SkeletonText, SkeletonList } from 'deskui/Skeleton';
import { Accordion } from 'deskui/Accordion';
import { Tooltip } from 'deskui/Tooltip';
import { ToggleGroup, CheckboxGroup } from 'deskui/ToggleGroup';
import { Slider } from 'deskui/Slider';
import { MultiCombo } from 'deskui/MultiCombo';
import { Avatar } from 'deskui/Avatar';
import { TimePicker } from 'deskui/TimePicker';
import { ColorPicker } from 'deskui/ColorPicker';
import { FileUpload } from 'deskui/FileUpload';
import { Icon } from 'deskui/Icon';
import { Button, ButtonGroup, Progress } from 'deskui/Button';
import { Form, Field, FieldSet, Input, Combo, DatePicker, RadioGroup, Checkbox, Calendar, Switch } from 'deskui/Form';
import { MaskedInput, CurrencyInput } from 'deskui/MaskedInput';
import { Tree } from 'deskui/Tree';
import { useDialog, useMessage } from 'deskui/Provider';


export default function Gallery() {
  const dialog = useDialog();
  const message = useMessage();
  const [prog, setProg] = useState(62);
  const [res, setRes] = useState('');
  const [color, setColor] = useState('#1e88e5');
  const [vol, setVol] = useState(40);
  const sampleTree = [
    { id: 'r', text: 'Hak akses', open: true, icon: 'lock', items: [
      { id: 'p1', text: 'Produk', open: true, items: [{ id: 'p1a', text: 'Lihat' }, { id: 'p1b', text: 'Tambah' }, { id: 'p1c', text: 'Hapus' }] },
      { id: 'p2', text: 'Laporan', items: [{ id: 'p2a', text: 'Lihat' }, { id: 'p2b', text: 'Ekspor' }] },
      { id: 'p3', text: 'Pengguna', icon: 'user' },
    ] },
  ];
  return (
    <div className="p-3 overflow-auto flex-1 min-h-0">
      <div className="grid gap-3 grid-cols-[repeat(auto-fill,minmax(min(100%,320px),1fr))] items-start">
        <Panel title="Tombol & segmen" icon="box" padded>
          <div className="flex flex-wrap gap-2">
            <Button>Default</Button>
            <Button variant="primary" icon="save">Simpan</Button>
            <Button variant="danger" icon="trash">Hapus</Button>
            <Button variant="flat" icon="refresh">Flat</Button>
            <Button disabled>Nonaktif</Button>
          </div>
          <div className="flex flex-wrap gap-2 mt-3 items-center">
            <ButtonGroup><Button icon="chevron-left" aria-label="Sebelumnya" title="Buka hari sebelumnya" /><Button>Hari ini</Button><Button icon="chevron-right" aria-label="Berikutnya" title="Buka hari berikutnya" /></ButtonGroup>
            <ToggleGroup defaultValue="b" options={[{ value: 'l', icon: 'grid', title: 'Grid' }, { value: 'b', icon: 'layers', title: 'Kartu' }, { value: 'c', icon: 'chart', title: 'Grafik' }]} />
          </div>
          <div className="mt-3"><ToggleGroup full multi defaultValue={['B']} options={['B', 'I', 'U', 'S']} /></div>
        </Panel>

        <Panel title="Tooltip" icon="question" padded>
          <div className="flex flex-wrap gap-2 items-center">
            <Tooltip text="Tooltip di atas tombol" placement="top"><Button size="sm">Atas</Button></Tooltip>
            <Tooltip text="Tooltip di kanan tombol" placement="right"><Button size="sm">Kanan</Button></Tooltip>
            <Tooltip text="Tooltip di bawah tombol" placement="bottom"><Button size="sm">Bawah</Button></Tooltip>
            <Tooltip text="Tooltip di kiri tombol" placement="left"><Button size="sm">Kiri</Button></Tooltip>
          </div>
          <div className="w-40 truncate mt-3 text-dui-muted" data-dui-tip-overflow="">Nama sangat panjang yang hanya memunculkan tooltip saat terpotong</div>
          <p className="mb-0 text-xs text-dui-muted">Arahkan atau fokuskan tombol dengan keyboard. Tooltip mengikuti tema, membalik di tepi layar, dan bisa diarahkan tanpa langsung hilang.</p>
        </Panel>

        <Panel title="Formulir dasar" icon="edit" padded>
          <Form labelWidth={84} onSubmit={() => message({ type: 'success', text: 'Formulir valid.' })}>
            <Field label="Nama" required validate={(values) => {
              if (!String(values.get('nama') ?? '').trim()) return 'Isi nama lengkap.';
            }}>
              {(control) => <Input {...control} name="nama" aria-required="true" placeholder="Nama lengkap" />}
            </Field>
            <Field label="Email" hint="Untuk notifikasi">
              {(control) => <Input {...control} icon="mail" type="email" placeholder="nama@contoh.id" />}
            </Field>
            <Field label="Unit"><Combo options={['Keuangan', 'Gudang', 'Pengadaan', 'TI', 'Umum']} placeholder="Ketik untuk mencari…" /></Field>
            <Field label="Laporan"><RadioGroup options={['Harian', 'Mingguan', 'Bulanan']} defaultValue="Harian" /></Field>
            <Field label=""><Checkbox defaultChecked label="Kirim salinan ke atasan" /></Field>
            <Button type="submit">Simpan</Button>
          </Form>
        </Panel>

        <Panel title="Input bermaskara" icon="edit" padded>
          <p className="mt-0 mb-3 text-dui-muted">Maska hanya memeriksa format, bukan keaslian NIK/NPWP. Semua nomor contoh fiktif.</p>
          <Form labelWidth={84} onSubmit={() => message({ type: 'success', text: 'Format input tersimpan sebagai nilai mentah.' })}>
            <Field label="NIK" hint="16 digit">
              {(control) => <MaskedInput {...control} mask="nik" name="nik" defaultValue="1234567890123456" />}
            </Field>
            <Field label="NPWP" hint="15 atau 16 digit">
              {(control) => <MaskedInput {...control} mask="npwp" name="npwp" defaultValue="000000000000000" />}
            </Field>
            <Field label="Telepon" hint="08, 628, atau +628">
              {(control) => <MaskedInput {...control} mask="phone" name="telepon" defaultValue="081200000000" />}
            </Field>
            <Field label="Nominal">
              {(control) => <CurrencyInput {...control} name="nominal" defaultValue={1250000} min={0} />}
            </Field>
            <Field label="Faktur" hint="Maska kustom INV-AA/999">
              {(control) => <MaskedInput {...control} mask="INV-AA/999" name="faktur" defaultValue="AB123" />}
            </Field>
            <Button type="submit">Simpan format</Button>
          </Form>
        </Panel>

        <Panel title="Kontrol lanjutan" icon="settings" padded>
          <Form labelWidth={84}>
            <Field label="Tanggal"><DatePicker defaultValue={null} /></Field>
            <Field label="Jam"><TimePicker defaultValue="08:30" /></Field>
            <Field label="Warna"><ColorPicker value={color} onChange={setColor} /></Field>
            <Field label="Unit kerja"><MultiCombo options={['Keuangan', 'Gudang', 'Pengadaan', 'TI', 'Umum', 'Hukum']} defaultValue={['Gudang', 'TI']} /></Field>
            <Field label="Hari kerja"><CheckboxGroup options={['Sen', 'Sel', 'Rab', 'Kam', 'Jum']} defaultValue={['Sen', 'Rab', 'Jum']} /></Field>
          </Form>
        </Panel>

        <Panel title="Slider" icon="settings" padded>
          <div className="flex flex-col gap-2">
            <div className="text-xs text-dui-muted">Satu nilai: {vol}%</div>
            <Slider value={vol} onChange={setVol} format={(v) => v + '%'} label="Volume" />
            <div className="text-xs text-dui-muted mt-2">Rentang dengan tick</div>
            <Slider range defaultValue={[20, 70]} ticks label="Rentang" />
          </div>
        </Panel>

        <Panel title="Kotak pesan & notifikasi" icon="window" padded>
          <p className="mt-0 mb-3 text-dui-muted">useDialog() mengembalikan Promise; useMessage() menampilkan notifikasi di pojok kanan atas.</p>
          <div className="flex flex-wrap gap-2">
            <Button icon="info" onClick={async () => { await dialog.alert('Proses impor selesai: 1.200 baris.'); setRes('alert ditutup'); }}>Alert</Button>
            <Button icon="question" onClick={async () => setRes('confirm → ' + (await dialog.confirm('Lanjutkan proses penutupan buku?')))}>Confirm</Button>
            <Button icon="edit" onClick={async () => setRes('prompt → ' + JSON.stringify(await dialog.prompt('Nama folder baru:', { value: 'Arsip 2026' })))}>Prompt</Button>
          </div>
          <div className="flex flex-wrap gap-2 mt-2">
            <Button size="sm" onClick={() => message({ text: 'Data berhasil disimpan.', type: 'success' })}>Sukses</Button>
            <Button size="sm" onClick={() => message({ title: 'Perhatian', text: '58 produk stoknya menipis.', type: 'warning' })}>Peringatan</Button>
            <Button size="sm" onClick={() => message({ text: 'Koneksi ke server terputus.', type: 'error', expire: 6000 })}>Galat</Button>
            <Tooltip text="Tooltip muncul saat kursor berhenti di atas elemen"><Button size="sm" variant="flat" icon="question">Tooltip</Button></Tooltip>
          </div>
          <div className="mt-3 px-2.5 py-1.5 rounded-dui bg-dui-surface-2 border border-dui-border font-mono text-xs min-h-8">{res || 'Hasil tampil di sini'}</div>
        </Panel>

        <Panel title="Avatar & unggah berkas" icon="upload" padded>
          <div className="flex items-center gap-3 mb-3">
            <Avatar name="Siti Aisyah" size={52} editable />
            <Avatar name="Rahmat Hidayat" size={40} />
            <Avatar name="Dimas Pratama" size={32} />
            <span className="text-xs text-dui-muted">Klik avatar pertama untuk mengganti foto.</span>
          </div>
          <FileUpload hint="PDF atau gambar, maks. 5 MB" maxSize={5 * 1048576} />
        </Panel>

        <Panel title="Accordion" icon="layers" className="h-80">
          <Accordion items={[
            { id: 'a', title: 'Informasi umum', icon: 'info', open: true, content: <div className="p-3 text-dui-muted">Satu sel terbuka pada satu waktu, seperti Layout DHTMLX dengan sel yang bisa diciutkan.</div> },
            { id: 'b', title: 'Kalender', icon: 'calendar', content: <div className="flex justify-center p-2"><Calendar /></div> },
            { id: 'c', title: 'Hak akses', icon: 'lock', content: <Tree data={sampleTree} checkboxes defaultChecked={['p1a', 'p2a']} /> },
          ]} />
        </Panel>

        <Panel title="Tree dengan centang" icon="folder" className="h-80">
          <Tree data={sampleTree} checkboxes defaultChecked={['p1a', 'p1b', 'p2a']} defaultSelected="p1" />
        </Panel>

        <Panel title="Palet warna" icon="star" padded>
          <div className="flex gap-3 items-start flex-wrap">
            <ColorPicker inline value={color} onChange={setColor} />
            <div className="flex-1 min-w-[80px] h-24 rounded-dui border border-dui-border grid place-items-center font-mono text-xs" style={{ background: color, color: '#fff', textShadow: '0 1px 2px rgba(0,0,0,.6)' }}>{color}</div>
          </div>
        </Panel>

        <Panel title="Progress & switch" icon="settings" padded>
          <FieldSet legend="Sinkronisasi">
            <Progress value={prog} />
            <Slider value={prog} onChange={setProg} tooltip={false} label="Nilai progress" />
            <Switch defaultChecked label="Sinkron otomatis" />
            <Switch label="Mode offline" />
          </FieldSet>
        </Panel>

        <SkeletonDemo />

        <Panel title="Tailwind CSS v4" icon="layers" padded className="sm:col-span-2">
          <p className="mt-0 text-dui-muted">Token tema tersedia sebagai utilitas Tailwind, dan varian <code>theme-*</code> menyesuaikan gaya per tema:</p>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(140px,1fr))] gap-2">
            {[['Produk', '1.200', 'box'], ['Stok menipis', '58', 'warning'], ['Gudang', '3', 'warehouse']].map(([t, v, i]) => (
              <div key={t} className="p-3 rounded-dui bg-dui-surface-2 border border-dui-border shadow-sm theme-classic:shadow-none theme-classic:border-dui-border-strong theme-mac:rounded-xl theme-dark:bg-dui-bg">
                <div className="flex items-center gap-1.5 text-dui-muted text-xs"><Icon name={i} size={14} />{t}</div>
                <div className="text-2xl font-bold text-dui-accent tabular-nums mt-1">{v}</div>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}

function SkeletonDemo() {
  const [loading, setLoading] = useState(true);
  return (
    <Panel title="Skeleton" icon="refresh" tools={<Switch checked={loading} onChange={setLoading} label="Memuat" />}>
      <div className="p-3 flex flex-col gap-3">
        <div className="flex items-center gap-3">
          {loading ? <Skeleton circle height={44} /> : <Avatar name="Nur Fadilah" size={44} />}
          {loading ? <SkeletonText lines={2} /> : (
            <div><div className="font-semibold">Nur Fadilah</div><div className="text-xs text-dui-muted">Kepala gudang · Banjarmasin</div></div>
          )}
        </div>
        {loading ? <SkeletonText lines={3} /> : <p className="m-0 text-dui-muted">Konten asli menggantikan kerangka setelah data tiba. Ukuran kerangka mengikuti konten sehingga tata letak tidak meloncat.</p>}
      </div>
      <div className="border-t border-dui-border">
        {loading ? <SkeletonList count={3} /> : ['Faktur #2201 diverifikasi', 'Stok opname selesai', 'Harga diperbarui'].map((t) => (
          <div key={t} className="dui-list-item"><Icon name="check" className="text-dui-ok" />{t}</div>
        ))}
      </div>
    </Panel>
  );
}
