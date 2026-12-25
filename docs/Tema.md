# Tema dan Token CSS DeskUI

DeskUI mengatur seluruh warna, tipografi, sudut, bayangan, bevel, palet grafik, dan kerangka muat (*skeleton*) melalui variabel CSS (`--dui-*`). Seluruh gaya komponen dibungkus di dalam `@layer components`, sehingga mudah dikustomisasi baik pada proyek CSS biasa maupun proyek **Tailwind CSS v4**.

---

## Cara Kerja Tema di `DeskUIProvider`

`<DeskUIProvider>` merender elemen akar `.dui` beserta kelas `.dui-theme-<nama>` dan atribut `lang` sesuai `locale` aktif (`"id"` atau `"en"`):

```jsx
import { DeskUIProvider } from 'deskui';

export default function App() {
  return (
    <DeskUIProvider theme="flat" locale="id" className="h-dvh">
      {/* Seluruh komponen, Popup, Dialog, dan Toast mewarisi tema & locale ini */}
    </DeskUIProvider>
  );
}
```

Lapisan portal `.dui-layer` (tempat `Popup`, `MenuList`, `Tooltip`, `Dialog`, `MessageBox`, dan `Toast` dirender) berada **di dalam** elemen `.dui.dui-theme-<nama>`, sehingga variabel CSS tema selalu berlaku pada elemen melayang tanpa konfigurasi tambahan.

### Tema Bawaan (`THEMES`)

| ID `theme` | Kelas CSS | Karakteristik |
| --- | --- | --- |
| `flat` *(default)* | `.dui-theme-flat` (mewarisi dasar `.dui`) | Antarmuka kerja modern terang, aksen biru `#2b6fdb`, sudut `4px` |
| `flat-dark` | `.dui-theme-flat-dark` | Mode gelap (`color-scheme: dark`), permukaan abu gelap, aksen `#4c8dff` |
| `classic` | `.dui-theme-classic` | Gaya Windows klasik (`Tahoma 12px`, sudut `0`, bevel 3D timbul/cekung) |
| `mac` | `.dui-theme-mac` | Gaya desktop macOS (`SF Pro`, sudut `6px`/`10px`, tombol lampu lalu lintas) |
| `high-contrast` | `.dui-theme-high-contrast` | Palet terang dengan teks gelap, batas kontrol tegas, dan fokus keyboard ungu |
| `auto` | `.dui-theme-flat` atau `.dui-theme-flat-dark` | Mengikuti `prefers-color-scheme`, termasuk perubahan preferensi saat aplikasi terbuka |

Pada render server, `auto` memakai `flat` terlebih dahulu, lalu mengambil preferensi perangkat saat hidrasi. `useDeskUI().theme` berisi ID palet aktif. `getThemes(locale)` menyediakan daftar pilihan berlabel sesuai bahasa.

---

## Dua Jalur Impor CSS

DeskUI menyediakan dua titik masuk CSS di `package.json`. **Pilih salah satu** sesuai arsitektur proyek Anda (jangan mengimpor keduanya sekaligus).

### 1. Jalur CSS Biasa (`deskui/deskui.css`)

Gunakan jalur ini bila proyek **tidak** memakai Tailwind CSS v4 (atau memakai sistem gaya lain seperti CSS Modules / Sass / CSS murni).

```js
// main.jsx / app/layout.tsx
import 'deskui/deskui.css';
import './tema-aplikasi.css';
```

Atau dari dalam berkas CSS:

```css
@import "deskui/deskui.css";
```

- Seluruh aturan bawaan DeskUI berada di `@layer components`.
- Aturan CSS biasa yang Anda tulis tanpa `@layer` (*unlayered CSS*) memiliki prioritas *cascade* lebih tinggi daripada `@layer components`, sehingga Anda dapat menimpa token atau kelas komponen tanpa `!important`.

### 2. Jalur Tailwind CSS v4 (`deskui/tailwind.css`)

Gunakan jalur ini bila proyek memakai **Tailwind CSS v4**. Berkas `deskui/tailwind.css` sudah memuat `@import "tailwindcss";` dan `@import "./deskui.css";` sekaligus mendaftarkan token `@theme inline` serta varian `@custom-variant`.

```css
/* src/app.css */
@import "deskui/tailwind.css";
```

- Gaya komponen DeskUI berada di `@layer components`, sedangkan utilitas Tailwind berada di `@layer utilities`. Kelas utilitas pada prop `className` selalu menang di atas gaya bawaan komponen.
- Arahan `@source` di `deskui/tailwind.css` memastikan kelas di komponen DeskUI ikut dipindai oleh Tailwind v4.

#### Utilitas Tailwind dari `@theme inline`

| Token Tailwind (`@theme inline`) | Sumber Variabel | Contoh Utilitas Tailwind |
| --- | --- | --- |
| `--color-dui-bg` | `var(--dui-bg)` | `bg-dui-bg` |
| `--color-dui-surface` | `var(--dui-surface)` | `bg-dui-surface` |
| `--color-dui-surface-2` | `var(--dui-surface-2)` | `bg-dui-surface-2` |
| `--color-dui-bar` | `var(--dui-bar)` | `bg-dui-bar` |
| `--color-dui-text` | `var(--dui-text)` | `text-dui-text` |
| `--color-dui-muted` | `var(--dui-muted)` | `text-dui-muted` |
| `--color-dui-border` | `var(--dui-border)` | `border-dui-border`, `divide-dui-border` |
| `--color-dui-border-strong` | `var(--dui-border-strong)` | `border-dui-border-strong` |
| `--color-dui-accent` | `var(--dui-accent)` | `bg-dui-accent`, `text-dui-accent`, `border-dui-accent` |
| `--color-dui-accent-2` | `var(--dui-accent-2)` | `hover:bg-dui-accent-2`, `text-dui-accent-2` |
| `--color-dui-hover` | `var(--dui-hover)` | `hover:bg-dui-hover` |
| `--color-dui-selected` | `var(--dui-selected)` | `bg-dui-selected` |
| `--color-dui-danger` | `var(--dui-danger)` | `text-dui-danger`, `bg-dui-danger`, `border-dui-danger` |
| `--color-dui-ok` | `var(--dui-ok)` | `text-dui-ok`, `bg-dui-ok` |
| `--color-dui-folder` | `var(--dui-folder)` | `text-dui-folder` |
| `--radius-dui` | `var(--dui-radius)` | `rounded-dui` |
| `--radius-dui-win` | `var(--dui-radius-win)` | `rounded-dui-win` |
| `--font-dui` | `var(--dui-font)` | `font-dui` |
| `--shadow-dui` | `var(--dui-shadow)` | `shadow-dui` |
| `--shadow-dui-win` | `var(--dui-shadow-win)` | `shadow-dui-win` |

#### Varian Tema (`@custom-variant`)

`deskui/tailwind.css` menyediakan varian untuk menyesuaikan tampilan spesifik per tema:

| Varian Tailwind | Selector Sasaran |
| --- | --- |
| `theme-flat:*` | `.dui-theme-flat` dan seluruh turunannya |
| `theme-dark:*` | `.dui-theme-flat-dark` dan seluruh turunannya |
| `theme-classic:*` | `.dui-theme-classic` dan seluruh turunannya |
| `theme-mac:*` | `.dui-theme-mac` dan seluruh turunannya |
| `theme-high-contrast:*` | `.dui-theme-high-contrast` dan seluruh turunannya |

```jsx
<div className="p-3 rounded-dui bg-dui-surface-2 border border-dui-border shadow-dui theme-classic:shadow-none theme-mac:rounded-xl theme-dark:bg-dui-surface">
  Kartu yang mengikuti token dan varian tema aktif
</div>
```

---

## Referensi Lengkap Token `--dui-*`

DeskUI mendefinisikan **47 variabel CSS `--dui-*`** pada `.dui` (sebagai nilai dasar tema `flat`), lalu tema lain cukup menimpa variabel yang berbeda.

### 1. Tipografi

| Token | Peran | Default (`flat`) | `flat-dark` | `classic` | `mac` |
| --- | --- | --- | --- | --- | --- |
| `--dui-font` | Keluarga huruf utama pada `.dui` dan kontrol formulir | `"Inter", "Segoe UI", Roboto, system-ui, sans-serif` | *(sama)* | `Tahoma, "Segoe UI", Verdana, sans-serif` | `-apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", "Helvetica Neue", sans-serif` |
| `--dui-fs` | Ukuran huruf dasar pada `.dui` (`line-height: 1.4`) | `13px` | `13px` | `12px` | `13px` |

### 2. Permukaan & Latar Belakang

| Token | Peran & Komponen Pemakai | Default (`flat`) | `flat-dark` | `classic` | `mac` |
| --- | --- | --- | --- | --- | --- |
| `--dui-bg` | Latar akar aplikasi (`.dui`) dan pembatas `Splitter` (`.dui-divider`) | `#eef1f5` | `#15181d` | `#808080` | `#e5e5ea` |
| `--dui-surface` | Permukaan konten utama: `Panel`, `Tabs`, `Window`, `Dialog`, `Popup`, `Grid`, `Table`, `Accordion`, kartu `DataView`, `Toast`, `Ribbon` body, tooltip `Chart` | `#ffffff` | `#1d2127` | `#ffffff` | `#ffffff` |
| `--dui-surface-2` | Permukaan sekunder: kepala/kaki `Panel`, bilah `Tabs`, kepala & ringkasan `Grid`, kepala/kaki `Table`, kaki `Window`, kepala `Accordion`, `Pagination`, lencana `.dui-badge` | `#f6f8fa` | `#23282f` | `#d4d0c8` | `#f5f5f7` |
| `--dui-bar` | Latar bilah aplikasi: `MenuBar`, `Toolbar`, `Ribbon`, `Sidebar`, `StatusBar`, taskbar `Desktop` | `#ffffff` | `#1d2127` | `#d4d0c8` | `#f2f2f4` |

### 3. Teks & Garis Batas

| Token | Peran & Komponen Pemakai | Default (`flat`) | `flat-dark` | `classic` | `mac` |
| --- | --- | --- | --- | --- | --- |
| `--dui-text` | Warna teks utama di seluruh komponen, judul `Chart` donut, tooltip `Slider` | `#1f2733` | `#e3e7ee` | `#000000` | `#1d1d1f` |
| `--dui-muted` | Teks sekunder: label & catatan `Field`, `StatusBar`, info `Pagination`, sumbu & legenda `Chart`, keadaan kosong (`Grid`/`List`/`DataView`/`Combo`), hotkey menu | `#5c6675` | `#98a2b3` | `#555555` | `#636367` |
| `--dui-border` | Garis batas standar: tepi `Panel`/`Tabs`/`Table`/`Accordion`, garis baris & sel `Grid`/`List`, pemisah menu/toolbar/sidebar | `#dde2e9` | `#30363f` | `#808080` | `#d9d9de` |
| `--dui-border-strong` | Garis batas penegas: bingkai `Window`/`Popup`/`Toast`, pembatas kolom beku `Grid` (`leftSplit`), garis dasar `Chart`, track `Switch` & `Slider`, zona lepas `FileUpload` | `#c3cad4` | `#424a55` | `#404040` | `#c4c4ca` |

### 4. Aksen, Interaksi & Seleksi

| Token | Peran & Komponen Pemakai | Default (`flat`) | `flat-dark` | `classic` | `mac` |
| --- | --- | --- | --- | --- | --- |
| `--dui-accent` | Warna aksen utama: `Button` `primary`, indikator tab/sidebar aktif, ikon `Toolbar`/`Ribbon`/`Panel`, `Checkbox`/`RadioGroup`/`Switch`/`ToggleGroup` aktif, `Progress`, `Slider`, hari terpilih `Calendar` | `#2b6fdb` | `#4c8dff` | `#0a246a` | `#0068d9` |
| `--dui-accent-2` | Warna hover pada `Button` `primary` | `#1d5bbd` | `#6aa1ff` | `#0a246a` | `#0059bd` |
| `--dui-on-accent` | Warna teks/ikon di atas latar `--dui-accent` (`Button` `primary`, `ToggleGroup` aktif, halaman aktif `Pagination`, hari terpilih `Calendar`, jam terpilih `TimePicker`, badge `Sidebar`) | `#ffffff` | `#0b1628` | `#ffffff` | `#ffffff` |
| `--dui-hover` | Latar saat hover pada item menu, tombol `Toolbar`/`Ribbon`/`Pagination`, baris `Grid`/`Tree`/`Table`/`List`, hari `Calendar` | `#eef3fb` | `#262c35` | `#0a246a` | `#ececf0` |
| `--dui-selected` | Latar item terpilih pada `Grid`, `Tree`, `List`, `Sidebar`, tombol `Toolbar`/`Ribbon` aktif, `.dui-chip`, zona drop grup `Grid` | `#dce8fb` | `#233b63` | `#0a246a` | `#0068d9` |
| `--dui-selected-text` | Warna teks pada elemen berlatar `--dui-selected` (wajib kontras bila `--dui-selected` gelap/jenuh) | `inherit` | `inherit` | `#ffffff` | `#ffffff` |
| `--dui-focus` | Warna garis fokus keyboard (`:focus-visible`), bingkai fokus `Input`/`MultiCombo`, sel fokus `Grid`, kartu `DataView` | `#2b6fdb` | `#4c8dff` | `#000000` | `#7fb5ff` |
| `--dui-odd` | Latar baris ganjil/genap (*zebra striping*) pada `Grid` dan `Table` `striped` | `#fafbfc` | `#20242a` | `#ffffff` | `#f5f7fa` |

### 5. Kontrol Formulir, Tombol & Bilah Judul Jendela

| Token | Peran & Komponen Pemakai | Default (`flat`) | `flat-dark` | `classic` | `mac` |
| --- | --- | --- | --- | --- | --- |
| `--dui-input-bg` | Latar `Input`, `TextArea`, `NumberInput`, `Combo`, `MultiCombo`, kotak `Checkbox`/`RadioGroup`, `Progress`, editor sel `Grid` | `#ffffff` | `#15181d` | `#ffffff` | `#ffffff` |
| `--dui-input-border` | Garis tepi kontrol formulir, `Button` default, `ToggleGroup`, `Progress` | `#c9d0da` | `#3a414c` | `#808080` | `#cfcfd5` |
| `--dui-btn-bg` | Latar `Button` default, tombol spin `NumberInput`, `ToggleGroup`, tombol taskbar `Desktop` | `#ffffff` | `#262b33` | `#d4d0c8` | `#ffffff` |
| `--dui-btn-hover` | Latar hover pada `Button` default, tombol spin `NumberInput`, dan `ToggleGroup` | `#f1f4f8` | `#2e343d` | `#d4d0c8` | `#f4f4f6` |
| `--dui-title-bg` | Latar bilah judul `Window` dan `Dialog` (bisa berupa warna solid atau `linear-gradient`) | `#ffffff` | `#262b33` | `linear-gradient(90deg, #0a246a, #a6caf0)` | `linear-gradient(#f0f0f2, #e4e4e8)` |
| `--dui-title-text` | Warna judul dan ikon kontrol pada `TitleBar` (`Window` / `Dialog`) | `#1f2733` | `#e3e7ee` | `#ffffff` | `#3a3a3c` |
| `--dui-title-inactive` | Latar bilah judul jendela tidak aktif | `#f3f5f8` | `#f3f5f8` | `linear-gradient(90deg, #808080, #c0c0c0)` | `#f6f6f6` |

### 6. Status Semantik & Ikon

| Token | Peran & Komponen Pemakai | Default (`flat` & tema lain) |
| --- | --- | --- |
| `--dui-danger` | Status bahaya/galat: `Button` `danger`, bingkai galat `Field`, galat ukuran `FileUpload`, tanda wajib `*`, `MessageBox`/`Toast` `error`, hari Minggu di `Calendar`, titik notifikasi `Sidebar` | `#d63b3b` |
| `--dui-danger-text` | Teks bahaya/galat di atas permukaan: pesan `Field`, tanda wajib `*`, hari Minggu di `Calendar`, galat `Tree`/`FileUpload` | `var(--dui-danger)`; `#ff8080` di `flat-dark` |
| `--dui-ok` | Status berhasil: tepi dan ikon `Toast` `success` | `#2c9a56` |
| `--dui-folder` | Warna ikon `folder` dan `folder-open` (`Tree`, `TreeGrid`) | `flat`: `#e2a432` · `flat-dark`: `#e8b04a` · `classic`: `#d8b24a` · `mac`: `#5aa6f0` |

### 7. Tooltip

Tooltip bersama dan komponen `<Tooltip>` memakai tiga token berikut. Tema gelap menimpa latar dan teksnya secara otomatis:

| Token | Peran | Default (`flat`/`mac`) | `classic` | `flat-dark` |
| --- | --- | --- | --- | --- |
| `--dui-tip-bg` | Latar tooltip DeskUI | `#1f2733` | `#ffffe1` | `#edf1f7` |
| `--dui-tip-text` | Warna teks utama tooltip | `#ffffff` | `#000000` | `#171b22` |
| `--dui-tip-key` | Warna label hotkey dalam tooltip | `#c7d0dd` | `#000000` | `#4c5665` |

### 8. Ukuran, Radius Sudut, Bayangan & Bevel

| Token | Peran & Komponen Pemakai | Default (`flat`) | `flat-dark` | `classic` | `mac` |
| --- | --- | --- | --- | --- | --- |
| `--dui-radius` | Radius sudut umum pada tombol, input, menu, popup, panel, tab | `4px` | `4px` | `0` | `6px` |
| `--dui-radius-win` | Radius sudut `Window`, `Dialog`, kartu `DataView` & `SkeletonCards`, zona lepas `FileUpload` | `6px` | `6px` | `0` | `10px` |
| `--dui-shadow` | Bayangan `Popup`, `MenuList`, `Toast`, tooltip `Chart`, hover kartu `DataView` | `0 2px 10px rgba(20, 30, 50, .12)` | `0 4px 14px rgba(0, 0, 0, .45)` | `2px 2px 0 rgba(0, 0, 0, .5)` | `0 6px 24px rgba(0, 0, 0, .16), 0 0 0 .5px rgba(0, 0, 0, .12)` |
| `--dui-shadow-win` | Bayangan jendela mengambang (`Window` dan `Dialog`) | `0 10px 34px rgba(20, 30, 50, .24)` | `0 14px 40px rgba(0, 0, 0, .6)` | `2px 2px 0 rgba(0, 0, 0, .35)` | `0 22px 60px rgba(0, 0, 0, .28), 0 0 0 .5px rgba(0, 0, 0, .2)` |
| `--dui-row-h` | Tinggi baris `Tree` (tinggi baris virtual `Grid` dikendalikan via prop `rowHeight`, default `28`) | `28px` | `28px` | `22px` | `26px` |
| `--dui-bar-h` | Tinggi minimum `Toolbar` | `34px` | `34px` | `30px` | `34px` |
| `--dui-bevel-out` | Bayangan timbul 3D (`box-shadow`) pada tombol, kepala grid/tabel, segmen, taskbar | `none` | `none` | `inset -1px -1px #404040, inset 1px 1px #ffffff, inset -2px -2px #808080, inset 2px 2px #e8e6e1` | `none` |
| `--dui-bevel-in` | Bayangan cekung 3D (`box-shadow`) pada input, checkbox, `Progress`, tombol `:active` | `none` | `none` | `inset 1px 1px #808080, inset -1px -1px #ffffff, inset 2px 2px #404040, inset -2px -2px #d4d0c8` | `none` |

### 9. Palet Seri `Chart`

Digunakan secara berurutan oleh komponen `Chart` ketika objek `series` tidak menyertakan properti `color` eksplisit.

| Token | `flat` | `flat-dark` | `classic` | `mac` |
| --- | --- | --- | --- | --- |
| `--dui-c1` | `#2b6fdb` | `#5b9bff` | `#0a246a` | `#007aff` |
| `--dui-c2` | `#f08c2e` | `#ffa94d` | `#c04000` | `#ff9500` |
| `--dui-c3` | `#2fa66b` | `#4fd18b` | `#008000` | `#34c759` |
| `--dui-c4` | `#d6455d` | `#ff6b81` | `#800000` | `#ff3b30` |
| `--dui-c5` | `#8a5cd1` | `#b18cff` | `#800080` | `#af52de` |
| `--dui-c6` | `#2ab3c0` | `#3dd6e0` | `#008080` | `#5ac8fa` |

### 10. Kerangka Memuat (`Skeleton`)

Kedua token ini dihitung otomatis dari `--dui-text` dan `--dui-surface` memakai `color-mix()`, tetapi dapat ditimpa langsung bila diperlukan:

| Token | Peran | Nilai Bawaan |
| --- | --- | --- |
| `--dui-skel` | Warna dasar balok `Skeleton` | `color-mix(in srgb, var(--dui-text) 9%, transparent)` |
| `--dui-skel-hi` | Warna sapuan kilau (*shimmer*) animasi `Skeleton` | `color-mix(in srgb, var(--dui-surface) 70%, transparent)` |

---

## Contoh Membuat Tema Baru

Untuk membuat tema baru bernama `zamrud`, cukup tulis blok `.dui-theme-zamrud` lalu berikan `theme="zamrud"` ke `<DeskUIProvider>`. Variabel yang tidak ditulis ulang otomatis mewarisi nilai dasar `.dui` (tema `flat`).

### Contoh A: Proyek CSS Biasa (`deskui/deskui.css`)

```css
/* styles/theme-zamrud.css */
@import "deskui/deskui.css";

/* Tema terang korporat hijau zamrud */
.dui-theme-zamrud {
  --dui-bg: #edf3f0;
  --dui-surface: #ffffff;
  --dui-surface-2: #f4f8f6;
  --dui-bar: #ffffff;
  --dui-text: #182620;
  --dui-muted: #5c7066;
  --dui-border: #d5e2db;
  --dui-border-strong: #b8cbc1;

  --dui-accent: #157f50;
  --dui-accent-2: #0f6841;
  --dui-on-accent: #ffffff;
  --dui-hover: #e8f4ee;
  --dui-selected: #d2ecdf;
  --dui-selected-text: #103826;
  --dui-focus: #157f50;
  --dui-odd: #f9fbfa;

  --dui-title-bg: #157f50;
  --dui-title-text: #ffffff;
  --dui-c1: #157f50;
  --dui-c2: #d97706;
  --dui-c3: #2563eb;
}

/* Varian gelap tema zamrud */
.dui-theme-zamrud-dark {
  --dui-bg: #111916;
  --dui-surface: #18221e;
  --dui-surface-2: #1f2c27;
  --dui-bar: #18221e;
  --dui-text: #e2ece7;
  --dui-muted: #93a89e;
  --dui-border: #2a3a33;
  --dui-border-strong: #3b5148;

  --dui-accent: #34b37a;
  --dui-accent-2: #52c591;
  --dui-on-accent: #092217;
  --dui-hover: #21302a;
  --dui-selected: #1c4433;
  --dui-selected-text: #e8f8f0;
  --dui-focus: #34b37a;
  --dui-odd: #1b2622;

  --dui-input-bg: #111916;
  --dui-input-border: #33473f;
  --dui-title-bg: #1f2c27;
  --dui-title-text: #e2ece7;
  --dui-btn-bg: #22312b;
  --dui-btn-hover: #2b3d36;
  color-scheme: dark;
}
```

Pemakaian di React:

```jsx
import { useState } from 'react';
import { DeskUIProvider, Toolbar, ToolLabel, Combo, Panel, Button } from 'deskui';
import './styles/theme-zamrud.css';

const PILIHAN_TEMA = [
  { value: 'zamrud', text: 'Zamrud terang' },
  { value: 'zamrud-dark', text: 'Zamrud gelap' },
  { value: 'flat', text: 'Modern flat' },
];

export default function App() {
  const [theme, setTheme] = useState('zamrud');
  return (
    <DeskUIProvider theme={theme} locale="id" className="dui-app">
      <Toolbar>
        <ToolLabel>Tema</ToolLabel>
        <Combo editable={false} value={theme} onChange={setTheme} options={PILIHAN_TEMA} />
      </Toolbar>
      <Panel title="Ringkasan" padded>
        <Button variant="primary">Simpan perubahan</Button>
      </Panel>
    </DeskUIProvider>
  );
}
```

### Contoh B: Proyek Tailwind CSS v4 (`deskui/tailwind.css`)

Pada proyek Tailwind CSS v4, impor `deskui/tailwind.css`. Seluruh utilitas `bg-dui-*`, `text-dui-*`, `border-dui-*`, `rounded-dui`, dan `shadow-dui` otomatis membaca nilai token tema kustom Anda tanpa perlu mendefinisikan ulang `@theme`. Anda juga bisa menambahkan `@custom-variant` untuk tema baru:

```css
/* src/app.css */
@import "deskui/tailwind.css";

@layer components {
  .dui-theme-zamrud {
    --dui-bg: #edf3f0;
    --dui-surface: #ffffff;
    --dui-surface-2: #f4f8f6;
    --dui-bar: #ffffff;
    --dui-text: #182620;
    --dui-muted: #5c7066;
    --dui-border: #d5e2db;
    --dui-border-strong: #b8cbc1;
    --dui-accent: #157f50;
    --dui-accent-2: #0f6841;
    --dui-hover: #e8f4ee;
    --dui-selected: #d2ecdf;
    --dui-selected-text: #103826;
    --dui-focus: #157f50;
    --dui-odd: #f9fbfa;
    --dui-title-bg: #157f50;
    --dui-title-text: #ffffff;
  }
}

/* Opsional: daftarkan varian Tailwind khusus untuk tema baru */
@custom-variant theme-zamrud (&:where(.dui-theme-zamrud, .dui-theme-zamrud *));
```

Pemakaian utilitas dan varian di JSX:

```jsx
import { DeskUIProvider, Panel, Button } from 'deskui';
import './app.css';

export default function App() {
  return (
    <DeskUIProvider theme="zamrud" locale="id" className="h-dvh">
      <div className="p-3 flex-1 bg-dui-bg">
        <Panel title="Status Gudang" padded className="shadow-dui">
          <div className="p-3 rounded-dui bg-dui-surface-2 border border-dui-border theme-zamrud:border-dui-accent">
            <p className="m-0 text-dui-muted">Seluruh utilitas mengikuti token tema aktif.</p>
            <div className="mt-3">
              <Button variant="primary">Proses sekarang</Button>
            </div>
          </div>
        </Panel>
      </div>
    </DeskUIProvider>
  );
}
```

---

## Panduan Kontras dan Praktik Terbaik

1. **Pasangan latar dan teks seleksi**: Bila `--dui-selected` memakai warna penuh atau tua (seperti biru tua `#0a246a` di `classic` atau `#0068d9` di `mac`), selalu set `--dui-selected-text: #ffffff` agar teks baris `Grid`, `Tree`, `List`, `Sidebar`, dan `.dui-chip` tetap terbaca.
2. **Pasangan aksen primer**: Sesuaikan `--dui-on-accent` apabila `--dui-accent` pada tema gelap memakai warna terang (agar kontras teks pada `Button` `primary` dan `ToggleGroup` aktif tetap ≥ 4,5:1 sesuai WCAG 2.2 AA).
3. **Mode gelap (`color-scheme: dark`)**: Tambahkan `color-scheme: dark;` pada kelas tema gelap agar *scrollbar*, kontrol `<select>` filter `Grid`, dan `<input type="date">` native mengikuti skema gelap sistem.
4. **Gerakan terkurangi**: DeskUI secara otomatis mematikan transisi serta animasi kilau `Skeleton` dan `Toast` ketika sistem mengaktifkan `@media (prefers-reduced-motion: reduce)`.
