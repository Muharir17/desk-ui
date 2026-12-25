import React, { createRef } from 'react';
import {
  Avatar, Button, Calendar, Checkbox, CheckboxGroup, ColorPicker, Combo, CurrencyInput, DatePicker,
  DeskUIProvider, Field, FileUpload, Form, Grid, Input, MaskedInput, MultiCombo, NumberInput,
  RadioGroup, Slider, Switch, TextArea, TimePicker, ToggleGroup, Tooltip, useDialog, useHotkeys,
  downloadBlob, formatDate, formatFileSize, formatNumber, getCalendarWeekdays, parseDateInput,
  parseLocaleNumber, parseTimeInput, resolveLocale, translate, useLocale,
  DEFAULT_LOCALE, INTL_LOCALES, LOCALES, SUPPORTED_LOCALES,
  type CurrencyInputProps, type DeskUILocale, type GridColumn, type GridExportData, type GridHandle,
  type GridRow, type GridXlsxOptions,
  type MaskedInputChangeMeta, type MaskedInputMask, type MaskedInputPreset, type MaskedInputProps,
} from './index.js';
import { cx, downloadBlob as downloadBlobFromUtils, parseISODate, toISODate, walk } from './utils.js';
import { formatNumber as formatNumberFromProvider, useLocale as useLocaleFromProvider } from './Provider.js';
import { gridToPDF } from './grid-pdf.js';
import { gridToXLSX } from './grid-xlsx.js';

const locale: DeskUILocale = 'id';
const localeEn: DeskUILocale = 'en';
void locale;
void localeEn;
// @ts-expect-error locale publik hanya id atau en
const badLocale: DeskUILocale = 'fr';
void badLocale;

if (DEFAULT_LOCALE !== 'id' || !SUPPORTED_LOCALES.includes('en') || INTL_LOCALES.en !== 'en-GB') {
  throw new Error('konstanta locale tidak sesuai');
}
const resolvedLocale: DeskUILocale = resolveLocale('en-US');
const numberText: string = formatNumber(12345.6, resolvedLocale);
const compactNumber: number = parseLocaleNumber(numberText, 'id');
const dateText: string = formatDate('2026-12-20', 'en');
const parsedDate: string | null = parseDateInput(dateText, 'en');
const timeText: string | null = parseTimeInput('2:30 PM');
const weekdayCount: number = getCalendarWeekdays(LOCALES.id ? 'id' : 'en').length;
const uploadText: string = translate('id', 'uploadExceeds', { size: formatFileSize(1024, 'id') });
void [compactNumber, parsedDate, timeText, weekdayCount, uploadText];

function LocaleConsumer() {
  const loc = useLocale();
  const intlLocale = loc.intlLocale;
  const message = loc.t('ok');
  return <span lang={loc.locale}>{intlLocale}{message}{loc.formatCompactNumber(1200)}</span>;
}
void LocaleConsumer;
const providerLocaleNumber: string = formatNumberFromProvider(42, 'en');
void providerLocaleNumber;
void useLocaleFromProvider;

const formRef = createRef<HTMLFormElement>();
const inputRef = createRef<HTMLInputElement>();
const textAreaRef = createRef<HTMLTextAreaElement>();
const divRef = createRef<HTMLDivElement>();
const buttonRef = createRef<HTMLButtonElement>();
const labelRef = createRef<HTMLLabelElement>();

interface Product extends GridRow {
  id: number;
  name: string;
  stock: number;
}
const columns: Array<GridColumn<Product>> = [
  { id: 'name', header: 'Nama', filter: 'text' },
  { id: 'stock', header: 'Stok', type: 'number', summary: 'sum', format: (v) => Number(v).toFixed(0) },
];
const rows: Product[] = [{ id: 1, name: 'Kertas', stock: 4 }];

const controls = (
  <DeskUIProvider theme="flat" locale="id">
    <Form ref={formRef} labelWidth={120} onSubmit={(e) => e.preventDefault()}>
      <Field label="Nama" required>
        <Input ref={inputRef} icon="search" defaultValue="meja" onChange={(e) => void e.currentTarget.value} />
      </Field>
      <Field label="NIK" validate={(values) => (!values.get('nik') ? 'Wajib' : undefined)}>
        {(control) => (
          <MaskedInput
            {...control}
            ref={inputRef}
            mask="nik"
            name="nik"
            defaultValue="1111222233334444"
            onChange={(raw: string, meta: MaskedInputChangeMeta) => void [raw, meta.formatted, meta.complete]}
          />
        )}
      </Field>
      <MaskedInput mask="AA-9999" value="AB1234" onChange={(raw) => void raw} />
      <Field label="Harga">
        {(control) => (
          <CurrencyInput
            {...control}
            ref={inputRef}
            name="harga"
            currency="IDR"
            decimals={2}
            min={0}
            max={1_000_000}
            allowNegative={false}
            defaultValue={25000}
            onChange={(val: number | null) => void val}
          />
        )}
      </Field>
      <TextArea ref={textAreaRef} rows={3} />
      <NumberInput ref={inputRef} value={2} min={0} max={9} onChange={(v) => v.toFixed()} />
      <Checkbox ref={inputRef} defaultChecked onChange={(v) => void v} />
      <Switch ref={inputRef} checked onChange={(v) => void v} />
      <Combo ref={inputRef} options={[{ value: 'a', text: 'A' }]} onChange={(v) => void v} />
      <DatePicker ref={inputRef} value="2026-12-20" onChange={(v) => void v} />
      <TimePicker ref={inputRef} minuteStep={15} onChange={(v) => void v} />
      <ColorPicker ref={inputRef} defaultValue="#112233" onChange={(v) => void v} />
      <MultiCombo ref={inputRef} options={['a', 'b']} defaultValue={['a']} onChange={(v) => void v} />
      <FileUpload ref={inputRef} accept=".png" onChange={(files) => files.map((f) => f.name)} />
      <RadioGroup ref={divRef} options={['a']} defaultValue="a" />
      <CheckboxGroup ref={divRef} options={['a']} defaultValue={['a']} />
      <ToggleGroup ref={divRef} options={[{ value: 'a', text: 'A', title: 'Pilihan A', hotkey: 'Ctrl+A' }]} defaultValue="a" />
      <Calendar ref={divRef} defaultValue="2026-12-20" />
      <Slider ref={divRef} defaultValue={4} />
      <Slider ref={divRef} range defaultValue={[2, 8]} onChange={(v) => void v[0]} />
      <Button ref={buttonRef} variant="primary" tooltip="Simpan perubahan" hotkey="Ctrl+S">Simpan</Button>
      <Avatar ref={labelRef} name="Meja Bundar" defaultSrc={null} editable onChange={(src) => void src} />
      <Tooltip text="Keterangan" placement="left" disabled={false}><span>arahkan</span></Tooltip>
    </Form>
    <Grid columns={columns} data={rows} onCellEdit={(id, col, value, row) => void [id, col, value, row.name]} />
    <Grid columns={columns} data={rows} reorderable rightSplit={1} leftSplit={1}
      defaultColumnOrder={['name', 'stock']} onColumnOrderChange={(ids) => void ids.map(String)} />
    <Grid columns={columns} data={rows} columnOrder={['stock', 'name']} onColumnOrderChange={(ids) => void ids} />
  </DeskUIProvider>
);
void controls;

// @ts-expect-error Input tidak menerima properti buatan yang tidak dikenal
const badInput = <Input unknownDeskUIProp />;
void badInput;

const presetCheck: MaskedInputPreset = 'npwp';
const customMaskCheck: MaskedInputMask = '99/99/9999';
const maskedPropsCheck: MaskedInputProps = { mask: presetCheck };
const currencyPropsCheck: CurrencyInputProps = { value: null, decimals: 2 };
void [customMaskCheck, maskedPropsCheck, currencyPropsCheck];
// @ts-expect-error CurrencyInput value harus number atau null, bukan string
const badCurrency = <CurrencyInput value="1000" />;
void badCurrency;

const csvDate = parseISODate('2026-12-20');
if (csvDate) toISODate(csvDate);
interface WalkNode { id: string; items?: WalkNode[] }
const walkNodes: WalkNode[] = [{ id: 'a', items: [{ id: 'b' }] }];
walk(walkNodes, (node, level, parent) => void [node.id, level, parent]);
cx('dui', false, ['x']);

function HotkeysConsumer() {
  useHotkeys([
    { id: 'save', keys: 'Mod+S', handler: (event) => event.preventDefault() },
    { keys: ['Mod+Y', 'Mod+Shift+Z'], handler: () => {}, enabled: false, allowInInput: true, repeat: true },
    // @ts-expect-error handler wajib diisi
    { keys: 'F5' },
  ]);
  return null;
}
void HotkeysConsumer;

function DialogConsumer() {
  const dialog = useDialog();
  void dialog.confirm('Lanjut?').then((ok) => void ok);
  return null;
}
void DialogConsumer;

const gridHandle = createRef<GridHandle>();
void (<Grid ref={gridHandle} columns={columns} data={rows} />);
const exportData: GridExportData | undefined = gridHandle.current?.getExportData();
if (exportData) {
  const locale: DeskUILocale = exportData.locale;
  const firstItem = exportData.rows[0];
  if (firstItem?.kind === 'group') void [firstItem.column.id, firstItem.key, firstItem.rows.length];
  void [locale, exportData.groupBy, exportData.treeColumn, exportData.columns[0]?.width];
}
const xlsxOptions: GridXlsxOptions = { sheetName: 'Produk', totals: false, title: 'Inventaris' };
const blobPromise: Promise<Blob> = gridToXLSX({ columns, rows }, xlsxOptions);
const snapshotPromise: Promise<Blob> = gridToXLSX(exportData ?? { columns: [], rows: [] });
const pdfPromise: Promise<Blob> = gridToPDF({ columns, rows }, { pageSize: 'f4', pageNumbers: (page, pages) => `${page} dari ${pages}` });
void [blobPromise, snapshotPromise, pdfPromise];
downloadBlob(new Blob([]), 'inventaris.xlsx');
downloadBlobFromUtils(new Blob([]));
