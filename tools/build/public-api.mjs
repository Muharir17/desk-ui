// Peta ekspor publik DeskUI. Dipakai build untuk membuat entry tipis,
// deklarasi per-subpath, dan memvalidasi package.json.
export const MODULE_EXPORTS = {
  Provider: [
    'DeskUIProvider', 'useDeskUI', 'useContextMenu', 'useDialog', 'useMessage', 'THEMES',
    'DEFAULT_LOCALE', 'INTL_LOCALES', 'LOCALES', 'SUPPORTED_LOCALES', 'LocaleContext', 'LocaleProvider', 'useLocale',
    'resolveLocale', 'getIntlLocale', 'translate', 'getThemes', 'formatNumber', 'formatCompactNumber', 'parseLocaleNumber',
    'formatDate', 'parseDateInput', 'formatMonthYear', 'getMonthNames', 'getWeekdayNames', 'getCalendarWeekdays',
    'parseTimeInput', 'formatFileSize',
  ],
  Icon: ['Icon', 'registerIcon', 'iconNames'],
  Hotkeys: ['useHotkeys'],
  Popup: ['Popup'],
  Menu: ['MenuBar', 'MenuList'],
  Button: ['Button', 'ButtonGroup', 'Toolbar', 'ToolButton', 'ToolMenuButton', 'ToolSeparator', 'ToolSpacer', 'ToolLabel', 'StatusBar', 'StatusItem', 'Progress'],
  Layout: ['Splitter', 'Pane', 'Panel', 'Tabs'],
  Window: ['Desktop', 'Window', 'TitleBar'],
  Dialog: ['Dialog', 'MessageBox'],
  Grid: ['Grid', 'gridToCSV', 'aggregate'],
  'grid-xlsx': ['gridToXLSX'],
  'grid-pdf': ['gridToPDF'],
  Ribbon: ['Ribbon'],
  Sidebar: ['Sidebar'],
  Accordion: ['Accordion'],
  List: ['List'],
  DataView: ['DataView'],
  Pagination: ['Pagination'],
  Tooltip: ['Tooltip'],
  Chart: ['Chart'],
  Skeleton: ['Skeleton', 'SkeletonText', 'SkeletonTable', 'SkeletonCards', 'SkeletonChart', 'SkeletonList'],
  Slider: ['Slider'],
  TimePicker: ['TimePicker'],
  ColorPicker: ['ColorPicker'],
  MultiCombo: ['MultiCombo'],
  ToggleGroup: ['CheckboxGroup', 'ToggleGroup'],
  Avatar: ['Avatar'],
  FileUpload: ['FileUpload'],
  Tree: ['Tree'],
  Table: ['Table'],
  Form: ['Form', 'Field', 'FieldSet', 'FormRow', 'Input', 'TextArea', 'NumberInput', 'Checkbox', 'Switch', 'RadioGroup', 'Combo', 'Calendar', 'DatePicker', 'MONTHS', 'DAYS'],
  MaskedInput: ['MaskedInput', 'CurrencyInput'],
};

// Alias komponen menghasilkan dist/esm/<Nama>.js yang tipis. Entry dengan nama
// yang sama seperti modul sumber (Grid, Form, dst.) tetap menjadi subpath kelompok
// demi kompatibilitas 0.2 dan tidak diduplikasi di sini.
export const COMPONENT_EXPORTS = {
  DeskUIProvider: ['DeskUIProvider'],
  MenuBar: ['MenuBar'],
  MenuList: ['MenuList'],
  ButtonGroup: ['ButtonGroup'],
  Toolbar: ['Toolbar'],
  ToolButton: ['ToolButton'],
  ToolMenuButton: ['ToolMenuButton'],
  ToolSeparator: ['ToolSeparator'],
  ToolSpacer: ['ToolSpacer'],
  ToolLabel: ['ToolLabel'],
  StatusBar: ['StatusBar'],
  StatusItem: ['StatusItem'],
  Progress: ['Progress'],
  Splitter: ['Splitter'],
  Pane: ['Pane'],
  Panel: ['Panel'],
  Tabs: ['Tabs'],
  Desktop: ['Desktop'],
  TitleBar: ['TitleBar'],
  MessageBox: ['MessageBox'],
  SkeletonText: ['SkeletonText'],
  SkeletonTable: ['SkeletonTable'],
  SkeletonCards: ['SkeletonCards'],
  SkeletonChart: ['SkeletonChart'],
  SkeletonList: ['SkeletonList'],
  CheckboxGroup: ['CheckboxGroup'],
  Field: ['Field'],
  FieldSet: ['FieldSet'],
  FormRow: ['FormRow'],
  Input: ['Input'],
  TextArea: ['TextArea'],
  NumberInput: ['NumberInput'],
  Checkbox: ['Checkbox'],
  Switch: ['Switch'],
  RadioGroup: ['RadioGroup'],
  Combo: ['Combo'],
  Calendar: ['Calendar'],
  DatePicker: ['DatePicker'],
  CurrencyInput: ['CurrencyInput'],
};

export const UTILITY_EXPORTS = {
  utils: ['cx', 'clamp', 'pad2', 'toISODate', 'parseISODate', 'walk', 'downloadBlob'],
  'grid-utils': ['aggregate', 'gridToCSV'],
};

// Penulis berkas tanpa React: dimuat pemakai lewat import() dan aman di Node/server.
export const EXPORTER_MODULES = ['grid-xlsx', 'grid-pdf'];

// Modul non-komponen (.js polos) dipetakan eksplisit; sisanya komponen .jsx.
export const MODULE_SOURCE = Object.fromEntries(
  Object.keys(MODULE_EXPORTS).map((name) => [name, EXPORTER_MODULES.includes(name) ? `${name}.js` : `${name}.jsx`]),
);

export function sourceModuleFor(symbol) {
  for (const [mod, exports] of Object.entries(MODULE_EXPORTS)) {
    if (exports.includes(symbol)) return mod;
  }
  throw new Error(`Simbol publik tidak dikenal: ${symbol}`);
}

export function componentSource(entry) {
  return sourceModuleFor(COMPONENT_EXPORTS[entry][0]);
}

export const PUBLIC_SUBPATHS = [
  ...Object.keys(UTILITY_EXPORTS),
  ...Object.keys(MODULE_EXPORTS),
  ...Object.keys(COMPONENT_EXPORTS),
];
