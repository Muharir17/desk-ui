import type * as React from 'react';

/* ============================== umum ============================== */

export type DeskUILocale = 'id' | 'en';
export type DeskUIIntlLocale = 'id-ID' | 'en-GB';
export type DeskUILocaleKey =
  | 'ok' | 'yes' | 'cancel' | 'close' | 'remove'
  | 'dialogInfoTitle' | 'dialogConfirmTitle' | 'dialogPromptTitle' | 'modalLabel'
  | 'menuLabel' | 'menuBarLabel' | 'tabListLabel' | 'ribbonTabLabel'
  | 'themeFlat' | 'themeFlatDark' | 'themeClassic' | 'themeMac' | 'themeHighContrast' | 'themeAuto'
  | 'loading' | 'loadingData' | 'loadingChart' | 'noData' | 'listEmpty' | 'listLabel' | 'progressLabel' | 'noResults'
  | 'increase' | 'decrease' | 'openList' | 'multiComboPlaceholder' | 'selectAll' | 'clearSelection'
  | 'previousMonth' | 'nextMonth' | 'today' | 'chooseDate' | 'datePlaceholder'
  | 'chooseTime' | 'timePlaceholder' | 'hour' | 'minute' | 'now'
  | 'colorCode' | 'chooseColor' | 'colorPalette' | 'colorCustom' | 'colorHue' | 'colorHex'
  | 'avatarChangePhoto' | 'uploadDropStrong' | 'uploadDropRest' | 'uploadExceeds' | 'uploadRemoveFile'
  | 'windowMinimize' | 'windowMaximize' | 'windowRestore' | 'windowRestoreTask'
  | 'splitterResizeCollapseHint' | 'panelToggle' | 'tabClose' | 'ribbonExpand' | 'ribbonCollapse'
  | 'sidebarExpand' | 'sidebarCollapse' | 'paginationLabel' | 'firstPage' | 'previousPage' | 'nextPage' | 'lastPage'
  | 'paginationRange' | 'rowsPerPage' | 'paginationPerPage'
  | 'gridSortAsc' | 'gridSortDesc' | 'gridClearSort' | 'gridGroupBy' | 'gridUngroup' | 'gridClearFilters'
  | 'gridAutoFit' | 'gridColumns' | 'gridGroupHint' | 'gridExpandAll' | 'gridCollapseAll' | 'gridHeaderHint'
  | 'gridFilterColumn' | 'gridFilterAll' | 'gridFilterTextPlaceholder' | 'gridFilterNumberPlaceholder' | 'gridTotal';
export type DeskUILocaleMessages = Record<DeskUILocaleKey, string>;
export type DeskUITranslateParams = Record<string, string | number | boolean | null | undefined>;
export interface DeskUILocaleContextValue {
  locale: DeskUILocale;
  intlLocale: DeskUIIntlLocale;
  messages: DeskUILocaleMessages;
  themes: readonly DeskUIThemeDefinition[];
  t(key: DeskUILocaleKey, params?: DeskUITranslateParams): string;
  formatNumber(value: number | string | null | undefined, options?: Intl.NumberFormatOptions): string;
  formatCompactNumber(value: number | string | null | undefined): string;
  parseNumber(value: number | string): number;
  formatDate(value: string | Date | null | undefined, options?: Intl.DateTimeFormatOptions): string;
  parseDate(value: string | null | undefined): string | null;
  formatMonthYear(year: number, monthIndex: number): string;
  getMonthNames(style?: 'long' | 'short' | 'narrow'): string[];
  getWeekdayNames(style?: 'long' | 'short' | 'narrow'): string[];
  getCalendarWeekdays(): string[];
  parseTime(value: string | null | undefined): string | null;
  formatFileSize(bytes: number): string;
}
export type DeskUITheme = 'flat' | 'flat-dark' | 'classic' | 'mac' | 'high-contrast' | 'auto' | (string & {});
export type ClassValue = string | number | boolean | null | undefined | ClassValue[];
export type ChoiceValue = string | number | boolean;

export interface ChoiceOption<T extends ChoiceValue = ChoiceValue> {
  /** Option value emitted when selected. */
  value: T;
  /** Visible label content for the option. */
  text: React.ReactNode;
  /** Icon name displayed before the label in `ToggleGroup`. */
  icon?: string;
  /** Tooltip text and fallback accessible label for icon-only `ToggleGroup` buttons. */
  title?: string;
  /** Keyboard shortcut hint displayed in the `ToggleGroup` tooltip. */
  hotkey?: string;
  /** Marks the option as disabled. */
  disabled?: boolean;
}

export interface ComboOption<T extends ChoiceValue = ChoiceValue> {
  /** Option value emitted when chosen. */
  value: T;
  /** Display label and searchable text for the option. */
  text: string;
  /** Icon name displayed beside the option in `Combo`. */
  icon?: string;
  /** Marks the option as disabled. */
  disabled?: boolean;
}

/* ============================ Provider ============================ */

export interface DeskUIThemeDefinition {
  id: DeskUITheme;
  text: React.ReactNode;
}
export const THEMES: readonly DeskUIThemeDefinition[];

export const DEFAULT_LOCALE: 'id';
export const SUPPORTED_LOCALES: readonly ['id', 'en'];
export const INTL_LOCALES: Readonly<Record<DeskUILocale, DeskUIIntlLocale>>;
export const LOCALES: Readonly<Record<DeskUILocale, DeskUILocaleMessages>>;
export const LocaleContext: React.Context<DeskUILocaleContextValue>;

export interface LocaleProviderProps {
  locale?: DeskUILocale;
  children?: React.ReactNode;
}
export function LocaleProvider(props: LocaleProviderProps): React.JSX.Element;
export function useLocale(): DeskUILocaleContextValue;
export function resolveLocale(locale?: string | null): DeskUILocale;
export function getIntlLocale(locale?: string | null): DeskUIIntlLocale;
export function translate(locale: string | null | undefined, key: DeskUILocaleKey, params?: DeskUITranslateParams): string;
export function getThemes(locale?: string | null): DeskUIThemeDefinition[];
export function formatNumber(value: number | string | null | undefined, locale?: string | null, options?: Intl.NumberFormatOptions): string;
export function formatCompactNumber(value: number | string | null | undefined, locale?: string | null): string;
export function parseLocaleNumber(value: number | string, locale?: string | null): number;
export function formatDate(value: string | Date | null | undefined, locale?: string | null, options?: Intl.DateTimeFormatOptions): string;
export function parseDateInput(value: string | null | undefined, locale?: string | null): string | null;
export function formatMonthYear(year: number, monthIndex: number, locale?: string | null): string;
export function getMonthNames(locale?: string | null, style?: 'long' | 'short' | 'narrow'): string[];
export function getWeekdayNames(locale?: string | null, style?: 'long' | 'short' | 'narrow'): string[];
export function getCalendarWeekdays(locale?: string | null): string[];
export function parseTimeInput(value: string | null | undefined): string | null;
export function formatFileSize(bytes: number, locale?: string | null): string;

export interface MessageBoxButton<V = unknown> {
  text: React.ReactNode;
  value: V;
  primary?: boolean;
}

export interface DialogOptions<V = unknown> {
  type?: 'info' | 'question' | 'warning' | 'error' | 'prompt' | (string & {});
  title?: React.ReactNode;
  input?: string;
  buttons?: Array<MessageBoxButton<V>>;
  width?: number | string;
}

export interface DialogAPI {
  alert<V = boolean>(text: React.ReactNode, options?: DialogOptions<V>): Promise<V>;
  confirm<V = boolean>(text: React.ReactNode, options?: DialogOptions<V>): Promise<V>;
  prompt(text: React.ReactNode, options?: DialogOptions<string | null> & { value?: string }): Promise<string | null>;
}

export type DeskUIMessageType = 'info' | 'success' | 'warning' | 'error' | (string & {});
export interface MessageOptions {
  text: React.ReactNode;
  title?: React.ReactNode;
  type?: DeskUIMessageType;
  icon?: string;
  expire?: number;
}
export interface MessageAPI {
  (text: string): string;
  (options: MessageOptions): string;
}

export interface DeskUIContextValue {
  /** Resolved theme. Automatic mode returns `flat` or `flat-dark`. */
  theme: DeskUITheme;
  locale: DeskUILocale;
  intlLocale: DeskUIIntlLocale;
  themes: readonly DeskUIThemeDefinition[];
  t(key: DeskUILocaleKey, params?: DeskUITranslateParams): string;
  layer: HTMLElement | null;
  showContextMenu(event: React.MouseEvent, items: MenuItem[], onSelect?: (id: string | undefined, item: MenuCommand) => void): void;
  dialog: DialogAPI;
  message: MessageAPI;
}

export interface DeskUIProviderProps {
  theme?: DeskUITheme;
  locale?: DeskUILocale;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}
export function DeskUIProvider(props: DeskUIProviderProps): React.JSX.Element;
export function useDeskUI(): DeskUIContextValue;
export function useContextMenu(): DeskUIContextValue['showContextMenu'];
export function useDialog(): DialogAPI;
export function useMessage(): MessageAPI;

/* ============================== ikon ============================== */

export interface IconProps {
  name: string;
  size?: number;
  className?: string;
  style?: React.CSSProperties;
  title?: string;
}
export function Icon(props: IconProps): React.JSX.Element | null;
export function registerIcon(name: string, path: string): void;
export function iconNames(): string[];

/* ============================= hotkeys ============================ */

export interface HotkeyBinding {
  /** Matches a menu item's `id` so the menu displays this shortcut. */
  id?: string;
  /** Such as `Mod+S`. `Mod` is Command on macOS and Ctrl elsewhere. The menu displays the first entry of an array. */
  keys: string | readonly string[];
  handler: (event: KeyboardEvent) => void;
  /** Set to `false` to leave the key to the browser. Defaults to `true`. */
  enabled?: boolean;
  /** Overrides whether the shortcut runs while focus is in a text field or select. */
  allowInInput?: boolean;
  /** Run again while the key is held down. Defaults to `false`. */
  repeat?: boolean;
}
export function useHotkeys(bindings: readonly HotkeyBinding[]): void;

/* ============================== popup ============================= */

export interface PopupProps {
  x: number;
  y: number;
  flipX?: number;
  flipY?: number;
  minWidth?: number | string;
  onClose?: () => void;
  ignoreRef?: { current: HTMLElement | null };
  portal?: boolean;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
  onKeyDown?: React.KeyboardEventHandler<HTMLDivElement>;
}
export function Popup(props: PopupProps): React.JSX.Element | null;

/* ============================== menu ============================== */

export interface MenuSeparator { type: 'separator' }
export interface MenuCommand {
  id?: string;
  text?: React.ReactNode;
  icon?: string;
  /** Overrides the shortcut registered for this `id` with `useHotkeys`. Pass `null` to hide it. */
  hotkey?: React.ReactNode;
  disabled?: boolean;
  checked?: boolean;
  items?: MenuItem[];
  onClick?: (item: MenuCommand) => void;
  type?: string;
}
export type MenuItem = '-' | MenuSeparator | MenuCommand;

export interface MenuListProps {
  items: MenuItem[];
  x: number;
  y: number;
  flipX?: number;
  flipY?: number;
  onSelect?: (id: string | undefined, item: MenuCommand) => void;
  onClose?: () => void;
  ignoreRef?: { current: HTMLElement | null };
  nested?: boolean;
  focus?: 'first' | 'last' | false;
  labelledBy?: string;
  triggerRef?: React.RefObject<HTMLElement>;
}
export function MenuList(props: MenuListProps): React.JSX.Element;

export interface MenuBarProps {
  items: MenuCommand[];
  onSelect?: (id: string | undefined, item: MenuCommand) => void;
  className?: string;
  children?: React.ReactNode;
}
export function MenuBar(props: MenuBarProps): React.JSX.Element;

/* ============================= tombol ============================= */

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'primary' | 'danger' | 'flat' | (string & {});
  icon?: string;
  size?: 'sm' | 'lg' | (string & {});
  block?: boolean;
  tooltip?: string;
  hotkey?: string;
}
export const Button: React.ForwardRefExoticComponent<ButtonProps & React.RefAttributes<HTMLButtonElement>>;

export interface ButtonGroupProps {
  children?: React.ReactNode;
  className?: string;
}
export function ButtonGroup(props: ButtonGroupProps): React.JSX.Element;

export interface ToolbarProps {
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}
export function Toolbar(props: ToolbarProps): React.JSX.Element;

export interface ToolButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon?: string;
  text?: React.ReactNode;
  active?: boolean;
  showText?: boolean;
  tooltip?: string;
  hotkey?: string;
}
export const ToolButton: React.ForwardRefExoticComponent<ToolButtonProps & React.RefAttributes<HTMLButtonElement>>;

export interface ToolMenuButtonProps {
  icon?: string;
  text?: React.ReactNode;
  items: MenuItem[];
  onSelect?: (id: string | undefined, item: MenuCommand) => void;
  showText?: boolean;
  title?: string;
  tooltip?: string;
  hotkey?: string;
}
export const ToolMenuButton: React.ForwardRefExoticComponent<ToolMenuButtonProps & React.RefAttributes<HTMLButtonElement>>;
export function ToolSeparator(): React.JSX.Element;
export function ToolSpacer(): React.JSX.Element;
export function ToolLabel(props: { children?: React.ReactNode }): React.JSX.Element;

export interface StatusBarProps {
  children?: React.ReactNode;
  className?: string;
}
export function StatusBar(props: StatusBarProps): React.JSX.Element;
export interface StatusItemProps {
  children?: React.ReactNode;
  icon?: string;
  grow?: boolean;
  className?: string;
}
export function StatusItem(props: StatusItemProps): React.JSX.Element;

export interface ProgressProps {
  'aria-label'?: string;
  'aria-labelledby'?: string;
  value?: number;
  max?: number;
  label?: React.ReactNode | false;
  className?: string;
}
export function Progress(props: ProgressProps): React.JSX.Element;

/* ============================= layout ============================= */

export interface PaneProps {
  size?: number;
  min?: number;
  max?: number;
  collapsible?: boolean;
  collapsed?: boolean;
  className?: string;
  children?: React.ReactNode;
}
export function Pane(props: PaneProps): React.ReactNode;

export interface SplitterProps {
  direction?: 'horizontal' | 'vertical';
  stateKey?: string;
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}
export function Splitter(props: SplitterProps): React.JSX.Element;

export interface PanelProps {
  title?: React.ReactNode;
  icon?: string;
  tools?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  padded?: boolean;
  footer?: React.ReactNode;
  collapsible?: boolean;
  defaultCollapsed?: boolean;
}
export function Panel(props: PanelProps): React.JSX.Element;

export interface TabItem<ID = string> {
  id: ID;
  text: React.ReactNode;
  icon?: string;
  closable?: boolean;
  content?: React.ReactNode;
}
export interface TabsProps<ID = string> {
  items: Array<TabItem<ID>>;
  active?: ID;
  defaultActive?: ID;
  onChange?: (id: ID) => void;
  onClose?: (id: ID) => void;
  extra?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  keepAlive?: boolean;
}
export function Tabs<ID = string>(props: TabsProps<ID>): React.JSX.Element;

/* ============================= window ============================= */

export interface DesktopProps {
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  taskbar?: boolean;
}
export function Desktop(props: DesktopProps): React.JSX.Element;

export interface TitleBarProps {
  icon?: string;
  title?: React.ReactNode;
  titleId?: string;
  onClose?: () => void;
  onMinimize?: (() => void) | null;
  onMaximize?: (() => void) | null;
  maximized?: boolean;
  onPointerDown?: React.PointerEventHandler<HTMLDivElement>;
  onDoubleClick?: React.MouseEventHandler<HTMLDivElement>;
}
export function TitleBar(props: TitleBarProps): React.JSX.Element;

export interface WindowProps {
  id?: string;
  stateKey?: string;
  title?: React.ReactNode;
  modal?: boolean;
  initialFocusRef?: React.RefObject<HTMLElement>;
  'aria-label'?: string;
  icon?: string;
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  minWidth?: number;
  minHeight?: number;
  resizable?: boolean;
  maximizable?: boolean;
  minimizable?: boolean;
  onClose?: () => void;
  children?: React.ReactNode;
  footer?: React.ReactNode;
  toolbar?: React.ReactNode;
  padded?: boolean;
  className?: string;
  defaultMaximized?: boolean;
}
export function Window(props: WindowProps): React.JSX.Element | null;

/* ============================= dialog ============================= */

export interface DialogProps {
  open?: boolean;
  title?: React.ReactNode;
  initialFocusRef?: React.RefObject<HTMLElement>;
  'aria-label'?: string;
  icon?: string;
  onClose?: () => void;
  children?: React.ReactNode;
  footer?: React.ReactNode;
  width?: number | string;
  className?: string;
  padded?: boolean;
}
export function Dialog(props: DialogProps): React.JSX.Element | null;

export interface MessageBoxProps<V = unknown> {
  type?: 'info' | 'question' | 'warning' | 'error' | 'prompt' | (string & {});
  title?: React.ReactNode;
  text?: React.ReactNode;
  input?: string;
  buttons: Array<MessageBoxButton<V>>;
  onDone: (value: V | string | null | undefined) => void;
  width?: number | string;
}
export function MessageBox<V = unknown>(props: MessageBoxProps<V>): React.JSX.Element;

/* ============================== grid ============================== */

export type GridRowId = string | number;
export interface GridRow {
  id: GridRowId;
  items?: GridRow[];
  open?: boolean;
  icon?: string | false;
  [key: string]: unknown;
}
export type GridSelection = 'single' | 'multi' | 'none';
export type GridSortDirection = 'asc' | 'desc';
export type GridLoadMode = 'page' | 'infinite';
export interface GridRequest {
  /** Zero-based page index. */
  page: number;
  pageSize: number;
  sort: { id: string; dir: GridSortDirection } | null;
  filter: Record<string, string>;
  group: string | null;
}
export interface GridResponse<Row extends GridRow = GridRow> {
  rows: Row[];
  /** Total number of rows matching this query across all pages. */
  total: number;
}
export type GridColumnType = 'text' | 'number' | 'date' | 'check' | (string & {});
export type GridSummary = 'sum' | 'avg' | 'min' | 'max' | 'count';

export interface GridColumn<Row extends GridRow = GridRow> {
  id: string;
  header: React.ReactNode;
  width?: number;
  minWidth?: number;
  align?: 'left' | 'right' | 'center' | (string & {});
  hidden?: boolean;
  sortable?: boolean;
  editable?: boolean;
  /** Return a message to reject a proposed cell value. */
  validate?: (value: unknown, row: Row) => string | null | void;
  options?: Array<string | number>;
  type?: GridColumnType;
  format?: (value: unknown, row: Row) => React.ReactNode;
  render?: (row: Row) => React.ReactNode;
  value?: (row: Row) => unknown;
  sortValue?: (row: Row) => unknown;
  filter?: 'text' | 'select';
  /** Choices for a select filter in server mode. */
  filterOptions?: Array<string | number>;
  summary?: GridSummary | ((rows: Row[]) => unknown);
  summaryFormat?: (value: unknown) => React.ReactNode;
  tooltip?: boolean;
  cellClass?: (row: Row) => string | undefined;
}

export interface GridProps<Row extends GridRow = GridRow> {
  columns: Array<GridColumn<Row>>;
  data: Row[];
  stateKey?: string;
  rowHeight?: number;
  selection?: GridSelection;
  selected?: GridRowId[];
  defaultSelected?: GridRowId[];
  onSelectionChange?: (selected: GridRowId[]) => void;
  onCellEdit?: (rowId: GridRowId, columnId: string, value: unknown, row: Row) => void;
  onRowDoubleClick?: (row: Row) => void;
  onContextMenu?: (event: React.MouseEvent, row: Row) => void;
  rowNumbers?: boolean;
  /** Number of leading columns frozen on the left edge. */
  leftSplit?: number;
  /** Number of trailing columns frozen on the right edge. */
  rightSplit?: number;
  /**
   * Drag a header onto another header to move the column before or after it,
   * or use "Move column left/right" in the header menu. Moves never cross the
   * frozen-left, scrolling, and frozen-right sections.
   */
  reorderable?: boolean;
  /**
   * Controlled column order as an array of column ids. Hidden columns keep
   * their place. Unknown ids are ignored; columns missing from the list keep
   * their position relative to the other columns.
   */
  columnOrder?: string[];
  /** Initial column order for the uncontrolled variant. */
  defaultColumnOrder?: string[];
  /** Called with the ids of all columns in display order after a reorder. */
  onColumnOrderChange?: (ids: string[]) => void;
  groupBy?: string | null;
  defaultGroupBy?: string | null;
  onGroupByChange?: (columnId: string | null) => void;
  groupable?: boolean;
  treeColumn?: string;
  footerSummary?: boolean;
  emptyText?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  footer?: React.ReactNode;
  getRowClass?: (row: Row) => string | undefined;
  onDataView?: (rows: Row[]) => void;
  loading?: boolean;
}
export interface GridServerProps<Row extends GridRow = GridRow> extends Omit<GridProps<Row>, 'data' | 'treeColumn'> {
  data?: never;
  treeColumn?: never;
  onRequest: (query: GridRequest, signal: AbortSignal) => GridResponse<Row> | Promise<GridResponse<Row>>;
  loadMode?: GridLoadMode;
  pageSize?: number;
  /** Change to reset to the first page and request fresh rows. */
  requestKey?: string | number;
}
export interface GridExportRowEntry<Row extends GridRow = GridRow> {
  kind: 'row';
  row: Row;
  /** Tree depth; 0 for flat rows. */
  level: number;
}
export interface GridExportGroupEntry<Row extends GridRow = GridRow> {
  kind: 'group';
  /** The grouping column definition, which may itself be hidden. */
  column: GridColumn<Row>;
  key: unknown;
  rows: Row[];
  level: number;
}
export type GridExportItem<Row extends GridRow = GridRow> = GridExportRowEntry<Row> | GridExportGroupEntry<Row>;
/**
 * Plain snapshot of the Grid view returned by `GridHandle.getExportData()`.
 * Rows come in the current filtered and sorted order; collapsed groups and
 * tree nodes are included in full. In server mode only the loaded rows appear.
 */
export interface GridExportData<Row extends GridRow = GridRow> {
  /** Visible columns in display order with their current pixel widths. */
  columns: Array<GridColumn<Row>>;
  rows: Array<GridExportItem<Row>>;
  groupBy: string | null;
  treeColumn: string | null;
  locale: DeskUILocale;
}
/** Input accepted by `gridToXLSX` and `gridToPDF`: a Grid snapshot or plain columns + rows. */
export interface GridExportSource<Row extends GridRow = GridRow> {
  columns: Array<GridColumn<Row>>;
  rows: Array<GridExportItem<Row>> | Row[];
  groupBy?: string | null;
  treeColumn?: string | null;
  locale?: DeskUILocale | string;
}
export interface GridXlsxOptions {
  sheetName?: string;
  /** Set to `false` to omit the summary totals row. */
  totals?: boolean;
  title?: string;
}
export interface GridPdfFont {
  name: string;
  /** TrueType font file. */
  data: ArrayBuffer | Uint8Array | string;
  /** Bold variant for headers, groups, and totals; the regular font is used when omitted. */
  boldData?: ArrayBuffer | Uint8Array | string;
}
export interface GridPdfOptions {
  title?: string;
  subtitle?: string;
  /** `auto` switches to landscape when the columns do not fit portrait. */
  orientation?: 'auto' | 'portrait' | 'landscape';
  /** Paper name, or `[width, height]` in millimetres. Default: `a4`. */
  pageSize?: 'a4' | 'letter' | 'legal' | 'f4' | [number, number];
  /** Page margin in millimetres. */
  margin?: number | { all?: number; top?: number; right?: number; bottom?: number; left?: number };
  /** Table font size in points. Default: 9. */
  fontSize?: number;
  /** Needed for text outside Western European scripts. */
  font?: GridPdfFont;
  /** Set to `false` to hide page numbers, or pass a function to build the label. */
  pageNumbers?: boolean | ((page: number, pages: number) => string);
  /** Set to `false` to omit the summary totals row. */
  totals?: boolean;
}
export interface GridHandle {
  /** Scrolls to a row in the current visible view and returns whether it was found. */
  scrollToRow(id: GridRowId): boolean;
  /** Returns a copy of the selected row IDs. */
  getSelected(): GridRowId[];
  /** Applies or clears the filter for a known column and reports whether it exists. */
  setFilter(columnId: string, value?: string | number | null): boolean;
  /** Serializes the current view and visible columns to CSV. */
  exportCSV(separator?: string): string;
  /**
   * Returns a plain snapshot of the current view for file exporters such as
   * `gridToXLSX` from `deskui/grid-xlsx`. In server mode the snapshot only
   * contains the rows already loaded, with no skeleton or placeholder rows.
   */
  getExportData(): GridExportData;
}
export function Grid<Row extends GridRow = GridRow>(
  props: (GridProps<Row> | GridServerProps<Row>) & React.RefAttributes<GridHandle>,
): React.JSX.Element;
export function gridToCSV<Row extends GridRow = GridRow>(columns: Array<GridColumn<Row>>, rows: Row[], separator?: string): string;
export function aggregate<Row extends GridRow = GridRow>(column: GridColumn<Row>, rows: Row[]): unknown;

/* ============================= ribbon ============================= */

export interface RibbonItem {
  id?: string;
  text?: React.ReactNode;
  icon?: string;
  size?: 'large' | 'small';
  items?: MenuItem[];
  active?: boolean;
  disabled?: boolean;
  tooltip?: string;
  hotkey?: React.ReactNode;
  onClick?: (item: RibbonItem) => void;
  type?: 'custom' | string;
  render?: () => React.ReactNode;
}
export interface RibbonGroup {
  text?: React.ReactNode;
  items: Array<RibbonItem | '-'>;
}
export interface RibbonTab<ID = string> {
  id: ID;
  text: React.ReactNode;
  groups: RibbonGroup[];
  accent?: boolean;
  onClick?: () => void;
}
export interface RibbonProps<ID = string> {
  tabs: Array<RibbonTab<ID>>;
  active?: ID;
  defaultActive?: ID;
  onTabChange?: (id: ID) => void;
  onClick?: (id: string | undefined, item: RibbonItem | MenuCommand) => void;
  extra?: React.ReactNode;
  className?: string;
  collapsible?: boolean;
}
export function Ribbon<ID = string>(props: RibbonProps<ID>): React.JSX.Element;

/* ============================= sidebar ============================ */

export interface SidebarItem<ID = string> {
  id: ID;
  text?: React.ReactNode;
  icon?: string;
  badge?: React.ReactNode;
  items?: Array<SidebarItem<ID> | '-' | { type: 'title'; text: React.ReactNode }>;
  open?: boolean;
  type?: string;
}
export interface SidebarProps<ID = string> {
  items: Array<SidebarItem<ID> | '-' | { type: 'title'; text: React.ReactNode }>;
  selected?: ID | null;
  defaultSelected?: ID | null;
  onSelect?: (id: ID | null) => void;
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapse?: (collapsed: boolean) => void;
  header?: React.ReactNode;
  footer?: React.ReactNode | ((collapsed: boolean) => React.ReactNode);
  width?: number;
  className?: string;
}
export function Sidebar<ID = string>(props: SidebarProps<ID>): React.JSX.Element;

/* ============================ accordion =========================== */

export interface AccordionItem<ID = string> {
  id: ID;
  title: React.ReactNode;
  icon?: string;
  content?: React.ReactNode;
  open?: boolean;
}
export interface AccordionProps<ID = string> {
  items: Array<AccordionItem<ID>>;
  multi?: boolean;
  className?: string;
  style?: React.CSSProperties;
}
export function Accordion<ID = string>(props: AccordionProps<ID>): React.JSX.Element;

/* ============================ koleksi ============================= */

export interface IdentifiedItem<ID = string> {
  id: ID;
  text?: React.ReactNode;
  value?: React.ReactNode;
  [key: string]: unknown;
}

export interface ListProps<Item extends IdentifiedItem = IdentifiedItem> {
  'aria-label'?: string;
  'aria-labelledby'?: string;
  data: Item[];
  template?: (item: Item) => React.ReactNode;
  selected?: Array<Item['id']>;
  defaultSelected?: Array<Item['id']>;
  onSelectionChange?: (selected: Array<Item['id']>) => void;
  multiselect?: boolean;
  onItemDoubleClick?: (item: Item) => void;
  onReorder?: (items: Item[]) => void;
  itemHeight?: number;
  virtualThreshold?: number;
  loading?: boolean;
  className?: string;
  style?: React.CSSProperties;
  emptyText?: React.ReactNode;
}
export function List<Item extends IdentifiedItem = IdentifiedItem>(props: ListProps<Item>): React.JSX.Element;

export interface DataViewProps<Item extends IdentifiedItem = IdentifiedItem> {
  data: Item[];
  template?: (item: Item) => React.ReactNode;
  minItemWidth?: number;
  gap?: number;
  selected?: Array<Item['id']>;
  defaultSelected?: Array<Item['id']>;
  onSelectionChange?: (selected: Array<Item['id']>) => void;
  multiselect?: boolean;
  onItemDoubleClick?: (item: Item) => void;
  loading?: boolean;
  className?: string;
  style?: React.CSSProperties;
  emptyText?: React.ReactNode;
}
export function DataView<Item extends IdentifiedItem = IdentifiedItem>(props: DataViewProps<Item>): React.JSX.Element;

export interface PaginationProps {
  page?: number;
  defaultPage?: number;
  onChange?: (page: number) => void;
  total: number;
  pageSize: number;
  onPageSizeChange?: (pageSize: number) => void;
  pageSizes?: number[];
  className?: string;
}
export function Pagination(props: PaginationProps): React.JSX.Element;

export interface TooltipProps {
  text: React.ReactNode;
  children?: React.ReactNode;
  placement?: 'bottom' | 'top' | 'right' | 'left';
  delay?: number;
  disabled?: boolean;
}
export function Tooltip(props: TooltipProps): React.JSX.Element;

/* ============================== chart ============================= */

export type ChartType = 'bar' | 'barH' | 'stacked' | 'line' | 'area' | 'pie' | 'donut';
export interface ChartSeries<Row = Record<string, unknown>> {
  value: keyof Row & string;
  text: React.ReactNode;
  color?: string;
}
export interface ChartProps<Row extends Record<string, unknown> = Record<string, unknown>> {
  type?: ChartType;
  data: Row[];
  category: keyof Row & string;
  series: Array<ChartSeries<Row>>;
  height?: number;
  legend?: boolean;
  format?: (value: number) => string;
  axisFormat?: (value: number) => string;
  className?: string;
  style?: React.CSSProperties;
  title?: string;
  loading?: boolean;
}
export const Chart: <Row extends Record<string, unknown> = Record<string, unknown>>(props: ChartProps<Row>) => React.JSX.Element;

/* ============================= skeleton =========================== */

export interface SkeletonProps {
  width?: number | string;
  height?: number | string;
  radius?: number | string;
  circle?: boolean;
  className?: string;
  style?: React.CSSProperties;
  animated?: boolean;
}
export function Skeleton(props: SkeletonProps): React.JSX.Element;
export interface SkeletonTextProps {
  lines?: number;
  lineHeight?: number;
  gap?: number;
  lastWidth?: number | string;
  className?: string;
}
export function SkeletonText(props: SkeletonTextProps): React.JSX.Element;
export interface SkeletonTableProps {
  rows?: number;
  columns?: number;
  rowHeight?: number;
  header?: boolean;
  className?: string;
}
export function SkeletonTable(props: SkeletonTableProps): React.JSX.Element;
export interface SkeletonCardsProps {
  count?: number;
  minItemWidth?: number;
  height?: number;
  className?: string;
}
export function SkeletonCards(props: SkeletonCardsProps): React.JSX.Element;
export interface SkeletonChartProps {
  height?: number;
  bars?: number;
  className?: string;
}
export function SkeletonChart(props: SkeletonChartProps): React.JSX.Element;
export interface SkeletonListProps {
  count?: number;
  avatar?: boolean;
  className?: string;
}
export function SkeletonList(props: SkeletonListProps): React.JSX.Element;

/* ============================ formulir ============================ */

export interface FormProps extends Omit<React.FormHTMLAttributes<HTMLFormElement>, 'onSubmit'> {
  /**
   * Default width in pixels for left-aligned `Field` labels.
   * @default 110
   */
  labelWidth?: number;
  /**
   * Placement of `Field` labels relative to their controls.
   * @default 'left'
   */
  labelPosition?: 'left' | 'top';
  /** Called with the submit event after `preventDefault()` when all mounted `Field` validators pass. */
  onSubmit?: React.FormEventHandler<HTMLFormElement>;
}
export const Form: React.ForwardRefExoticComponent<FormProps & React.RefAttributes<HTMLFormElement>>;

export interface FieldControlProps {
  /** Generated or `htmlFor` ID connecting the control to the field `<label>`. */
  id: string;
  /** Present as `true` when the field displays an active validation or `error` message. */
  'aria-invalid'?: true;
  /** ID of the field hint or error element when one is rendered. */
  'aria-describedby'?: string;
}

export interface FieldProps {
  /** Label content rendered beside or above the control. */
  label?: React.ReactNode;
  /** Control node, or a render function receiving `FieldControlProps` for automatic ARIA wiring. */
  children?: React.ReactNode | ((control: FieldControlProps) => React.ReactNode);
  /** Helper text displayed below the control when there is no active error. */
  hint?: React.ReactNode;
  /** External or server validation error message displayed below the control. */
  error?: React.ReactNode;
  /** Return an error message when the submitted values are invalid. */
  validate?: (values: FormData) => string | null | void;
  /**
   * Appends a visual required marker (`*`) to the label.
   * @default false
   */
  required?: boolean;
  /** Overrides the parent `Form` `labelWidth` in pixels for this field when labels are on the left. */
  labelWidth?: number;
  /** Explicit target control ID for `<label>`; defaults to a generated ID when `children` is a function. */
  htmlFor?: string;
  /** Additional CSS class names for the field wrapper. */
  className?: string;
}
export function Field(props: FieldProps): React.JSX.Element;
export interface FieldSetProps {
  /** Caption rendered inside the `<fieldset>` `<legend>` element. */
  legend?: React.ReactNode;
  /** Fields or controls grouped inside the fieldset. */
  children?: React.ReactNode;
  /** Additional CSS class names for the `<fieldset>` element. */
  className?: string;
}
export function FieldSet(props: FieldSetProps): React.JSX.Element;
export interface FormRowProps {
  /** Fields or controls arranged side by side in a wrapping flex row. */
  children?: React.ReactNode;
}
export function FormRow(props: FormRowProps): React.JSX.Element;

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  /** Leading icon name rendered inside an input wrapper. */
  icon?: string;
}
export const Input: React.ForwardRefExoticComponent<InputProps & React.RefAttributes<HTMLInputElement>>;

/** Props for `TextArea`; forwards all standard HTML `<textarea>` attributes. */
export interface TextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}
export const TextArea: React.ForwardRefExoticComponent<TextAreaProps & React.RefAttributes<HTMLTextAreaElement>>;

export interface NumberInputProps {
  /** Controlled numeric value. */
  value?: number;
  /**
   * Initial numeric value in uncontrolled mode.
   * @default 0
   */
  defaultValue?: number;
  /** Called when a new numeric value is committed via blur, arrow keys, or spin buttons. */
  onChange?: (value: number) => void;
  /**
   * Increment and decrement amount for arrow keys and spin buttons.
   * @default 1
   */
  step?: number;
  /**
   * Minimum allowed value.
   * @default -Infinity
   */
  min?: number;
  /**
   * Maximum allowed value.
   * @default Infinity
   */
  max?: number;
  /** Additional CSS class names for the outer wrapper. */
  className?: string;
  /** Inline styles applied to the outer wrapper. */
  style?: React.CSSProperties;
  /** ID attribute applied to the inner `<input>` element. */
  id?: string;
  /**
   * Disables typing and spin buttons.
   * @default false
   */
  disabled?: boolean;
}
export const NumberInput: React.ForwardRefExoticComponent<NumberInputProps & React.RefAttributes<HTMLInputElement>>;

export interface CheckboxProps {
  /** Controlled checked state. */
  checked?: boolean;
  /**
   * Initial checked state in uncontrolled mode.
   * @default false
   */
  defaultChecked?: boolean;
  /** Called with the next boolean state when toggled. */
  onChange?: (checked: boolean) => void;
  /** Text or node displayed next to the checkbox box. */
  label?: React.ReactNode;
  /**
   * Disables user interaction.
   * @default false
   */
  disabled?: boolean;
  /** ID attribute applied to the underlying `<input type="checkbox">`. */
  id?: string;
}
export const Checkbox: React.ForwardRefExoticComponent<CheckboxProps & React.RefAttributes<HTMLInputElement>>;

export interface SwitchProps {
  /** Controlled on/off state. */
  checked?: boolean;
  /**
   * Initial on/off state in uncontrolled mode.
   * @default false
   */
  defaultChecked?: boolean;
  /** Called with the next boolean state when toggled. */
  onChange?: (checked: boolean) => void;
  /** Text or node displayed beside the switch track. */
  label?: React.ReactNode;
  /**
   * Disables user interaction.
   * @default false
   */
  disabled?: boolean;
  /** ID attribute applied to the underlying `<input role="switch">`. */
  id?: string;
}
export const Switch: React.ForwardRefExoticComponent<SwitchProps & React.RefAttributes<HTMLInputElement>>;

export interface RadioGroupProps<T extends ChoiceValue = ChoiceValue> {
  /** Radio choices as primitive values or `{ value, text }` objects. */
  options: Array<T | ChoiceOption<T>>;
  /** Controlled selected option value. */
  value?: T;
  /** Initial selected option value in uncontrolled mode. */
  defaultValue?: T;
  /** Called with the newly selected option value. */
  onChange?: (value: T) => void;
  /** Shared `name` attribute for the radio inputs; auto-generated when omitted. */
  name?: string;
  /**
   * Arranges radio options horizontally with wrapping instead of vertically.
   * @default true
   */
  inline?: boolean;
}
export const RadioGroup: <T extends ChoiceValue = ChoiceValue>(props: RadioGroupProps<T> & React.RefAttributes<HTMLDivElement>) => React.JSX.Element;

export interface ComboProps<T extends ChoiceValue = ChoiceValue> {
  /** Selectable options as primitive values or `{ value, text, icon }` objects. */
  options: Array<T | ComboOption<T>>;
  /** Controlled selected value, or `null` when empty. */
  value?: T | null;
  /**
   * Initial selected value in uncontrolled mode.
   * @default null
   */
  defaultValue?: T | null;
  /** Called with the chosen option value. */
  onChange?: (value: T) => void;
  /** Placeholder text shown when no option is selected. */
  placeholder?: string;
  /**
   * Allows typing in the input to filter options; set to `false` for a read-only select box.
   * @default true
   */
  editable?: boolean;
  /**
   * Disables opening and editing the combo box.
   * @default false
   */
  disabled?: boolean;
  /** Additional CSS class names for the combo wrapper. */
  className?: string;
  /** Inline styles applied to the combo wrapper. */
  style?: React.CSSProperties;
  /** ID attribute applied to the `<input role="combobox">` element. */
  id?: string;
}
export const Combo: <T extends ChoiceValue = ChoiceValue>(props: ComboProps<T> & React.RefAttributes<HTMLInputElement>) => React.JSX.Element;

export const MONTHS: readonly string[];
export const DAYS: readonly string[];

export interface CalendarProps {
  /** Controlled selected local date in `'YYYY-MM-DD'` format, or `null`. */
  value?: string | null;
  /**
   * Initial selected local date in `'YYYY-MM-DD'` format in uncontrolled mode.
   * @default null
   */
  defaultValue?: string | null;
  /** Called with `'YYYY-MM-DD'` when a date or the Today button is clicked. */
  onChange?: (value: string) => void;
  /** Additional CSS class names for the calendar container. */
  className?: string;
}
export const Calendar: React.ForwardRefExoticComponent<CalendarProps & React.RefAttributes<HTMLDivElement>>;

export interface DatePickerProps {
  /** Controlled local date in `'YYYY-MM-DD'` format, or `null`. */
  value?: string | null;
  /**
   * Initial local date in `'YYYY-MM-DD'` format in uncontrolled mode.
   * @default null
   */
  defaultValue?: string | null;
  /** Called with `'YYYY-MM-DD'` when a valid date is selected or typed, or `null` when cleared. */
  onChange?: (value: string | null) => void;
  /** Input placeholder; defaults to the active locale date placeholder (`'dd/mm/yyyy'`). */
  placeholder?: string;
  /**
   * Disables typing and opening the calendar popup.
   * @default false
   */
  disabled?: boolean;
  /** Additional CSS class names for the outer wrapper. */
  className?: string;
  /** Inline styles applied to the outer wrapper. */
  style?: React.CSSProperties;
  /** ID attribute applied to the text `<input>`. */
  id?: string;
}
export const DatePicker: React.ForwardRefExoticComponent<DatePickerProps & React.RefAttributes<HTMLInputElement>>;

export type MaskedInputPreset = 'nik' | 'npwp' | 'phone';
export type MaskedInputMask = MaskedInputPreset | (string & {});

export interface MaskedInputChangeMeta {
  /** Displayed string including mask separators and literals. */
  formatted: string;
  /** Whether the raw value satisfies the mask length and format requirements. */
  complete: boolean;
}

export interface MaskedInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'defaultValue' | 'onChange'> {
  /** Preset name (`'nik'`, `'npwp'`, `'phone'`) or custom pattern using `9` (digit), `A` (ASCII letter), `*` (alphanumeric), and literals. */
  mask: MaskedInputMask;
  /** Controlled raw or formatted string (normalized to characters matching the mask). */
  value?: string;
  /**
   * Initial value in uncontrolled mode.
   * @default ''
   */
  defaultValue?: string;
  /** Called on edit with the unformatted raw string and `{ formatted, complete }` metadata. */
  onChange?: (raw: string, meta: MaskedInputChangeMeta) => void;
}
export const MaskedInput: React.ForwardRefExoticComponent<MaskedInputProps & React.RefAttributes<HTMLInputElement>>;

export interface CurrencyInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'defaultValue' | 'onChange' | 'min' | 'max'> {
  /** Controlled numeric amount, or `null` when empty. */
  value?: number | null;
  /**
   * Initial numeric amount in uncontrolled mode.
   * @default null
   */
  defaultValue?: number | null;
  /** Called with the rounded number (or `null` when cleared) on edit and when clamped on blur or `Enter`. */
  onChange?: (value: number | null) => void;
  /**
   * Currency code prefix shown inside the field and announced via `aria-describedby`; pass `''` to hide.
   * @default 'IDR'
   */
  currency?: string;
  /**
   * Number of fractional digits (`0` to `10`), rounded half away from zero.
   * @default 0
   */
  decimals?: number;
  /** Minimum allowed value, applied on blur and before `Enter` submits a form. */
  min?: number;
  /** Maximum allowed value, applied on blur and before `Enter` submits a form. */
  max?: number;
  /**
   * Allows negative numbers entered with a leading `-`.
   * @default false
   */
  allowNegative?: boolean;
}
export const CurrencyInput: React.ForwardRefExoticComponent<CurrencyInputProps & React.RefAttributes<HTMLInputElement>>;

/* ========================= kontrol tambahan ======================== */

interface SliderBaseProps {
  /**
   * Minimum track value.
   * @default 0
   */
  min?: number;
  /**
   * Maximum track value.
   * @default 100
   */
  max?: number;
  /**
   * Snap increment for pointer dragging and keyboard movement.
   * @default 1
   */
  step?: number;
  /** Pass `true` for five evenly spaced tick labels, or an array of explicit tick values. */
  ticks?: boolean | number[];
  /**
   * Displays a value tooltip above the thumb on hover, focus, or drag.
   * @default true
   */
  tooltip?: boolean;
  /** Custom formatter for thumb tooltips and tick labels; defaults to locale number formatting. */
  format?: (value: number) => React.ReactNode;
  /**
   * Disables pointer and keyboard interaction.
   * @default false
   */
  disabled?: boolean;
  /** Additional CSS class names for the slider container. */
  className?: string;
  /** Accessible `aria-label` applied to the slider thumb(s). */
  label?: string;
}
export interface SliderSingleProps extends SliderBaseProps {
  /**
   * Selects single-thumb mode.
   * @default false
   */
  range?: false;
  /** Controlled numeric value. */
  value?: number;
  /** Initial value in uncontrolled mode; defaults to `min`. */
  defaultValue?: number;
  /** Called with the snapped numeric value when moved. */
  onChange?: (value: number) => void;
}
export interface SliderRangeProps extends SliderBaseProps {
  /** Enables dual-thumb `[start, end]` range selection. */
  range: true;
  /** Controlled `[start, end]` range tuple. */
  value?: [number, number];
  /** Initial range tuple in uncontrolled mode; defaults to `[min, max]`. */
  defaultValue?: [number, number];
  /** Called with the updated `[start, end]` tuple when either thumb moves. */
  onChange?: (value: [number, number]) => void;
}
export type SliderProps = SliderSingleProps | SliderRangeProps;
export const Slider: React.ForwardRefExoticComponent<SliderProps & React.RefAttributes<HTMLDivElement>>;

export interface TimePickerProps {
  /** Controlled 24-hour time string in `'HH:mm'` format, or `null`. */
  value?: string | null;
  /**
   * Initial `'HH:mm'` time string in uncontrolled mode.
   * @default null
   */
  defaultValue?: string | null;
  /** Called with `'HH:mm'` when a valid time is picked or typed, or `null` when cleared. */
  onChange?: (value: string | null) => void;
  /**
   * Interval in minutes between buttons in the minute popup column.
   * @default 5
   */
  minuteStep?: number;
  /** Input placeholder; defaults to the active locale time placeholder (`'hh:mm'`). */
  placeholder?: string;
  /**
   * Disables typing and opening the time popup.
   * @default false
   */
  disabled?: boolean;
  /** Additional CSS class names for the outer wrapper. */
  className?: string;
  /** Inline styles applied to the outer wrapper. */
  style?: React.CSSProperties;
  /** ID attribute applied to the text `<input>`. */
  id?: string;
}
export const TimePicker: React.ForwardRefExoticComponent<TimePickerProps & React.RefAttributes<HTMLInputElement>>;

export interface ColorPickerProps {
  /** Controlled hex color string (such as `'#1e88e5'`). */
  value?: string;
  /**
   * Initial hex color string in uncontrolled mode.
   * @default '#1e88e5'
   */
  defaultValue?: string;
  /** Called with the updated hex color string from swatches, custom HSV picker, or hex input. */
  onChange?: (value: string) => void;
  /**
   * Renders the color panel directly inline instead of a dropdown combo input.
   * @default false
   */
  inline?: boolean;
  /** Preset 6-digit `#rrggbb` hex colors shown in the palette grid; defaults to 28 built-in swatches. */
  swatches?: string[];
  /** Additional CSS class names for the outer wrapper. */
  className?: string;
}
export const ColorPicker: React.ForwardRefExoticComponent<ColorPickerProps & React.RefAttributes<HTMLInputElement>>;

export interface MultiComboProps<T extends ChoiceValue = ChoiceValue> {
  /** Selectable options as primitive values or `{ value, text }` objects. */
  options: Array<T | ComboOption<T>>;
  /** Controlled array of selected option values. */
  value?: T[];
  /**
   * Initial selected values in uncontrolled mode.
   * @default []
   */
  defaultValue?: T[];
  /** Called with the updated array of selected values when chips or options change. */
  onChange?: (value: T[]) => void;
  /** Placeholder and accessible label for the filter input; defaults to the localized `'Select…'` string. */
  placeholder?: string;
  /** Additional CSS class names for the control container. */
  className?: string;
  /** Inline styles applied to the control container. */
  style?: React.CSSProperties;
}
export const MultiCombo: <T extends ChoiceValue = ChoiceValue>(props: MultiComboProps<T> & React.RefAttributes<HTMLInputElement>) => React.JSX.Element;

export interface CheckboxGroupProps<T extends ChoiceValue = ChoiceValue> {
  /** Checkbox choices as primitive values or `{ value, text }` objects. */
  options: Array<T | ChoiceOption<T>>;
  /** Controlled array of checked option values. */
  value?: T[];
  /**
   * Initial checked values in uncontrolled mode.
   * @default []
   */
  defaultValue?: T[];
  /** Called with the updated array of checked values when toggled. */
  onChange?: (value: T[]) => void;
  /**
   * Arranges checkboxes horizontally with wrapping instead of vertically.
   * @default true
   */
  inline?: boolean;
}
export const CheckboxGroup: <T extends ChoiceValue = ChoiceValue>(props: CheckboxGroupProps<T> & React.RefAttributes<HTMLDivElement>) => React.JSX.Element;

export interface ToggleGroupProps<T extends ChoiceValue = ChoiceValue> {
  /** Segment options as primitive values or `{ value, text, icon, title, hotkey }` objects. */
  options: Array<T | ChoiceOption<T>>;
  /** Controlled active value (`multi={false}`) or array of active values (`multi={true}`). */
  value?: T | T[] | null;
  /** Initial selection in uncontrolled mode; defaults to `[]` when `multi` is `true`, otherwise `null`. */
  defaultValue?: T | T[] | null;
  /** Called with the active value or array of active values when a segment is clicked. */
  onChange?: (value: T | T[]) => void;
  /**
   * Allows multiple segments to stay pressed at once.
   * @default false
   */
  multi?: boolean;
  /** Compact button height when set to `'sm'`. */
  size?: 'sm' | (string & {});
  /**
   * Stretches segments equally to fill the container width.
   * @default false
   */
  full?: boolean;
}
export const ToggleGroup: <T extends ChoiceValue = ChoiceValue>(props: ToggleGroupProps<T> & React.RefAttributes<HTMLDivElement>) => React.JSX.Element;

export interface AvatarProps {
  /**
   * Full name used to derive up to two initials, fallback hue, and image `alt` or tooltip text.
   * @default ''
   */
  name?: string;
  /** Controlled image URL or data URL; falls back to initials or a user icon when empty. */
  src?: string | null;
  /**
   * Initial image URL or data URL in uncontrolled mode.
   * @default null
   */
  defaultSrc?: string | null;
  /**
   * Width and height of the avatar in pixels.
   * @default 48
   */
  size?: number;
  /**
   * Wraps a file input inside the avatar so clicking opens an image chooser.
   * @default false
   */
  editable?: boolean;
  /** Called with the selected image's Base64 data URL when `editable` is `true`. */
  onChange?: (dataUrl: string | null) => void;
  /** Additional CSS class names for the avatar `<label>`. */
  className?: string;
}
export const Avatar: React.ForwardRefExoticComponent<AvatarProps & React.RefAttributes<HTMLLabelElement>>;

export interface UploadedFile {
  /** Unique client-side identifier generated for the list entry. */
  id: string;
  /** Original browser `File` object selected or dropped by the user. */
  file: File;
  /** File name (`file.name`). */
  name: string;
  /** File size in bytes (`file.size`). */
  size: number;
  /** Localized size-limit error message when `size` exceeds `maxSize`, otherwise `null`. */
  error?: string | null;
}
export interface FileUploadProps {
  /** Controlled array of file entries. */
  value?: UploadedFile[];
  /**
   * Initial file entries in uncontrolled mode.
   * @default []
   */
  defaultValue?: UploadedFile[];
  /** Called with the updated `UploadedFile[]` array when files are added or removed. */
  onChange?: (files: UploadedFile[]) => void;
  /** Comma-separated MIME types or file extensions forwarded to `<input type="file">`. */
  accept?: string;
  /**
   * Allows keeping multiple files instead of replacing a single file.
   * @default true
   */
  multiple?: boolean;
  /** Maximum size per file in bytes; larger files receive a localized `error` string on their entry. */
  maxSize?: number;
  /** Additional CSS class names for the upload container. */
  className?: string;
  /** Secondary helper text rendered inside the drop zone. */
  hint?: React.ReactNode;
}
export const FileUpload: React.ForwardRefExoticComponent<FileUploadProps & React.RefAttributes<HTMLInputElement>>;

/* =========================== tree & table ========================= */

export interface TreeNode<ID = string> {
  id: ID;
  text: React.ReactNode;
  icon?: string;
  open?: boolean;
  badge?: React.ReactNode;
  /** Show an expander and request children if items is absent. */
  hasChildren?: boolean;
  items?: Array<TreeNode<ID>>;
  [key: string]: unknown;
}
export interface TreeMove<ID = string> {
  sourceId: ID;
  targetId: ID;
  position: 'before' | 'inside' | 'after';
  parentId: ID | null;
  /** Zero-based index in the destination after removal from the source. */
  index: number;
}
export interface TreeProps<Node extends TreeNode<string | number> = TreeNode> {
  data: Node[];
  selected?: Node['id'] | null;
  defaultSelected?: Node['id'] | null;
  onSelect?: (id: Node['id']) => void;
  checkboxes?: boolean;
  checked?: Array<Node['id']>;
  defaultChecked?: Array<Node['id']>;
  onCheck?: (ids: Array<Node['id']>) => void;
  onDoubleClick?: (node: Node) => void;
  onContextMenu?: (event: React.MouseEvent, node: Node) => void;
  loadChildren?: (node: Node, signal: AbortSignal) => Node[] | Promise<Node[]>;
  /** Change to reset the tree when switching data sources. */
  loadKey?: string | number;
  onMove?: (data: Node[], move: TreeMove<Node['id']>) => void;
  className?: string;
  style?: React.CSSProperties;
  indent?: number;
  'aria-label'?: string;
  'aria-labelledby'?: string;
}
export function Tree<Node extends TreeNode<string | number> = TreeNode>(props: TreeProps<Node>): React.JSX.Element;

export interface TableColumn<Row = Record<string, unknown>> {
  id: keyof Row & string;
  header: React.ReactNode;
  align?: 'left' | 'right' | 'center' | (string & {});
  width?: number | string;
  format?: (value: Row[keyof Row], row: Row) => React.ReactNode;
}
export interface TableProps<Row extends Record<string, unknown> = Record<string, unknown>> {
  columns: Array<TableColumn<Row>>;
  data: Row[];
  striped?: boolean;
  hover?: boolean;
  bordered?: boolean;
  compact?: boolean;
  caption?: React.ReactNode;
  footer?: Partial<Record<keyof Row, React.ReactNode>>;
  className?: string;
  style?: React.CSSProperties;
}
export function Table<Row extends Record<string, unknown> = Record<string, unknown>>(props: TableProps<Row>): React.JSX.Element;

/* ============================ utilitas ============================ */

export function cx(...values: ClassValue[]): string;
/** Triggers a browser download for a Blob and revokes its object URL. */
export function downloadBlob(blob: Blob, filename?: string): void;
