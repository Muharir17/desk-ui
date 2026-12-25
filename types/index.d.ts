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
  /** Resolved DeskUI locale code for this context. */
  locale: DeskUILocale;
  /** BCP 47 locale tag used with Intl formatters. */
  intlLocale: DeskUIIntlLocale;
  /** Complete built-in message dictionary for the resolved locale. */
  messages: DeskUILocaleMessages;
  /** Built-in theme choices with labels in this locale. */
  themes: readonly DeskUIThemeDefinition[];
  /** Translate a built-in message key and interpolate `{name}` parameters. */
  t(key: DeskUILocaleKey, params?: DeskUITranslateParams): string;
  /** Format a number with optional Intl number-format options. */
  formatNumber(value: number | string | null | undefined, options?: Intl.NumberFormatOptions): string;
  /** Format a large number with compact notation. */
  formatCompactNumber(value: number | string | null | undefined): string;
  /** Parse localized user input into a number. */
  parseNumber(value: number | string): number;
  /** Format a date with optional Intl date-format options. */
  formatDate(value: string | Date | null | undefined, options?: Intl.DateTimeFormatOptions): string;
  /** Parse localized date input and return an ISO date string or null. */
  parseDate(value: string | null | undefined): string | null;
  /** Format the visible label for a zero-based month index in a year. */
  formatMonthYear(year: number, monthIndex: number): string;
  /** Return localized month names in the requested Intl width. */
  getMonthNames(style?: 'long' | 'short' | 'narrow'): string[];
  /** Return localized weekday names in the requested Intl width. */
  getWeekdayNames(style?: 'long' | 'short' | 'narrow'): string[];
  /** Return weekday labels ordered for the DeskUI calendar grid. */
  getCalendarWeekdays(): string[];
  /** Parse `hh:mm` user input and return a normalized time or null. */
  parseTime(value: string | null | undefined): string | null;
  /** Format a byte count with localized units and number separators. */
  formatFileSize(bytes: number): string;
}
export type DeskUITheme = 'flat' | 'flat-dark' | 'classic' | 'mac' | 'high-contrast' | 'auto' | (string & {});
export type ClassValue = string | number | boolean | null | undefined | ClassValue[];
export type ChoiceValue = string | number | boolean;

export interface ChoiceOption<T extends ChoiceValue = ChoiceValue> {
  value: T;
  text: React.ReactNode;
  icon?: string;
  title?: string;
  hotkey?: string;
  disabled?: boolean;
}

export interface ComboOption<T extends ChoiceValue = ChoiceValue> {
  value: T;
  text: string;
  icon?: string;
  disabled?: boolean;
}

/* ============================ Provider ============================ */

export interface DeskUIThemeDefinition {
  /** Theme identifier passed to `DeskUIProvider`. */
  id: DeskUITheme;
  /** Human-readable theme label. */
  text: React.ReactNode;
}
export const THEMES: readonly DeskUIThemeDefinition[];

export const DEFAULT_LOCALE: 'id';
export const SUPPORTED_LOCALES: readonly ['id', 'en'];
export const INTL_LOCALES: Readonly<Record<DeskUILocale, DeskUIIntlLocale>>;
export const LOCALES: Readonly<Record<DeskUILocale, DeskUILocaleMessages>>;
export const LocaleContext: React.Context<DeskUILocaleContextValue>;

export interface LocaleProviderProps {
  /** Locale made available to descendants.
   * @default id
   */
  locale?: DeskUILocale;
  /** Descendants that read this locale context. */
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
  /** Visible button label. */
  text: React.ReactNode;
  /** Value used to resolve the dialog promise when this button is chosen. */
  value: V;
  /** Mark the button as the primary action.
   * @default false
   */
  primary?: boolean;
}

export interface DialogOptions<V = unknown> {
  /** Visual and semantic dialog kind.
   * @default info
   */
  type?: 'info' | 'question' | 'warning' | 'error' | 'prompt' | (string & {});
  /** Dialog title override. */
  title?: React.ReactNode;
  /** Initial text shown in a prompt input. */
  input?: string;
  /** Buttons shown in the dialog footer, in display order. */
  buttons?: Array<MessageBoxButton<V>>;
  /** Dialog width in pixels or any CSS length. */
  width?: number | string;
}

export interface DialogAPI {
  /** Show one message and resolve with the chosen button value. */
  alert<V = boolean>(text: React.ReactNode, options?: DialogOptions<V>): Promise<V>;
  /** Ask for confirmation and resolve with the chosen button value, normally a boolean. */
  confirm<V = boolean>(text: React.ReactNode, options?: DialogOptions<V>): Promise<V>;
  /** Ask for text and resolve with the entered string, or null when cancelled. */
  prompt(text: React.ReactNode, options?: DialogOptions<string | null> & { value?: string }): Promise<string | null>;
}

export type DeskUIMessageType = 'info' | 'success' | 'warning' | 'error' | (string & {});
export interface MessageOptions {
  /** Main message content. */
  text: React.ReactNode;
  /** Optional bold message title. */
  title?: React.ReactNode;
  /** Semantic message kind.
   * @default info
   */
  type?: DeskUIMessageType;
  /** DeskUI icon name shown before the message. */
  icon?: string;
  /** Time in milliseconds before automatic dismissal; zero keeps the message visible.
   * @default 3500
   */
  expire?: number;
}
export interface MessageAPI {
  /** Show a plain informational message and return its generated id. */
  (text: string): string;
  /** Show a configured message and return its generated id. */
  (options: MessageOptions): string;
}

export interface DeskUIContextValue {
  /** Resolved theme. Automatic mode returns `flat` or `flat-dark`. */
  theme: DeskUITheme;
  /** Resolved DeskUI locale code. */
  locale: DeskUILocale;
  /** BCP 47 locale tag used with Intl formatters. */
  intlLocale: DeskUIIntlLocale;
  /** Built-in theme choices with labels in the active locale. */
  themes: readonly DeskUIThemeDefinition[];
  /** Translate a built-in message key and interpolate `{name}` parameters. */
  t(key: DeskUILocaleKey, params?: DeskUITranslateParams): string;
  /** Fixed host element used for popup, menu, and dialog layers. */
  layer: HTMLElement | null;
  /** Open a context menu for a mouse event and report the selected command. */
  showContextMenu(event: React.MouseEvent, items: MenuItem[], onSelect?: (id: string | undefined, item: MenuCommand) => void): void;
  /** Promise-based alert, confirm, and prompt methods. */
  dialog: DialogAPI;
  /** Toast message function. */
  message: MessageAPI;
}

export interface DeskUIProviderProps {
  /** Built-in or custom theme id, or `auto` to follow the operating system.
   * @default flat
   */
  theme?: DeskUITheme;
  /** UI locale for built-in strings and formatting.
   * @default id
   */
  locale?: DeskUILocale;
  /** Additional class on the provider root element. */
  className?: string;
  /** Inline styles on the provider root element. */
  style?: React.CSSProperties;
  /** Application content that receives theme, locale, and services. */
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
  /** Visual variant of the button.
   * @default default
   */
  variant?: 'default' | 'primary' | 'danger' | 'flat' | (string & {});
  /** DeskUI icon name shown before the label. */
  icon?: string;
  /** Compact or large vertical size; omit for the standard size. */
  size?: 'sm' | 'lg' | (string & {});
  /** Stretch the button to the full width of its container.
   * @default false
   */
  block?: boolean;
  /** Shared DeskUI tooltip text. */
  tooltip?: string;
  /** Shortcut text displayed in the shared tooltip; it does not register a shortcut. */
  hotkey?: string;
  /** Button type passed to the native element.
   * @default button
   */
  type?: 'button' | 'submit' | 'reset';
  /** Visible button content. */
  children?: React.ReactNode;
}
export const Button: React.ForwardRefExoticComponent<ButtonProps & React.RefAttributes<HTMLButtonElement>>;

export interface ButtonGroupProps {
  /** Related buttons joined into one visual group. */
  children?: React.ReactNode;
  /** Additional class on the group element. */
  className?: string;
}
export function ButtonGroup(props: ButtonGroupProps): React.JSX.Element;

export interface ToolbarProps {
  /** Toolbar controls and separators. */
  children?: React.ReactNode;
  /** Additional class on the toolbar element. */
  className?: string;
  /** Inline styles on the toolbar element. */
  style?: React.CSSProperties;
}
export function Toolbar(props: ToolbarProps): React.JSX.Element;

export interface ToolButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** DeskUI icon name shown in the button. */
  icon?: string;
  /** Visible or accessibility label text. */
  text?: React.ReactNode;
  /** Show the pressed/active visual state and expose `aria-pressed`.
   * @default false
   */
  active?: boolean;
  /** Render the text visually; false creates an icon-only button while preserving its accessible name.
   * @default true
   */
  showText?: boolean;
  /** Shared DeskUI tooltip text. */
  tooltip?: string;
  /** Shortcut text displayed in the shared tooltip; it does not register a shortcut. */
  hotkey?: string;
}
export const ToolButton: React.ForwardRefExoticComponent<ToolButtonProps & React.RefAttributes<HTMLButtonElement>>;

export interface ToolMenuButtonProps {
  /** DeskUI icon name shown in the button. */
  icon?: string;
  /** Visible or accessibility label text. */
  text?: React.ReactNode;
  /** Menu items shown in the popup. */
  items: MenuItem[];
  /** Called with the selected item id and item object. */
  onSelect?: (id: string | undefined, item: MenuCommand) => void;
  /** Render the text visually; false creates an icon-only button while preserving its accessible name.
   * @default true
   */
  showText?: boolean;
  /** Native title text and fallback accessible name. */
  title?: string;
  /** Shared DeskUI tooltip text. */
  tooltip?: string;
  /** Shortcut text displayed in the shared tooltip; it does not register a shortcut. */
  hotkey?: string;
}
export const ToolMenuButton: React.ForwardRefExoticComponent<ToolMenuButtonProps & React.RefAttributes<HTMLButtonElement>>;
export function ToolSeparator(): React.JSX.Element;
export function ToolSpacer(): React.JSX.Element;
export interface ToolLabelProps {
  /** Static text or content shown in the toolbar. */
  children?: React.ReactNode;
}
export function ToolLabel(props: ToolLabelProps): React.JSX.Element;

export interface StatusBarProps {
  /** Status items shown in a horizontal bar. */
  children?: React.ReactNode;
  /** Additional class on the status bar element. */
  className?: string;
}
export function StatusBar(props: StatusBarProps): React.JSX.Element;
export interface StatusItemProps {
  /** Status text or content. */
  children?: React.ReactNode;
  /** DeskUI icon name shown before the content. */
  icon?: string;
  /** Let this item absorb free horizontal space.
   * @default false
   */
  grow?: boolean;
  /** Additional class on the status item element. */
  className?: string;
}
export function StatusItem(props: StatusItemProps): React.JSX.Element;

export interface ProgressProps {
  /** Accessible progress label when no visible label is adequate. */
  'aria-label'?: string;
  /** Id of an element that labels the progress bar. */
  'aria-labelledby'?: string;
  /** Current progress value.
   * @default 0
   */
  value?: number;
  /** Maximum progress value.
   * @default 100
   */
  max?: number;
  /** Visible label override, or false to hide the visible percentage label. */
  label?: React.ReactNode | false;
  /** Additional class on the progress element. */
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
  labelWidth?: number;
  labelPosition?: 'left' | 'top';
  onSubmit?: React.FormEventHandler<HTMLFormElement>;
}
export const Form: React.ForwardRefExoticComponent<FormProps & React.RefAttributes<HTMLFormElement>>;

export interface FieldControlProps {
  id: string;
  'aria-invalid'?: true;
  'aria-describedby'?: string;
}

export interface FieldProps {
  label?: React.ReactNode;
  children?: React.ReactNode | ((control: FieldControlProps) => React.ReactNode);
  hint?: React.ReactNode;
  error?: React.ReactNode;
  /** Return an error message when the submitted values are invalid. */
  validate?: (values: FormData) => string | null | void;
  required?: boolean;
  labelWidth?: number;
  htmlFor?: string;
  className?: string;
}
export function Field(props: FieldProps): React.JSX.Element;
export interface FieldSetProps {
  legend?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}
export function FieldSet(props: FieldSetProps): React.JSX.Element;
export interface FormRowProps { children?: React.ReactNode }
export function FormRow(props: FormRowProps): React.JSX.Element;

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  icon?: string;
}
export const Input: React.ForwardRefExoticComponent<InputProps & React.RefAttributes<HTMLInputElement>>;

export interface TextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}
export const TextArea: React.ForwardRefExoticComponent<TextAreaProps & React.RefAttributes<HTMLTextAreaElement>>;

export interface NumberInputProps {
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  step?: number;
  min?: number;
  max?: number;
  className?: string;
  style?: React.CSSProperties;
  id?: string;
  disabled?: boolean;
}
export const NumberInput: React.ForwardRefExoticComponent<NumberInputProps & React.RefAttributes<HTMLInputElement>>;

export interface CheckboxProps {
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
  label?: React.ReactNode;
  disabled?: boolean;
  id?: string;
}
export const Checkbox: React.ForwardRefExoticComponent<CheckboxProps & React.RefAttributes<HTMLInputElement>>;

export interface SwitchProps {
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
  label?: React.ReactNode;
  disabled?: boolean;
  id?: string;
}
export const Switch: React.ForwardRefExoticComponent<SwitchProps & React.RefAttributes<HTMLInputElement>>;

export interface RadioGroupProps<T extends ChoiceValue = ChoiceValue> {
  options: Array<T | ChoiceOption<T>>;
  value?: T;
  defaultValue?: T;
  onChange?: (value: T) => void;
  name?: string;
  inline?: boolean;
}
export const RadioGroup: <T extends ChoiceValue = ChoiceValue>(props: RadioGroupProps<T> & React.RefAttributes<HTMLDivElement>) => React.JSX.Element;

export interface ComboProps<T extends ChoiceValue = ChoiceValue> {
  options: Array<T | ComboOption<T>>;
  value?: T | null;
  defaultValue?: T | null;
  onChange?: (value: T) => void;
  placeholder?: string;
  editable?: boolean;
  disabled?: boolean;
  className?: string;
  style?: React.CSSProperties;
  id?: string;
}
export const Combo: <T extends ChoiceValue = ChoiceValue>(props: ComboProps<T> & React.RefAttributes<HTMLInputElement>) => React.JSX.Element;

export const MONTHS: readonly string[];
export const DAYS: readonly string[];

export interface CalendarProps {
  value?: string | null;
  defaultValue?: string | null;
  onChange?: (value: string) => void;
  className?: string;
}
export const Calendar: React.ForwardRefExoticComponent<CalendarProps & React.RefAttributes<HTMLDivElement>>;

export interface DatePickerProps {
  value?: string | null;
  defaultValue?: string | null;
  onChange?: (value: string | null) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  style?: React.CSSProperties;
  id?: string;
}
export const DatePicker: React.ForwardRefExoticComponent<DatePickerProps & React.RefAttributes<HTMLInputElement>>;

export type MaskedInputPreset = 'nik' | 'npwp' | 'phone';
export type MaskedInputMask = MaskedInputPreset | (string & {});

export interface MaskedInputChangeMeta {
  formatted: string;
  complete: boolean;
}

export interface MaskedInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'defaultValue' | 'onChange'> {
  mask: MaskedInputMask;
  value?: string;
  defaultValue?: string;
  onChange?: (raw: string, meta: MaskedInputChangeMeta) => void;
}
export const MaskedInput: React.ForwardRefExoticComponent<MaskedInputProps & React.RefAttributes<HTMLInputElement>>;

export interface CurrencyInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'defaultValue' | 'onChange' | 'min' | 'max'> {
  value?: number | null;
  defaultValue?: number | null;
  onChange?: (value: number | null) => void;
  currency?: string;
  decimals?: number;
  min?: number;
  max?: number;
  allowNegative?: boolean;
}
export const CurrencyInput: React.ForwardRefExoticComponent<CurrencyInputProps & React.RefAttributes<HTMLInputElement>>;

/* ========================= kontrol tambahan ======================== */

interface SliderBaseProps {
  min?: number;
  max?: number;
  step?: number;
  ticks?: boolean | number[];
  tooltip?: boolean;
  format?: (value: number) => React.ReactNode;
  disabled?: boolean;
  className?: string;
  label?: string;
}
export interface SliderSingleProps extends SliderBaseProps {
  range?: false;
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
}
export interface SliderRangeProps extends SliderBaseProps {
  range: true;
  value?: [number, number];
  defaultValue?: [number, number];
  onChange?: (value: [number, number]) => void;
}
export type SliderProps = SliderSingleProps | SliderRangeProps;
export const Slider: React.ForwardRefExoticComponent<SliderProps & React.RefAttributes<HTMLDivElement>>;

export interface TimePickerProps {
  value?: string | null;
  defaultValue?: string | null;
  onChange?: (value: string | null) => void;
  minuteStep?: number;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  style?: React.CSSProperties;
  id?: string;
}
export const TimePicker: React.ForwardRefExoticComponent<TimePickerProps & React.RefAttributes<HTMLInputElement>>;

export interface ColorPickerProps {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  inline?: boolean;
  swatches?: string[];
  className?: string;
}
export const ColorPicker: React.ForwardRefExoticComponent<ColorPickerProps & React.RefAttributes<HTMLInputElement>>;

export interface MultiComboProps<T extends ChoiceValue = ChoiceValue> {
  options: Array<T | ComboOption<T>>;
  value?: T[];
  defaultValue?: T[];
  onChange?: (value: T[]) => void;
  placeholder?: string;
  className?: string;
  style?: React.CSSProperties;
}
export const MultiCombo: <T extends ChoiceValue = ChoiceValue>(props: MultiComboProps<T> & React.RefAttributes<HTMLInputElement>) => React.JSX.Element;

export interface CheckboxGroupProps<T extends ChoiceValue = ChoiceValue> {
  options: Array<T | ChoiceOption<T>>;
  value?: T[];
  defaultValue?: T[];
  onChange?: (value: T[]) => void;
  inline?: boolean;
}
export const CheckboxGroup: <T extends ChoiceValue = ChoiceValue>(props: CheckboxGroupProps<T> & React.RefAttributes<HTMLDivElement>) => React.JSX.Element;

export interface ToggleGroupProps<T extends ChoiceValue = ChoiceValue> {
  options: Array<T | ChoiceOption<T>>;
  value?: T | T[] | null;
  defaultValue?: T | T[] | null;
  onChange?: (value: T | T[]) => void;
  multi?: boolean;
  size?: 'sm' | (string & {});
  full?: boolean;
}
export const ToggleGroup: <T extends ChoiceValue = ChoiceValue>(props: ToggleGroupProps<T> & React.RefAttributes<HTMLDivElement>) => React.JSX.Element;

export interface AvatarProps {
  name?: string;
  src?: string | null;
  defaultSrc?: string | null;
  size?: number;
  editable?: boolean;
  onChange?: (dataUrl: string | null) => void;
  className?: string;
}
export const Avatar: React.ForwardRefExoticComponent<AvatarProps & React.RefAttributes<HTMLLabelElement>>;

export interface UploadedFile {
  id: string;
  file: File;
  name: string;
  size: number;
  error?: string | null;
}
export interface FileUploadProps {
  value?: UploadedFile[];
  defaultValue?: UploadedFile[];
  onChange?: (files: UploadedFile[]) => void;
  accept?: string;
  multiple?: boolean;
  maxSize?: number;
  className?: string;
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
