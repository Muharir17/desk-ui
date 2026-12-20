# DeskUI 0.2

DeskUI adalah framework komponen **React 18 + Tailwind CSS v4** untuk aplikasi web yang tampil seperti aplikasi desktop (seperti DHTMLX). Fungsinya mirip Bootstrap: komponen siap pakai yang konsisten. Bedanya, DeskUI ditujukan untuk aplikasi kerja: menu bar, toolbar, jendela, grid data, tree, dan formulir padat.

## Isi paket

| Kelompok | Komponen |
|---|---|
| Dasar | `DeskUIProvider` (tema, popup, dialog), `Icon`, `Button`, `ButtonGroup`, `Progress` |
| Layout & Window | `Splitter` + `Pane`, `Panel`, `Tabs`, `Desktop`, `Window`, `Dialog` |
| Menu & Toolbar | `MenuBar`, `MenuList`, `useContextMenu()`, `Toolbar`, `ToolButton`, `ToolMenuButton`, `ToolSeparator`, `ToolSpacer`, `StatusBar` |
| Grid, Tree & Table | `Grid` (virtual scroll, urut, ubah lebar kolom, multi-seleksi, keyboard, edit di tempat), `Tree` (centang tiga-status), `Table` |
| Form & Input | `Form`, `Field`, `FieldSet`, `FormRow`, `Input`, `TextArea`, `NumberInput`, `Checkbox`, `Switch`, `RadioGroup`, `Combo`, `Calendar`, `DatePicker` |
| Kotak pesan | `useDialog()` → `alert`, `confirm`, `prompt` (mengembalikan Promise) |

Tema bawaan: `flat`, `flat-dark`, `classic` (Windows klasik), `mac` (macOS).

### Dibandingkan dengan DHTMLX Suite

| Widget DHTMLX | DeskUI |
|---|---|
| Layout | `Splitter`/`Pane`, `Panel`, `Accordion` |
| Window, Popup, Message | `Desktop`/`Window`, `Dialog`, `Popup`, `Tooltip`, `useDialog()`, `useMessage()` |
| Menu, Toolbar, Ribbon, Sidebar, Tabbar | `MenuBar`, `useContextMenu()`, `Toolbar`, `Ribbon`, `Sidebar`, `Tabs` |
| Grid, TreeGrid, Tree | `Grid` (+ `treeColumn`), `Tree`, `Table` |
| List, DataView, Pagination | `List` (virtual, seret-urutkan), `DataView`, `Pagination` |
| Chart | `Chart` (bar, barH, stacked, line, area, pie, donut) |
| Form, Calendar, ComboBox, Slider, TimePicker, ColorPicker | `Form`/`Field`, `Calendar`, `DatePicker`, `Combo`, `MultiCombo`, `Slider`, `TimePicker`, `ColorPicker` |
| Kontrol Form lain | `CheckboxGroup`, `ToggleGroup`, `RadioGroup`, `Switch`, `Avatar`, `FileUpload` |
| — | `Skeleton`, `SkeletonText`, `SkeletonTable`, `SkeletonCards`, `SkeletonChart`, `SkeletonList` |

Fitur Grid yang ditiru: kolom beku (`leftSplit`), filter di header (`filter: 'text'|'select'`, angka `>100`, `5..20`), total di footer dan baris grup (`summary`), pengelompokan (`groupBy`, panel seret), TreeGrid, sembunyikan/tampilkan kolom, lebar otomatis, menu header, salin Ctrl+C, dan ekspor CSV (`gridToCSV`).

Yang belum ada: ekspor XLSX/PDF, seret baris antar-grid, range/block selection, rowspan/colspan, dan produk DHTMLX yang terpisah (Gantt, Scheduler, Kanban, Spreadsheet, Pivot, Diagram).

## Struktur

```
src/
  index.js            ekspor semua komponen
  Provider.jsx        DeskUIProvider, useDialog, useContextMenu, THEMES
  Layout.jsx          Splitter, Pane, Panel, Tabs
  Window.jsx          Desktop, Window, TitleBar
  Dialog.jsx          Dialog, MessageBox
  Menu.jsx            MenuBar, MenuList
  Button.jsx          Button, Toolbar*, StatusBar, Progress
  Grid.jsx  Tree.jsx  Table.jsx  Form.jsx  Chart.jsx  Skeleton.jsx
  Ribbon.jsx Sidebar.jsx Accordion.jsx List.jsx DataView.jsx Pagination.jsx Tooltip.jsx
  Slider.jsx TimePicker.jsx ColorPicker.jsx MultiCombo.jsx ToggleGroup.jsx Avatar.jsx FileUpload.jsx
  Popup.jsx Icon.jsx  utils.js
  styles/
    deskui.css        semua gaya + 4 tema (CSS biasa, di @layer components)
    tailwind.css      entri Tailwind v4: token tema → utilitas, varian theme-*
demo/                 aplikasi contoh: Inventaris, Dasbor, Katalog, Komponen, Panduan (modul lazy)
build.mjs             build esbuild + Tailwind CLI
```

## Mulai

```bash
npm install
npm run build        # dist/ (paket) dan site/ (demo)
npx serve site       # buka demo di browser
```

### Di proyek React + Tailwind v4 (mis. Vite)

```css
/* src/app.css */
@import "deskui/tailwind.css";   /* atau path ke src/styles/tailwind.css */
```

```jsx
import { DeskUIProvider, MenuBar, Toolbar, ToolButton, Splitter, Pane, Panel, Grid } from 'deskui';

export default function App() {
  return (
    <DeskUIProvider theme="flat" className="h-dvh">
      <MenuBar items={[{ text: 'Berkas', items: [{ id: 'new', text: 'Baru', hotkey: 'Ctrl+N' }] }]}
               onSelect={(id) => console.log(id)} />
      <Toolbar><ToolButton icon="plus" text="Baru" /></Toolbar>
      <Splitter>
        <Pane size={240} collapsible><Panel title="Navigasi">…</Panel></Pane>
        <Pane><Grid columns={kolom} data={baris} selection="multi" /></Pane>
      </Splitter>
    </DeskUIProvider>
  );
}
```

Tanpa Tailwind: `import 'deskui/deskui.css'`.

## Strategi agar tetap ringan

Demo dibangun dengan teknik berikut (ukuran dari `npm run build`):

| Muatan awal demo | gzip |
|---|---|
| JS aplikasi + komponen yang dipakai | ± 30 KB |
| CSS (Tailwind + DeskUI, minify) | ± 14 KB |
| React 18 production (CDN, ter-cache) | ± 42 KB |

1. **Impor per komponen**: `import { Grid } from 'deskui/Grid'`. Setiap komponen ada di berkas sendiri dan `sideEffects` hanya untuk CSS, sehingga bundler membuang yang tidak dipakai. Impor dari barel `deskui` tetap bisa, tetapi kurang optimal untuk code splitting.
2. **Code splitting per modul** dengan `React.lazy` + `<Suspense fallback={<Skeleton…/>}>`, sehingga Chart, DataView, ColorPicker, dan lainnya baru diunduh saat modulnya dibuka.
3. **Virtualisasi**: `Grid` selalu, sedangkan `List` saat `itemHeight` diisi dan data lebih dari 150 item. Hanya baris yang terlihat yang ada di DOM.
4. **Pagination** untuk kartu (`DataView`), bukan merender ribuan kartu.
5. **Tabs lazy + keepAlive**: isi tab baru dirender saat dibuka pertama kali, lalu state-nya dipertahankan.
6. **`useDeferredValue`** pada filter grid, agar mengetik tetap lancar walau datanya ribuan baris.
7. **CSS containment**: `contain: layout paint` pada area gulir, `content-visibility: auto` untuk kartu (kelas `.dui-cv`), dan animasi yang hanya memakai `transform`/`opacity`.
8. **Build produksi**: esbuild `--minify --splitting`, Tailwind `--minify`, dan React production dari CDN.

## Skeleton

```jsx
<Grid columns={kolom} data={baris} loading={memuat} />
<Chart type="bar" data={data} loading={memuat} />
<List data={tugas} loading={memuat} />
<DataView data={kartu} loading={memuat} />

<Suspense fallback={<SkeletonCards count={12} />}><Katalog /></Suspense>
{memuat ? <SkeletonText lines={3} /> : <p>{isi}</p>}
```

## Tailwind CSS v4

- Semua gaya DeskUI ada di `@layer components`, jadi utilitas Tailwind di `className` selalu bisa menimpanya.
- Token tema tersedia sebagai utilitas: `bg-dui-surface`, `bg-dui-surface-2`, `text-dui-muted`, `text-dui-accent`, `border-dui-border`, `rounded-dui`, `shadow-dui`, `font-dui`, dan seterusnya.
- Varian per tema: `theme-flat:`, `theme-dark:`, `theme-classic:`, `theme-mac:`.

```jsx
<div className="p-3 rounded-dui bg-dui-surface-2 border border-dui-border theme-mac:rounded-xl theme-classic:shadow-none" />
```

## Membuat tema sendiri

Tema hanyalah kumpulan variabel CSS:

```css
.dui-theme-hijau {
  --dui-accent: #1f8a4c;
  --dui-accent-2: #17703d;
  --dui-selected: #d6f0df;
  --dui-title-bg: #1f8a4c;
  --dui-title-text: #fff;
}
```

```jsx
<DeskUIProvider theme="hijau">…</DeskUIProvider>
```

Daftar lengkap variabel ada di bagian atas `src/styles/deskui.css`.

## Catatan API singkat

- **Grid.** Kolom berbentuk `{ id, header, width, type: 'text'|'number'|'date'|'check', editable, options, format, render, sortValue, align }`. Event yang tersedia: `onCellEdit(id, kolom, nilai)`, `onSelectionChange(ids)`, `onRowDoubleClick(row)`, `onContextMenu(e, row)`. Pintasan keyboard: panah, PgUp/PgDn, Home/End, Enter/F2 (edit), Spasi (centang), Ctrl+A.
- **Window.** Letakkan di dalam `<Desktop>`. Untuk menutupnya, berhenti merender jendela di `onClose`. Jendela bisa digeser, diubah ukurannya dari 8 sisi, dimaksimalkan dengan klik ganda pada judul, dan diminimalkan ke taskbar.
- **Menu.** Item berbentuk `{ id, text, icon, hotkey, checked, disabled, items }`. Gunakan `'-'` sebagai pemisah. Submenu boleh bertingkat.
- **Ikon.** Gunakan `registerIcon('nama', 'path SVG 24x24')` untuk menambah ikon.
