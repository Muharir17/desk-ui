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
  /** Icon name displayed beside the option in `Combo` and `MultiCombo`. */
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
/** A Grid data row. With `treeColumn` set, `items` turns a row into an expandable node. */
export interface GridRow {
  /** Stable, unique row identifier. */
  id: GridRowId;
  /** Child rows displayed under this row in a TreeGrid. */
  items?: GridRow[];
  /** Expand this TreeGrid node on first render. @default false */
  open?: boolean;
  /** Icon name shown before the tree cell text, or `false` to hide the icon. */
  icon?: string | false;
  [key: string]: unknown;
}
export type GridSelection = 'single' | 'multi' | 'none';
export type GridSortDirection = 'asc' | 'desc';
export type GridLoadMode = 'page' | 'infinite';
/** Query passed to `onRequest` whenever server-mode data is (re)loaded. */
export interface GridRequest {
  /** Zero-based page index. */
  page: number;
  /** Requested rows per page, taken from the `pageSize` prop. */
  pageSize: number;
  /** Active sort: a column id and direction, or `null` when unsorted. */
  sort: { id: string; dir: GridSortDirection } | null;
  /** Non-empty header filters as a map of column ids to filter strings. */
  filter: Record<string, string>;
  /** Grouping column id, or `null` when rows are not grouped. */
  group: string | null;
}
/** Result that `onRequest` must resolve to in server mode. */
export interface GridResponse<Row extends GridRow = GridRow> {
  /** Rows for the requested page, in display order. */
  rows: Row[];
  /** Total number of rows matching this query across all pages. */
  total: number;
}
export type GridColumnType = 'text' | 'number' | 'date' | 'check' | (string & {});
export type GridSummary = 'sum' | 'avg' | 'min' | 'max' | 'count';

export interface GridColumn<Row extends GridRow = GridRow> {
  /** Unique column id; also the row field read for cell values by default. */
  id: string;
  /** Content of the header cell. */
  header: React.ReactNode;
  /** Initial column width in pixels. @default 120 */
  width?: number;
  /** Smallest width in pixels a column can be resized to. @default 40 */
  minWidth?: number;
  /** Cell text alignment. Number columns default to `right`, check columns to `center`. */
  align?: 'left' | 'right' | 'center' | (string & {});
  /** Start with the column hidden; users can show it again from the header context menu. @default false */
  hidden?: boolean;
  /** Set to `false` to disable sorting for this column. @default true */
  sortable?: boolean;
  /** Allow in-place editing (double-click, Enter, or F2). @default false */
  editable?: boolean;
  /** Return a message to reject a proposed cell value. */
  validate?: (value: unknown, row: Row) => string | null | void;
  /** Fixed choices; the cell editor renders a dropdown instead of a text input. */
  options?: Array<string | number>;
  /** Cell kind: `'text'`, `'number'`, `'date'`, or `'check'` for a checkbox cell. @default 'text' */
  type?: GridColumnType;
  /** Formats the cell value for display; also used for text-filter matching and summaries. */
  format?: (value: unknown, row: Row) => React.ReactNode;
  /** Custom cell content; overrides `format` and the check renderer. */
  render?: (row: Row) => React.ReactNode;
  /** Derived value used for sorting, filtering, and summaries instead of `row[id]`. */
  value?: (row: Row) => unknown;
  /** Value used only for sorting; takes precedence over `value`. */
  sortValue?: (row: Row) => unknown;
  /** Adds a header filter: `'text'` for free text — number columns also accept `>100`, `<=5`, `=0`, `10..20` — or `'select'` for an exact-match dropdown. */
  filter?: 'text' | 'select';
  /** Choices for a select filter in server mode. */
  filterOptions?: Array<string | number>;
  /** Footer and group-row total: a built-in aggregator or a function over the column's rows. */
  summary?: GridSummary | ((rows: Row[]) => unknown);
  /** Formats the computed `summary` value; falls back to `format`. */
  summaryFormat?: (value: unknown) => React.ReactNode;
  /** Set to `false` to disable the clipped-text cell tooltip. @default true */
  tooltip?: boolean;
  /** Extra class name for this column's cells, computed per row. */
  cellClass?: (row: Row) => string | undefined;
}

export interface GridProps<Row extends GridRow = GridRow> {
  /** Column definitions in display order. */
  columns: Array<GridColumn<Row>>;
  /** Rows shown in local mode; omit in server mode (`onRequest`). */
  data: Row[];
  /** Stable key that persists column widths, visibility, and order in local storage. */
  stateKey?: string;
  /** Row height in pixels. @default 28 */
  rowHeight?: number;
  /** Selection mode: `'single'`, `'multi'` (Ctrl/Shift-click, Ctrl+A), or `'none'`. @default 'single' */
  selection?: GridSelection;
  /** Controlled selected row ids. */
  selected?: GridRowId[];
  /** Initially selected row ids for the uncontrolled variant. @default [] */
  defaultSelected?: GridRowId[];
  /** Called with the selected row ids after a change. */
  onSelectionChange?: (selected: GridRowId[]) => void;
  /** Called after a cell edit commits and passes `validate`. */
  onCellEdit?: (rowId: GridRowId, columnId: string, value: unknown, row: Row) => void;
  /** Called on row double-click, and on Enter over a row whose focused cell is not editable. */
  onRowDoubleClick?: (row: Row) => void;
  /** Called on row right-click; typically opens a context menu. */
  onContextMenu?: (event: React.MouseEvent, row: Row) => void;
  /** Show a leading row-number column. @default false */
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
  /** Controlled grouping column id, or `null`. */
  groupBy?: string | null;
  /** Initial grouping column id for the uncontrolled variant. @default null */
  defaultGroupBy?: string | null;
  /** Called after the grouping column changes. */
  onGroupByChange?: (columnId: string | null) => void;
  /** Show the drag-to-group panel above the header. @default false */
  groupable?: boolean;
  /** Column id that renders the tree expander; rows use `items` and `open`. */
  treeColumn?: string;
  /** Force the footer totals row on or off; defaults to showing when any column sets `summary`. */
  footerSummary?: boolean;
  /** Content of the empty state. @default localized "No data" text */
  emptyText?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  /** Extra content rendered below the totals footer. */
  footer?: React.ReactNode;
  /** Extra class name per data row. */
  getRowClass?: (row: Row) => string | undefined;
  /** Called with the visible leaf rows after filtering, sorting, grouping, or data changes. */
  onDataView?: (rows: Row[]) => void;
  /** Replace rows with skeleton placeholders. @default false */
  loading?: boolean;
}
export interface GridServerProps<Row extends GridRow = GridRow> extends Omit<GridProps<Row>, 'data' | 'treeColumn'> {
  data?: never;
  treeColumn?: never;
  /** Fetches one page for the query. Reject or throw to show a retry footer. */
  onRequest: (query: GridRequest, signal: AbortSignal) => GridResponse<Row> | Promise<GridResponse<Row>>;
  /** `'page'` shows a pager footer; `'infinite'` appends the next page on scroll or Load more. @default 'page' */
  loadMode?: GridLoadMode;
  /** Rows requested per page. @default 50 */
  pageSize?: number;
  /** Change to reset to the first page and request fresh rows. */
  requestKey?: string | number;
}
export interface GridExportRowEntry<Row extends GridRow = GridRow> {
  /** Marks this entry as a data row. */
  kind: 'row';
  /** The data row. */
  row: Row;
  /** Tree depth; 0 for flat rows. */
  level: number;
}
export interface GridExportGroupEntry<Row extends GridRow = GridRow> {
  /** Marks this entry as a group header. */
  kind: 'group';
  /** The grouping column definition, which may itself be hidden. */
  column: GridColumn<Row>;
  /** The group key (the grouping column's value). */
  key: unknown;
  /** Rows inside this group, used for subtotals. */
  rows: Row[];
  /** Nesting depth; 0 for top-level groups. */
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
  /** Row and group entries in the current filtered and sorted order. */
  rows: Array<GridExportItem<Row>>;
  /** Active grouping column id, or `null`. */
  groupBy: string | null;
  /** Active tree column id, or `null`. */
  treeColumn: string | null;
  /** Locale used for exported texts such as boolean cells. */
  locale: DeskUILocale;
}
/** Input accepted by `gridToXLSX` and `gridToPDF`: a Grid snapshot or plain columns + rows. */
export interface GridExportSource<Row extends GridRow = GridRow> {
  /** Column definitions; hidden columns are skipped. */
  columns: Array<GridColumn<Row>>;
  /** Plain rows, or `getExportData()` entries including group headers. */
  rows: Array<GridExportItem<Row>> | Row[];
  /** Grouping column id, when `rows` are group entries. */
  groupBy?: string | null;
  /** Tree column id; tree levels become cell indentation. */
  treeColumn?: string | null;
  /** Locale for exported texts such as boolean cells. */
  locale?: DeskUILocale | string;
}
export interface GridXlsxOptions {
  /** Worksheet name; illegal characters are stripped and the result is capped at 31 characters. @default 'Sheet1' */
  sheetName?: string;
  /** Set to `false` to omit the summary totals row. */
  totals?: boolean;
  /** Optional merged title row above the frozen header. */
  title?: string;
}
export interface GridPdfFont {
  /** Font name registered with the document. */
  name: string;
  /** TrueType font file. */
  data: ArrayBuffer | Uint8Array | string;
  /** Bold variant for headers, groups, and totals; the regular font is used when omitted. */
  boldData?: ArrayBuffer | Uint8Array | string;
}
export interface GridPdfOptions {
  /** Title printed at the top of the first page. */
  title?: string;
  /** Secondary line printed under the title. */
  subtitle?: string;
  /** `auto` switches to landscape when the columns do not fit portrait. @default 'auto' */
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
/** Serializes rows to CSV text, skipping hidden columns. @param separator Field separator; @default ';' */
export function gridToCSV<Row extends GridRow = GridRow>(columns: Array<GridColumn<Row>>, rows: Row[], separator?: string): string;
/** Computes the column's `summary` over rows: a built-in aggregator or the column's own function. */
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

/** Minimal item shape for `List` and `DataView`. */
export interface IdentifiedItem<ID = string> {
  /** Stable, unique item identifier. */
  id: ID;
  /** Default item content when no `template` is given (`List`). */
  text?: React.ReactNode;
  /** Fallback content when `text` is absent (`List`). */
  value?: React.ReactNode;
  [key: string]: unknown;
}

export interface ListProps<Item extends IdentifiedItem = IdentifiedItem> {
  /** Accessible name of the listbox. @default localized "List" */
  'aria-label'?: string;
  /** Id of the element labelling the listbox. */
  'aria-labelledby'?: string;
  /** Items in display order; each needs a unique `id`. */
  data: Item[];
  /** Custom item content; falls back to `item.text` then `item.value`. */
  template?: (item: Item) => React.ReactNode;
  /** Controlled selected item ids. */
  selected?: Array<Item['id']>;
  /** Initially selected item ids. @default [] */
  defaultSelected?: Array<Item['id']>;
  /** Called with the selected item ids after a change. */
  onSelectionChange?: (selected: Array<Item['id']>) => void;
  /** Allow Ctrl/Cmd-click multi-selection. @default false */
  multiselect?: boolean;
  /** Called on item double-click and on Enter over the selected item. */
  onItemDoubleClick?: (item: Item) => void;
  /** Enables drag-to-reorder; called with the reordered items. */
  onReorder?: (items: Item[]) => void;
  /** Fixed item height in pixels; required to virtualize long lists. */
  itemHeight?: number;
  /** Item count above which virtualization kicks in when `itemHeight` is set. @default 150 */
  virtualThreshold?: number;
  /** Replace items with a skeleton list. @default false */
  loading?: boolean;
  className?: string;
  style?: React.CSSProperties;
  /** Content of the empty state. @default localized "List is empty" text */
  emptyText?: React.ReactNode;
}
export function List<Item extends IdentifiedItem = IdentifiedItem>(props: ListProps<Item>): React.JSX.Element;

export interface DataViewProps<Item extends IdentifiedItem = IdentifiedItem> {
  /** Accessible name of the listbox. @default localized "List" */
  'aria-label'?: string;
  /** Id of the element labelling the listbox. */
  'aria-labelledby'?: string;
  /** Items in display order; each needs a unique `id`. */
  data: Item[];
  /** Custom card content; falls back to `item.text`. */
  template?: (item: Item) => React.ReactNode;
  /** Smallest card width in pixels; cards grow to fill the row. @default 200 */
  minItemWidth?: number;
  /** Gap between cards in pixels. @default 10 */
  gap?: number;
  /** Controlled selected item ids. */
  selected?: Array<Item['id']>;
  /** Initially selected item ids. @default [] */
  defaultSelected?: Array<Item['id']>;
  /** Called with the selected item ids after a change. */
  onSelectionChange?: (selected: Array<Item['id']>) => void;
  /** Allow Ctrl/Cmd-click multi-selection. @default false */
  multiselect?: boolean;
  /** Called on card double-click and on Enter over a focused card. */
  onItemDoubleClick?: (item: Item) => void;
  /** Replace cards with a skeleton card grid. @default false */
  loading?: boolean;
  className?: string;
  style?: React.CSSProperties;
  /** Content of the empty state. @default localized "No data" text */
  emptyText?: React.ReactNode;
}
export function DataView<Item extends IdentifiedItem = IdentifiedItem>(props: DataViewProps<Item>): React.JSX.Element;

export interface PaginationProps {
  /** Controlled zero-based page. */
  page?: number;
  /** Initial page for the uncontrolled variant. @default 0 */
  defaultPage?: number;
  /** Called with the new zero-based page after navigation. */
  onChange?: (page: number) => void;
  /** Total item count across all pages. */
  total: number;
  /** Items per page. */
  pageSize: number;
  /** When set, shows a rows-per-page dropdown and is called with the new size. */
  onPageSizeChange?: (pageSize: number) => void;
  /** Choices in the rows-per-page dropdown. @default [10, 20, 50, 100] */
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
  /** Row field holding the numeric value. Pie and donut use only the first series. */
  value: keyof Row & string;
  /** Series name shown in the legend and tooltip. */
  text: React.ReactNode;
  /** Series color; defaults to the theme palette. */
  color?: string;
}
export interface ChartProps<Row extends Record<string, unknown> = Record<string, unknown>> {
  /** Chart kind: `'bar'`, `'barH'`, `'stacked'`, `'line'`, `'area'`, `'pie'`, or `'donut'`. @default 'bar' */
  type?: ChartType;
  /** Data rows; each needs a category field and one field per series. */
  data: Row[];
  /** Row field used for axis labels and pie-slice names. */
  category: keyof Row & string;
  /** Value series to plot. */
  series: Array<ChartSeries<Row>>;
  /** Chart height in pixels; the chart fills the available width. @default 260 */
  height?: number;
  /** Show the legend below the chart. @default true */
  legend?: boolean;
  /** Formats values in the tooltip; defaults to locale number formatting. */
  format?: (value: number) => string;
  /** Formats axis ticks and the donut total; defaults to compact locale formatting. */
  axisFormat?: (value: number) => string;
  className?: string;
  style?: React.CSSProperties;
  /** Accessible name for the chart; defaults to the series names. */
  title?: string;
  /** Replace the chart with a skeleton. @default false */
  loading?: boolean;
}
export const Chart: <Row extends Record<string, unknown> = Record<string, unknown>>(props: ChartProps<Row>) => React.JSX.Element;

/* ============================= skeleton =========================== */

export interface SkeletonProps {
  /** Bar width. @default '100%' */
  width?: number | string;
  /** Bar height in pixels; also the diameter when `circle` is set. @default 12 */
  height?: number | string;
  /** Corner radius. @default theme default */
  radius?: number | string;
  /** Render a circle instead of a bar. @default false */
  circle?: boolean;
  className?: string;
  style?: React.CSSProperties;
  /** Shimmer animation; always off for users who prefer reduced motion. @default true */
  animated?: boolean;
}
export function Skeleton(props: SkeletonProps): React.JSX.Element;
export interface SkeletonTextProps {
  /** Number of text lines. @default 3 */
  lines?: number;
  /** Line height in pixels. @default 12 */
  lineHeight?: number;
  /** Vertical gap in pixels. @default 8 */
  gap?: number;
  /** Width of the shorter last line. @default '60%' */
  lastWidth?: number | string;
  className?: string;
}
export function SkeletonText(props: SkeletonTextProps): React.JSX.Element;
export interface SkeletonTableProps {
  /** Body rows. @default 10 */
  rows?: number;
  /** Columns per row. @default 6 */
  columns?: number;
  /** Row height in pixels. @default 28 */
  rowHeight?: number;
  /** Show a header row. @default true */
  header?: boolean;
  className?: string;
}
export function SkeletonTable(props: SkeletonTableProps): React.JSX.Element;
export interface SkeletonCardsProps {
  /** Number of cards. @default 8 */
  count?: number;
  /** Smallest card width in pixels. @default 200 */
  minItemWidth?: number;
  /** Card height in pixels. @default 120 */
  height?: number;
  className?: string;
}
export function SkeletonCards(props: SkeletonCardsProps): React.JSX.Element;
export interface SkeletonChartProps {
  /** Chart height in pixels. @default 220 */
  height?: number;
  /** Number of bars. @default 12 */
  bars?: number;
  className?: string;
}
export function SkeletonChart(props: SkeletonChartProps): React.JSX.Element;
export interface SkeletonListProps {
  /** Number of rows. @default 6 */
  count?: number;
  /** Show a round avatar placeholder per row. @default true */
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
  /** Radio choices as primitive values or `{ value, text, disabled }` objects. */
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
  /** Selectable options as primitive values or `{ value, text, icon, disabled }` objects. */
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
   * Interval in minutes between buttons in the minute popup column; non-positive or non-finite values fall back to `5`.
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
  /** Controlled color string (such as `'#1e88e5'` or `'#09f'`). */
  value?: string;
  /**
   * Initial color string in uncontrolled mode.
   * @default '#1e88e5'
   */
  defaultValue?: string;
  /** Called with the updated color string from swatches, custom HSV picker, or hex input. */
  onChange?: (value: string) => void;
  /**
   * Renders the color panel directly inline instead of a dropdown combo input.
   * @default false
   */
  inline?: boolean;
  /** Preset color strings (`#rrggbb`, `#rgb`, or CSS color names) shown in the palette grid; defaults to 28 built-in swatches. */
  swatches?: string[];
  /** Additional CSS class names for the outer wrapper. */
  className?: string;
}

export const ColorPicker: React.ForwardRefExoticComponent<ColorPickerProps & React.RefAttributes<HTMLInputElement>>;

export interface MultiComboProps<T extends ChoiceValue = ChoiceValue> {
  /** Selectable options as primitive values or `{ value, text, icon, disabled }` objects. */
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
  /** Checkbox choices as primitive values or `{ value, text, disabled }` objects. */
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
  /** Segment options as primitive values or `{ value, text, icon, title, hotkey, disabled }` objects. */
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
  /** Stable, unique node identifier. */
  id: ID;
  /** Node label. */
  text: React.ReactNode;
  /** Icon name; defaults to folder/file icons based on `items`. */
  icon?: string;
  /** Start expanded. @default false */
  open?: boolean;
  /** Badge content shown after the label. */
  badge?: React.ReactNode;
  /** Show an expander and request children if items is absent. */
  hasChildren?: boolean;
  /** Child nodes. */
  items?: Array<TreeNode<ID>>;
  [key: string]: unknown;
}
/** Drop description passed to `TreeProps.onMove`. */
export interface TreeMove<ID = string> {
  /** Dragged node id. */
  sourceId: ID;
  /** Node the source was dropped on. */
  targetId: ID;
  /** Drop position relative to the target. */
  position: 'before' | 'inside' | 'after';
  /** New parent id, or `null` for a root-level drop. */
  parentId: ID | null;
  /** Zero-based index in the destination after removal from the source. */
  index: number;
}
export interface TreeProps<Node extends TreeNode<string | number> = TreeNode> {
  /** Root nodes. */
  data: Node[];
  /** Controlled selected node id. */
  selected?: Node['id'] | null;
  /** Initially selected node id. @default null */
  defaultSelected?: Node['id'] | null;
  /** Called with the node id after selection changes. */
  onSelect?: (id: Node['id']) => void;
  /** Show tri-state checkboxes; checking a parent checks its subtree. @default false */
  checkboxes?: boolean;
  /** Controlled checked node ids. */
  checked?: Array<Node['id']>;
  /** Initially checked node ids. @default [] */
  defaultChecked?: Array<Node['id']>;
  /** Called with the checked node ids after a change. */
  onCheck?: (ids: Array<Node['id']>) => void;
  /** Called on node double-click and on Enter over the selected node. */
  onDoubleClick?: (node: Node) => void;
  /** Called on node right-click; typically opens a context menu. */
  onContextMenu?: (event: React.MouseEvent, node: Node) => void;
  /** Called when a `hasChildren` node without `items` expands; resolve to its children. */
  loadChildren?: (node: Node, signal: AbortSignal) => Node[] | Promise<Node[]>;
  /** Change to reset the tree when switching data sources. */
  loadKey?: string | number;
  /** Enables drag-and-drop; called with the new tree and the drop description. */
  onMove?: (data: Node[], move: TreeMove<Node['id']>) => void;
  className?: string;
  style?: React.CSSProperties;
  /** Indent per level in pixels. @default 16 */
  indent?: number;
  /** Accessible name of the tree. @default localized "Tree" */
  'aria-label'?: string;
  /** Id of the element labelling the tree. */
  'aria-labelledby'?: string;
}
export function Tree<Node extends TreeNode<string | number> = TreeNode>(props: TreeProps<Node>): React.JSX.Element;

export interface TableColumn<Row = Record<string, unknown>> {
  /** Row field displayed by the column. */
  id: keyof Row & string;
  /** Content of the header cell. */
  header: React.ReactNode;
  /** Cell text alignment. */
  align?: 'left' | 'right' | 'center' | (string & {});
  /** Column width. */
  width?: number | string;
  /** Formats the cell value for display. */
  format?: (value: Row[keyof Row], row: Row) => React.ReactNode;
}
export interface TableProps<Row extends Record<string, unknown> = Record<string, unknown>> {
  /** Column definitions in display order. */
  columns: Array<TableColumn<Row>>;
  /** Rows in display order. */
  data: Row[];
  /** Alternate row background. @default true */
  striped?: boolean;
  /** Highlight the hovered row. @default true */
  hover?: boolean;
  /** Draw cell borders. @default false */
  bordered?: boolean;
  /** Smaller cell padding. @default false */
  compact?: boolean;
  /** Table caption. */
  caption?: React.ReactNode;
  /** Footer cells keyed by column id, for totals. */
  footer?: Partial<Record<keyof Row, React.ReactNode>>;
  className?: string;
  style?: React.CSSProperties;
}
export function Table<Row extends Record<string, unknown> = Record<string, unknown>>(props: TableProps<Row>): React.JSX.Element;

/* ============================ utilitas ============================ */

export function cx(...values: ClassValue[]): string;
/** Triggers a browser download for a Blob and revokes its object URL. */
export function downloadBlob(blob: Blob, filename?: string): void;
