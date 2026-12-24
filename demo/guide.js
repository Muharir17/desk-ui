export const GUIDE = [
  {
    title: '1. Pasang dan impor CSS',
    text: 'Salin folder src/ ke proyek Anda (atau pakai sebagai paket lokal). Jika proyek memakai Tailwind v4, impor tailwind.css di CSS utama; jika tidak, cukup deskui.css.',
    code: `/* app.css — proyek dengan Tailwind CSS v4 */
@import "./deskui/styles/tailwind.css";

/* atau, tanpa Tailwind */
import './deskui/styles/deskui.css';`,
  },
  {
    title: '2. Bungkus aplikasi dengan DeskUIProvider',
    text: 'Provider menentukan tema dan menyediakan lapisan popup, menu konteks dan kotak pesan. Pilih flat, flat-dark, classic, mac, high-contrast, atau auto untuk mengikuti sistem.',
    code: `import { DeskUIProvider, MenuBar, Toolbar, ToolButton, StatusBar, StatusItem } from './deskui';

export default function App() {
  const [theme, setTheme] = useState('flat');
  return (
    <DeskUIProvider theme={theme} className="h-dvh">
      <MenuBar items={menus} onSelect={(id) => console.log(id)} />
      <Toolbar>
        <ToolButton icon="plus" text="Baru" onClick={tambah} />
        <ToolButton icon="save" text="Simpan" onClick={simpan} />
      </Toolbar>
      {/* ... isi ... */}
      <StatusBar><StatusItem grow>Siap</StatusItem></StatusBar>
    </DeskUIProvider>
  );
}`,
  },
  {
    title: '3. Layout dengan Splitter, Panel dan Tabs',
    code: `<Splitter>                       {/* direction="vertical" untuk atas-bawah */}
  <Pane size={240} min={160} collapsible>
    <Panel title="Navigasi" icon="folder"><Tree data={pohon} onSelect={setFilter} /></Panel>
  </Pane>
  <Pane>
    <Tabs items={[
      { id: 'data', text: 'Data', icon: 'grid', content: <Grid columns={kolom} data={baris} /> },
      { id: 'info', text: 'Info', content: <p>...</p> },
    ]} />
  </Pane>
</Splitter>`,
  },
  {
    title: '4. Grid data',
    text: 'Virtual scrolling (ribuan baris tetap ringan), urut kolom, ubah lebar kolom, seleksi Ctrl/Shift, navigasi keyboard, edit di tempat dengan klik ganda / F2.',
    code: `const kolom = [
  { id: 'kode',  header: 'Kode', width: 100 },
  { id: 'nama',  header: 'Nama', width: 200, editable: true },
  { id: 'stok',  header: 'Stok', type: 'number', editable: true },
  { id: 'harga', header: 'Harga', type: 'number', format: (v) => 'Rp ' + v.toLocaleString('id-ID') },
  { id: 'aktif', header: 'Aktif', type: 'check', editable: true },
];

<Grid columns={kolom} data={baris} selection="multi" rowNumbers
  selected={pilih} onSelectionChange={setPilih}
  onCellEdit={(id, kolomId, nilai) => ubah(id, { [kolomId]: nilai })}
  onContextMenu={(e, baris) => menu(e, itemMenu, aksi)} />`,
  },
  {
    title: '4b. Grid lanjutan: kolom beku, filter, total, grup, TreeGrid',
    text: 'Fitur yang meniru DHTMLX Grid. Klik kanan judul kolom untuk mengurutkan, mengelompokkan, mengatur lebar otomatis, atau menyembunyikan kolom.',
    code: `const kolom = [
  { id: 'kode', header: 'Kode', filter: 'text' },
  { id: 'kategori', header: 'Kategori', filter: 'select' },          // filter dropdown
  { id: 'stok', header: 'Stok', type: 'number', filter: 'text',       // ">100", "5..20"
    summary: 'sum' },                                                // total di footer & grup
  { id: 'nilai', header: 'Nilai', type: 'number',
    value: (r) => r.stok * r.harga, summary: 'sum', format: rupiah },
  { id: 'catatan', header: 'Catatan', hidden: true },
];

<Grid columns={kolom} data={baris}
  leftSplit={2}          // 2 kolom pertama dibekukan
  groupable              // panel "seret kolom ke sini"
  groupBy="kategori"     // atau kendalikan dengan onGroupByChange
/>

// TreeGrid: data bertingkat lewat "items"
<Grid columns={kolom} data={[{ id: 1, nama: 'Gudang A', open: true, items: [...] }]}
  treeColumn="nama" />`,
  },
  {
    title: '4c. Ribbon, Sidebar, List, DataView, Pagination',
    code: `<Ribbon onClick={(id) => aksi(id)} tabs={[
  { id: 'home', text: 'Beranda', groups: [
    { text: 'Data', items: [
      { id: 'new', text: 'Baru', icon: 'plus' },                       // tombol besar
      { id: 'undo', text: 'Batalkan', icon: 'undo', size: 'small' },   // tombol kecil bertumpuk
      { id: 'exp', text: 'Ekspor', icon: 'download', items: [{ id: 'csv', text: 'CSV' }] },
    ] },
  ] },
]} />

<Sidebar selected={modul} onSelect={setModul} items={[
  { id: 'inv', text: 'Inventaris', icon: 'grid' },
  { id: 'dash', text: 'Dasbor', icon: 'chart', badge: 5 },
]} />

<List data={tugas} onReorder={setTugas} template={(t) => <span>{t.text}</span>} />
<DataView data={halamanIni} minItemWidth={220} template={(p) => <Kartu {...p} />} />
<Pagination total={rows.length} pageSize={24} page={hal} onChange={setHal} />`,
  },
  {
    title: '4d. Chart',
    text: 'Jenis: bar, barH, stacked, line, area, pie, donut. Lebar mengikuti wadah dan tooltip muncul saat kursor diarahkan.',
    code: `<Chart type="stacked" data={perBulan} category="bulan"
  series={[{ value: 'masuk', text: 'Masuk' }, { value: 'keluar', text: 'Keluar' }]}
  format={(n) => n.toLocaleString('id-ID')} height={240} />`,
  },
  {
    title: '4e. Kontrol formulir tambahan',
    code: `<Slider range defaultValue={[20, 70]} ticks />
<TimePicker defaultValue="08:30" minuteStep={5} />
<ColorPicker value={warna} onChange={setWarna} />
<MultiCombo options={['Keuangan', 'Gudang', 'TI']} value={unit} onChange={setUnit} />
<CheckboxGroup options={['Sen', 'Sel', 'Rab']} />
<ToggleGroup options={['Hari', 'Minggu', 'Bulan']} defaultValue="Hari" />
<Avatar name="Siti Aisyah" editable />
<FileUpload maxSize={5 * 1048576} onChange={setBerkas} />`,
  },
  {
    title: '5. Jendela, menu konteks, kotak pesan dan notifikasi',
    code: `const menu = useContextMenu();
const dialog = useDialog();

<Desktop>
  {buka && (
    <Window title="Produk baru" icon="plus" width={420} height={380} onClose={() => setBuka(false)}>
      <Form labelWidth={90}>
        <Field label="Nama" required><Input /></Field>
        <Field label="Tanggal"><DatePicker /></Field>
      </Form>
    </Window>
  )}
</Desktop>

const message = useMessage();

const hapus = async () => {
  if (await dialog.confirm('Hapus data ini?')) {
    /* ... */
    message({ text: 'Data dihapus', type: 'success' });   // info | success | warning | error
  }
};`,
  },
  {
    title: '6. Kustomisasi dengan Tailwind v4',
    text: 'Komponen menerima className, dan semua gaya DeskUI berada di @layer components sehingga utilitas Tailwind selalu menang. Token tema tersedia sebagai warna Tailwind.',
    code: `<Panel className="shadow-dui theme-mac:rounded-xl">
  <div className="p-3 bg-dui-surface-2 text-dui-accent rounded-dui
                  theme-classic:font-bold theme-dark:bg-dui-bg">
    Kartu yang mengikuti tema aktif
  </div>
</Panel>

/* Tema sendiri: cukup definisikan variabel */
.dui-theme-hijau {
  --dui-accent: #1f8a4c;
  --dui-selected: #d6f0df;
  --dui-title-bg: #1f8a4c;
  --dui-title-text: #fff;
}`,
  },
  {
    title: '7. Skeleton (kerangka saat memuat)',
    text: 'Pakai prop loading pada Grid, List, DataView dan Chart, atau susun sendiri dari komponen Skeleton. Animasi kilau hanya memakai transform, jadi tetap ringan, dan otomatis mati bila pengguna memilih "kurangi gerakan".',
    code: `<Grid columns={kolom} data={baris} loading={sedangMemuat} />
<Chart type="bar" data={data} loading={sedangMemuat} />

<Suspense fallback={<SkeletonCards count={12} />}>
  <Katalog />
</Suspense>

{memuat ? <SkeletonText lines={3} /> : <p>{isi}</p>}
<Skeleton circle height={40} />  <Skeleton width="60%" height={14} />`,
  },
  {
    title: '8. Strategi agar tetap ringan',
    text: 'Demo ini dibangun dengan teknik berikut. Muatan awalnya sekitar 30 KB JS gzip, ditambah React dari CDN; modul lain diunduh saat pertama dibuka.',
    code: `1. Impor per komponen → hanya kode yang dipakai yang ikut
   import { Grid } from 'deskui/Grid';      // bukan dari 'deskui' (barel)

2. Code splitting per modul + skeleton sebagai fallback
   const Dasbor = lazy(() => import('./Dasbor.jsx'));
   <Suspense fallback={<SkeletonChart />}><Dasbor /></Suspense>

3. Virtualisasi: Grid (selalu), List (itemHeight + > 150 item)
   → hanya baris yang terlihat yang ada di DOM

4. Pagination untuk DataView/kartu, bukan render ribuan kartu

5. Tabs: isi tab dirender saat pertama dibuka (lazy), lalu dipertahankan

6. useDeferredValue pada filter grid → mengetik tetap lancar

7. CSS: contain: layout paint pada area gulir, content-visibility: auto
   untuk kartu (kelas .dui-cv), animasi hanya transform/opacity

8. Build produksi: esbuild --minify --splitting, Tailwind --minify,
   React versi production dari CDN (ter-cache lintas situs)`,
  },
];
