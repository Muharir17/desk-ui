import React, { createContext, useContext, useMemo } from 'react';
import { pad2, parseISODate, toISODate } from './utils.js';

export const DEFAULT_LOCALE = 'id';
export const SUPPORTED_LOCALES = /* @__PURE__ */ Object.freeze(['id', 'en']);
export const INTL_LOCALES = /* @__PURE__ */ Object.freeze({
  id: 'id-ID',
  en: 'en-GB',
});

export const LOCALES = /* @__PURE__ */ Object.freeze({
  id: /* @__PURE__ */ Object.freeze({
    ok: 'OK',
    yes: 'Ya',
    cancel: 'Batal',
    close: 'Tutup',
    remove: 'Hapus',
    dialogInfoTitle: 'Informasi',
    dialogConfirmTitle: 'Konfirmasi',
    dialogPromptTitle: 'Masukan',
    modalLabel: 'Dialog',
    menuLabel: 'Menu',
    menuBarLabel: 'Bilah menu',
    tabListLabel: 'Tab',
    ribbonTabLabel: 'Tab ribbon',
    themeFlat: 'Modern flat',
    themeFlatDark: 'Flat gelap',
    themeClassic: 'Klasik Windows',
    themeMac: 'macOS',
    themeHighContrast: 'Kontras tinggi',
    themeAuto: 'Ikuti sistem',
    loading: 'Memuat…',
    loadingData: 'Memuat data…',
    loadingChart: 'Memuat grafik…',
    noData: 'Tidak ada data',
    listEmpty: 'Daftar kosong',
    listLabel: 'Daftar',
    progressLabel: 'Kemajuan',
    noResults: 'Tidak ditemukan',
    increase: 'Tambah',
    decrease: 'Kurangi',
    openList: 'Buka daftar',
    multiComboPlaceholder: 'Pilih…',
    selectAll: 'Pilih semua',
    clearSelection: 'Kosongkan',
    previousMonth: 'Bulan sebelumnya',
    nextMonth: 'Bulan berikutnya',
    today: 'Hari ini',
    chooseDate: 'Pilih tanggal',
    datePlaceholder: 'dd/mm/yyyy',
    chooseTime: 'Pilih jam',
    timePlaceholder: 'hh:mm',
    hour: 'Jam',
    minute: 'Menit',
    now: 'Sekarang',
    colorCode: 'Kode warna',
    chooseColor: 'Pilih warna',
    colorPalette: 'Palet',
    colorCustom: 'Kustom',
    colorHue: 'Hue',
    colorHex: 'Hex',
    avatarChangePhoto: 'Klik untuk mengganti foto',
    uploadDropStrong: 'Seret berkas ke sini',
    uploadDropRest: 'atau klik untuk memilih',
    uploadExceeds: 'Melebihi {size}',
    uploadRemoveFile: 'Hapus {name}',
    windowMinimize: 'Minimalkan',
    windowMaximize: 'Maksimalkan',
    windowRestore: 'Pulihkan',
    windowRestoreTask: 'Pulihkan jendela',
    splitterResizeCollapseHint: 'Seret untuk mengubah ukuran, klik ganda untuk menutup',
    panelToggle: 'Buka/tutup panel',
    tabClose: 'Tutup tab',
    ribbonExpand: 'Tampilkan ribbon',
    ribbonCollapse: 'Ciutkan ribbon',
    sidebarExpand: 'Lebarkan sidebar',
    sidebarCollapse: 'Ciutkan sidebar',
    paginationLabel: 'Halaman',
    firstPage: 'Halaman pertama',
    previousPage: 'Sebelumnya',
    nextPage: 'Berikutnya',
    lastPage: 'Halaman terakhir',
    paginationRange: '{from}–{to} dari {total}',
    rowsPerPage: 'Baris per halaman',
    paginationPerPage: '{size} / halaman',
    gridSortAsc: 'Urutkan naik',
    gridSortDesc: 'Urutkan turun',
    gridClearSort: 'Hapus urutan',
    gridGroupBy: 'Kelompokkan menurut "{column}"',
    gridUngroup: 'Hapus pengelompokan',
    gridClearFilters: 'Hapus semua filter',
    gridAutoFit: 'Lebar otomatis',
    gridColumns: 'Kolom',
    gridMoveLeft: 'Geser kolom ke kiri',
    gridMoveRight: 'Geser kolom ke kanan',
    gridGroupHint: 'Seret judul kolom ke sini untuk mengelompokkan',
    gridExpandAll: 'Buka semua',
    gridCollapseAll: 'Tutup semua',
    gridHeaderHint: 'Klik untuk mengurutkan · klik kanan untuk opsi kolom',
    gridFilterColumn: 'Filter {column}',
    gridFilterAll: '(Semua)',
    gridFilterTextPlaceholder: 'Cari…',
    gridFilterNumberPlaceholder: '>10, 5..20',
    gridTotal: 'Total',
  }),
  en: /* @__PURE__ */ Object.freeze({
    ok: 'OK',
    yes: 'Yes',
    cancel: 'Cancel',
    close: 'Close',
    remove: 'Remove',
    dialogInfoTitle: 'Information',
    dialogConfirmTitle: 'Confirmation',
    dialogPromptTitle: 'Input',
    modalLabel: 'Dialog',
    menuLabel: 'Menu',
    menuBarLabel: 'Menu bar',
    tabListLabel: 'Tabs',
    ribbonTabLabel: 'Ribbon tabs',
    themeFlat: 'Modern flat',
    themeFlatDark: 'Flat dark',
    themeClassic: 'Classic Windows',
    themeMac: 'macOS',
    themeHighContrast: 'High contrast',
    themeAuto: 'Follow system',
    loading: 'Loading…',
    loadingData: 'Loading data…',
    loadingChart: 'Loading chart…',
    noData: 'No data',
    listEmpty: 'Empty list',
    listLabel: 'List',
    progressLabel: 'Progress',
    noResults: 'No results found',
    increase: 'Increase',
    decrease: 'Decrease',
    openList: 'Open list',
    multiComboPlaceholder: 'Select…',
    selectAll: 'Select all',
    clearSelection: 'Clear',
    previousMonth: 'Previous month',
    nextMonth: 'Next month',
    today: 'Today',
    chooseDate: 'Choose date',
    datePlaceholder: 'dd/mm/yyyy',
    chooseTime: 'Choose time',
    timePlaceholder: 'hh:mm',
    hour: 'Hour',
    minute: 'Minute',
    now: 'Now',
    colorCode: 'Color code',
    chooseColor: 'Choose color',
    colorPalette: 'Palette',
    colorCustom: 'Custom',
    colorHue: 'Hue',
    colorHex: 'Hex',
    avatarChangePhoto: 'Click to change photo',
    uploadDropStrong: 'Drag files here',
    uploadDropRest: 'or click to browse',
    uploadExceeds: 'Exceeds {size}',
    uploadRemoveFile: 'Remove {name}',
    windowMinimize: 'Minimize',
    windowMaximize: 'Maximize',
    windowRestore: 'Restore',
    windowRestoreTask: 'Restore window',
    splitterResizeCollapseHint: 'Drag to resize, double-click to collapse',
    panelToggle: 'Toggle panel',
    tabClose: 'Close tab',
    ribbonExpand: 'Expand ribbon',
    ribbonCollapse: 'Collapse ribbon',
    sidebarExpand: 'Expand sidebar',
    sidebarCollapse: 'Collapse sidebar',
    paginationLabel: 'Pagination',
    firstPage: 'First page',
    previousPage: 'Previous page',
    nextPage: 'Next page',
    lastPage: 'Last page',
    paginationRange: '{from}–{to} of {total}',
    rowsPerPage: 'Rows per page',
    paginationPerPage: '{size} / page',
    gridSortAsc: 'Sort ascending',
    gridSortDesc: 'Sort descending',
    gridClearSort: 'Clear sort',
    gridGroupBy: 'Group by "{column}"',
    gridUngroup: 'Ungroup',
    gridClearFilters: 'Clear all filters',
    gridAutoFit: 'Auto-fit width',
    gridColumns: 'Columns',
    gridMoveLeft: 'Move column left',
    gridMoveRight: 'Move column right',
    gridGroupHint: 'Drag a column header here to group',
    gridExpandAll: 'Expand all',
    gridCollapseAll: 'Collapse all',
    gridHeaderHint: 'Click to sort · right-click for column options',
    gridFilterColumn: 'Filter {column}',
    gridFilterAll: '(All)',
    gridFilterTextPlaceholder: 'Search…',
    gridFilterNumberPlaceholder: '>10, 5..20',
    gridTotal: 'Total',
  }),
});

/** Normalisasi kode locale ke 'id' atau 'en' (default 'id'). */
export function resolveLocale(locale) {
  if (typeof locale === 'string' && locale.trim().toLowerCase().startsWith('en')) return 'en';
  return DEFAULT_LOCALE;
}

/** Pemetaan locale DeskUI ke tag BCP 47 Intl ('id-ID' atau 'en-GB'). */
export function getIntlLocale(locale) {
  return INTL_LOCALES[resolveLocale(locale)];
}

/** Ambil string terjemahan berdasarkan kunci dan parameter {nama}. */
export function translate(locale, key, params) {
  const code = resolveLocale(locale);
  const dict = LOCALES[code] || LOCALES[DEFAULT_LOCALE];
  const tpl = dict[key] ?? LOCALES[DEFAULT_LOCALE][key] ?? key;
  if (!params) return tpl;
  return tpl.replace(/\{(\w+)\}/g, (_, k) => (params[k] != null ? String(params[k]) : ''));
}

/** Built-in theme choices with localized labels. */
export function getThemes(locale = DEFAULT_LOCALE) {
  const dict = LOCALES[resolveLocale(locale)];
  return [
    { id: 'flat', text: dict.themeFlat },
    { id: 'flat-dark', text: dict.themeFlatDark },
    { id: 'classic', text: dict.themeClassic },
    { id: 'mac', text: dict.themeMac },
    { id: 'high-contrast', text: dict.themeHighContrast },
    { id: 'auto', text: dict.themeAuto },
  ];
}

const nfCache = /* @__PURE__ */ new Map();
function getNumberFormatter(intlLocale, options) {
  const key = options ? `${intlLocale}:${JSON.stringify(options)}` : intlLocale;
  let fmt = nfCache.get(key);
  if (!fmt) {
    fmt = new Intl.NumberFormat(intlLocale, options);
    nfCache.set(key, fmt);
  }
  return fmt;
}

const sepCache = /* @__PURE__ */ new Map();
function getNumberSeparators(intlLocale) {
  let sep = sepCache.get(intlLocale);
  if (!sep) {
    const parts = getNumberFormatter(intlLocale).formatToParts(12345.6);
    sep = {
      group: parts.find((p) => p.type === 'group')?.value || ',',
      decimal: parts.find((p) => p.type === 'decimal')?.value || '.',
    };
    sepCache.set(intlLocale, sep);
  }
  return sep;
}

/** Format angka menggunakan Intl.NumberFormat ('id-ID' atau 'en-GB'). */
export function formatNumber(value, locale = DEFAULT_LOCALE, options) {
  if (value == null || value === '') return '';
  const n = Number(value);
  if (!Number.isFinite(n)) return '';
  const clean = n === 0 ? 0 : n;
  const intl = getIntlLocale(locale);
  const opts = options ?? { maximumFractionDigits: 6 };
  return getNumberFormatter(intl, opts).format(clean).replace(/\u00a0/g, ' ');
}

/** Format angka ringkas untuk sumbu grafik menggunakan Intl (rb/jt/M/T atau k/m/bn/tn). */
export function formatCompactNumber(value, locale = DEFAULT_LOCALE) {
  if (value == null || value === '') return '';
  const n = Number(value);
  if (!Number.isFinite(n)) return '';
  const clean = n === 0 ? 0 : n;
  const intl = getIntlLocale(locale);
  return getNumberFormatter(intl, { notation: 'compact', maximumFractionDigits: 1 }).format(clean).replace(/\u00a0/g, ' ');
}

const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Parsing teks angka sesuai pemisah ribuan/desimal locale aktif. */
export function parseLocaleNumber(input, locale = DEFAULT_LOCALE) {
  if (typeof input === 'number') return Number.isFinite(input) ? input : Number.NaN;
  if (typeof input !== 'string') return Number.NaN;
  const raw = input.trim().replace(/[\s\u00a0]+/g, '');
  if (!raw) return Number.NaN;
  if (/^[+-]?\d+(?:e[+-]?\d+)$/i.test(raw)) return Number(raw);

  const intl = getIntlLocale(locale);
  const { group, decimal } = getNumberSeparators(intl);
  const g = escRe(group);
  const d = escRe(decimal);

  // Angka tanpa pemisah ribuan, dengan desimal opsional sesuai locale
  if (new RegExp(`^[+-]?\\d+(?:${d}\\d+)?$`).test(raw)) {
    return Number(decimal === '.' ? raw : raw.replace(decimal, '.'));
  }
  // Angka dengan pemisah ribuan (3 digit per grup) dan desimal opsional sesuai locale
  if (new RegExp(`^[+-]?\\d{1,3}(?:${g}\\d{3})+(?:${d}\\d+)?$`).test(raw)) {
    const stripped = raw.split(group).join('');
    return Number(decimal === '.' ? stripped : stripped.replace(decimal, '.'));
  }
  // Fallback titik desimal tunggal pada locale koma (mis. input numpad "12.5", bukan ribuan 3-digit)
  if (decimal === ',' && !raw.includes(',') && /^[+-]?\d+\.(?:\d{1,2}|\d{4,})$/.test(raw)) {
    return Number(raw);
  }
  return Number.NaN;
}

const dfCache = /* @__PURE__ */ new Map();
function getDateFormatter(intlLocale, options) {
  const key = `${intlLocale}:${JSON.stringify(options)}`;
  let fmt = dfCache.get(key);
  if (!fmt) {
    fmt = new Intl.DateTimeFormat(intlLocale, options);
    dfCache.set(key, fmt);
  }
  return fmt;
}

const dateOrderCache = /* @__PURE__ */ new Map();
function getDatePartOrder(intlLocale) {
  let order = dateOrderCache.get(intlLocale);
  if (!order) {
    const parts = getDateFormatter(intlLocale, { day: '2-digit', month: '2-digit', year: 'numeric' })
      .formatToParts(new Date(2026, 10, 25));
    order = parts.filter((p) => p.type === 'day' || p.type === 'month' || p.type === 'year').map((p) => p.type);
    dateOrderCache.set(intlLocale, order);
  }
  return order;
}

function makeValidLocalDate(year, month, day) {
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) return null;
  if (year < 100 || month < 1 || month > 12 || day < 1 || day > 31) return null;
  const d = new Date(year, month - 1, day);
  d.setFullYear(year);
  if (d.getFullYear() !== year || d.getMonth() !== month - 1 || d.getDate() !== day) return null;
  return d;
}

/** Format tanggal lokal ('YYYY-MM-DD' atau Date) melalui Intl.DateTimeFormat tanpa pergeseran UTC. */
export function formatDate(value, locale = DEFAULT_LOCALE, options) {
  const d = parseISODate(value);
  if (!d || Number.isNaN(d.getTime())) return '';
  const intl = getIntlLocale(locale);
  const opts = options ?? { day: '2-digit', month: '2-digit', year: 'numeric' };
  return getDateFormatter(intl, opts).format(d);
}

/** Parsing input tanggal sesuai urutan bagian tanggal Intl ke 'YYYY-MM-DD' lokal. */
export function parseDateInput(input, locale = DEFAULT_LOCALE) {
  if (!input || typeof input !== 'string') return null;
  const s = input.trim();
  if (!s) return null;

  const iso = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s);
  if (iso) {
    const d = makeValidLocalDate(+iso[1], +iso[2], +iso[3]);
    return d ? toISODate(d) : null;
  }

  const m = /^(\d{1,4})[/.\-\s](\d{1,2})[/.\-\s](\d{1,4})$/.exec(s);
  if (!m) return null;
  const order = getDatePartOrder(getIntlLocale(locale));
  const map = { [order[0]]: +m[1], [order[1]]: +m[2], [order[2]]: +m[3] };
  const d = makeValidLocalDate(map.year, map.month, map.day);
  return d ? toISODate(d) : null;
}

/** Format judul bulan dan tahun kalender (mis. "Desember 2026" / "December 2026") lewat Intl. */
export function formatMonthYear(year, monthIndex, locale = DEFAULT_LOCALE) {
  const intl = getIntlLocale(locale);
  return getDateFormatter(intl, { month: 'long', year: 'numeric' }).format(new Date(year, monthIndex, 1));
}

/** Daftar 12 nama bulan sesuai locale melalui Intl.DateTimeFormat. */
export function getMonthNames(locale = DEFAULT_LOCALE, style = 'long') {
  const intl = getIntlLocale(locale);
  const fmt = getDateFormatter(intl, { month: style });
  return Array.from({ length: 12 }, (_, m) => fmt.format(new Date(2026, m, 1)));
}

const ID_CALENDAR_DAYS = /* @__PURE__ */ Object.freeze(['Sn', 'Sl', 'Rb', 'Km', 'Jm', 'Sb', 'Mg']);

/** Daftar 7 nama hari dimulai dari Senin melalui Intl.DateTimeFormat. */
export function getWeekdayNames(locale = DEFAULT_LOCALE, style = 'short') {
  const intl = getIntlLocale(locale);
  const fmt = getDateFormatter(intl, { weekday: style });
  // 2026-06-01 adalah hari Senin dalam kalender lokal
  return Array.from({ length: 7 }, (_, i) => fmt.format(new Date(2026, 5, 1 + i)));
}

/** Label hari ringkas untuk kepala Calendar (mempertahankan DAYS Indonesia & Intl untuk English). */
export function getCalendarWeekdays(locale = DEFAULT_LOCALE) {
  return resolveLocale(locale) === 'id' ? [...ID_CALENDAR_DAYS] : getWeekdayNames(locale, 'short');
}

/** Parsing input waktu ('08:30', '08.30', '2:30 PM') menjadi 'HH:mm'. */
export function parseTimeInput(input) {
  if (!input || typeof input !== 'string') return null;
  const m = /^(\d{1,2})[:.](\d{2})(?:\s*([ap]m))?$/i.exec(input.trim());
  if (!m) return null;
  let hh = +m[1];
  const mm = +m[2];
  if (mm >= 60) return null;
  if (m[3]) {
    if (hh < 1 || hh > 12) return null;
    const pm = m[3].toLowerCase() === 'pm';
    hh = (hh % 12) + (pm ? 12 : 0);
  } else if (hh >= 24) {
    return null;
  }
  return `${pad2(hh)}:${pad2(mm)}`;
}

/** Format ukuran berkas (B, KB, MB) dengan angka lokal Intl. */
export function formatFileSize(bytes, locale = DEFAULT_LOCALE) {
  const b = Number(bytes) || 0;
  if (b >= 1048576) {
    return `${formatNumber(b / 1048576, locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} MB`;
  }
  if (b >= 1024) {
    return `${formatNumber(Math.round(b / 1024), locale, { maximumFractionDigits: 0 })} KB`;
  }
  return `${formatNumber(b, locale, { maximumFractionDigits: 0 })} B`;
}

/** Buat objek konteks locale lengkap (dipakai juga sebagai fallback tanpa Provider). */
export function createLocaleValue(locale = DEFAULT_LOCALE) {
  const code = resolveLocale(locale);
  const intlLocale = INTL_LOCALES[code];
  const messages = LOCALES[code];
  return {
    locale: code,
    intlLocale,
    messages,
    themes: getThemes(code),
    t: (key, params) => translate(code, key, params),
    formatNumber: (v, opts) => formatNumber(v, code, opts),
    formatCompactNumber: (v) => formatCompactNumber(v, code),
    parseNumber: (v) => parseLocaleNumber(v, code),
    formatDate: (v, opts) => formatDate(v, code, opts),
    parseDate: (v) => parseDateInput(v, code),
    formatMonthYear: (y, m) => formatMonthYear(y, m, code),
    getMonthNames: (style) => getMonthNames(code, style),
    getWeekdayNames: (style) => getWeekdayNames(code, style),
    getCalendarWeekdays: () => getCalendarWeekdays(code),
    parseTime: parseTimeInput,
    formatFileSize: (b) => formatFileSize(b, code),
  };
}

const DEFAULT_LOCALE_VALUE = /* @__PURE__ */ createLocaleValue(DEFAULT_LOCALE);

export const LocaleContext = /* @__PURE__ */ createContext(DEFAULT_LOCALE_VALUE);

/** Provider khusus locale (otomatis dipasang oleh DeskUIProvider). */
export function LocaleProvider({ locale = DEFAULT_LOCALE, children }) {
  const value = useMemo(() => createLocaleValue(locale), [locale]);
  return React.createElement(LocaleContext.Provider, { value }, children);
}

/** Hook: akses locale aktif, kamus, dan helper format/parsing Intl (fallback ke 'id' tanpa Provider). */
export function useLocale() {
  return useContext(LocaleContext) || DEFAULT_LOCALE_VALUE;
}
