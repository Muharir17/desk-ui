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
  /** Button label. */
  text: React.ReactNode;
  /** Value passed to `onDone` when this button is chosen. */
  value: V;
  /** Marks the primary action and gives it the primary button style. */
  primary?: boolean;
}

export interface DialogOptions<V = unknown> {
  /** Icon and visual tone of the message box.
   * @default 'info' for `alert`, 'question' for `confirm`, and 'prompt' for `prompt`.
   */
  type?: 'info' | 'question' | 'warning' | 'error' | 'prompt' | (string & {});
  /** Dialog title. Omit it or pass an empty value to use an aria label fallback.
   * @default Localized title for the dialog method.
   */
  title?: React.ReactNode;
  /** Initial text in the input of a prompt dialog.
   * @default '' for prompt dialogs.
   */
  input?: string;
  /** Buttons in footer order. A primary button uses the primary style.
   * @default Localized OK for `alert`, Yes/Cancel for `confirm`, and OK/Cancel for `prompt`.
   */
  buttons?: Array<MessageBoxButton<V>>;
  /** Dialog width in pixels when numeric, or any CSS width.
   * @default 380
   */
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
  /** Registered icon name. Unknown names render nothing. */
  name: string;
  /** Icon width and height in pixels.
   * @default 16
   */
  size?: number;
  /** Additional CSS class on the SVG element. */
  className?: string;
  /** Inline styles on the SVG element. */
  style?: React.CSSProperties;
  /** Accessible icon title. When omitted the SVG is hidden from assistive technology. */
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
  /** Called with the keyboard event when the complete combination is pressed. */
  handler: (event: KeyboardEvent) => void;
  /** Set to `false` to leave the key to the browser.
   * @default true
   */
  enabled?: boolean;
  /** Overrides whether the shortcut runs while focus is in a text field or select. By default typing and editing shortcuts stay in the field, while command-style combinations such as Ctrl+S and function keys still run. Alt-modified printable keys depend on the platform text-input behavior. */
  allowInInput?: boolean;
  /** Run again while the key is held down.
   * @default false
   */
  repeat?: boolean;
}
export function useHotkeys(bindings: readonly HotkeyBinding[]): void;

/* ============================== popup ============================= */

export interface PopupProps {
  /** Desired left edge in viewport pixels. */
  x: number;
  /** Desired top edge in viewport pixels. */
  y: number;
  /** When the popup overflows the right edge, align its right edge to this viewport x coordinate. */
  flipX?: number;
  /** When the popup overflows the bottom edge, align its bottom edge to this viewport y coordinate. */
  flipY?: number;
  /** Minimum popup width in pixels when numeric, or any CSS width. */
  minWidth?: number | string;
  /** Called after a pointer down outside the popup or after Escape. */
  onClose?: () => void;
  /** Element, usually the trigger, whose clicks do not close the popup. */
  ignoreRef?: { current: HTMLElement | null };
  /** Render into the DeskUI provider layer. Use `false` for nested popups such as submenus.
   * @default true
   */
  portal?: boolean;
  /** Additional CSS class on the popup element. */
  className?: string;
  /** Inline styles on the popup element, applied after the measured position. */
  style?: React.CSSProperties;
  /** Popup content. */
  children?: React.ReactNode;
  /** Key down handler on the popup element. */
  onKeyDown?: React.KeyboardEventHandler<HTMLDivElement>;
}
export function Popup(props: PopupProps): React.JSX.Element | null;

/* ============================== menu ============================== */

export interface MenuSeparator {
  /** Marks this entry as a horizontal separator. */
  type: 'separator';
}
export interface MenuCommand {
  /** Command id passed to selection callbacks and matched with `useHotkeys` labels. */
  id?: string;
  /** Visible item label. */
  text?: React.ReactNode;
  /** Registered icon name shown before the label. */
  icon?: string;
  /** Overrides the shortcut registered for this `id` with `useHotkeys`. Pass `null` to hide it. */
  hotkey?: React.ReactNode;
  /** Disables the item and prevents selection.
   * @default false
   */
  disabled?: boolean;
  /** Shows a check mark and exposes the item as a menu item checkbox. */
  checked?: boolean;
  /** Nested menu items. */
  items?: MenuItem[];
  /** Called with this item before the menu-level selection callback. */
  onClick?: (item: MenuCommand) => void;
  /** Optional item type metadata. Command items normally omit it. */
  type?: string;
}
export type MenuItem = '-' | MenuSeparator | MenuCommand;

export interface MenuListProps {
  /** Commands, nested menus, and separators to display. */
  items: MenuItem[];
  /** Desired left edge in viewport pixels. */
  x: number;
  /** Desired top edge in viewport pixels. */
  y: number;
  /** When the menu overflows the right edge, align its right edge to this viewport x coordinate. */
  flipX?: number;
  /** When the menu overflows the bottom edge, align its bottom edge to this viewport y coordinate. */
  flipY?: number;
  /** Called with the command id and item after a leaf item is selected. */
  onSelect?: (id: string | undefined, item: MenuCommand) => void;
  /** Called when the menu closes. */
  onClose?: () => void;
  /** Element, usually the trigger, whose clicks do not close the menu. */
  ignoreRef?: { current: HTMLElement | null };
  /** Marks this list as a submenu so it stays inside its parent popup.
   * @default false
   */
  nested?: boolean;
  /** Item to focus when the menu opens, or `false` to leave focus unchanged.
   * @default 'first'
   */
  focus?: 'first' | 'last' | false;
  /** Id of the trigger element that labels this menu. */
  labelledBy?: string;
  /** Trigger element restored to focus when the menu closes with Escape. */
  triggerRef?: React.RefObject<HTMLElement>;
}
export function MenuList(props: MenuListProps): React.JSX.Element;

export interface MenuBarProps {
  /** Top-level commands. Entries with `items` open menus; entries without them run directly. */
  items: MenuCommand[];
  /** Called with the command id and item after a leaf item is selected. */
  onSelect?: (id: string | undefined, item: MenuCommand) => void;
  /** Additional CSS class on the menu bar. */
  className?: string;
  /** Extra content aligned at the trailing edge of the bar. */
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
  /** Initial fixed size in pixels. Without `size` the pane flexes to fill the remaining space. */
  size?: number;
  /** Minimum size in pixels while dragging.
   * @default 60
   */
  min?: number;
  /** Maximum size in pixels while dragging.
   * @default 5000
   */
  max?: number;
  /** Allows the adjacent divider to collapse and expand this pane on double-click.
   * @default false
   */
  collapsible?: boolean;
  /** Initially hides the pane. Divider state changes this value internally. */
  collapsed?: boolean;
  /** Additional CSS class on the pane element. */
  className?: string;
  /** Pane content. */
  children?: React.ReactNode;
}
export function Pane(props: PaneProps): React.ReactNode;

export interface SplitterProps {
  /** `horizontal` places panes left to right; `vertical` places them top to bottom.
   * @default 'horizontal'
   */
  direction?: 'horizontal' | 'vertical';
  /** Stable key used to save pane sizes and collapsed states in browser local storage. Give panes stable React keys when using it. */
  stateKey?: string;
  /** Pane elements. */
  children?: React.ReactNode;
  /** Additional CSS class on the splitter. */
  className?: string;
  /** Inline styles on the splitter. */
  style?: React.CSSProperties;
}
export function Splitter(props: SplitterProps): React.JSX.Element;

export interface PanelProps {
  /** Heading text or content. When omitted no header is rendered. */
  title?: React.ReactNode;
  /** Registered icon name shown before the title. */
  icon?: string;
  /** Actions or other content aligned at the trailing edge of the header. */
  tools?: React.ReactNode;
  /** Panel body content. */
  children?: React.ReactNode;
  /** Additional CSS class on the panel. */
  className?: string;
  /** Inline styles on the panel. */
  style?: React.CSSProperties;
  /** Adds standard padding to the body.
   * @default false
   */
  padded?: boolean;
  /** Footer content shown while the panel is expanded. */
  footer?: React.ReactNode;
  /** Adds a collapse button and enables double-click collapse on the header.
   * @default false
   */
  collapsible?: boolean;
  /** Starts a collapsible panel collapsed.
   * @default false
   */
  defaultCollapsed?: boolean;
}
export function Panel(props: PanelProps): React.JSX.Element;

export interface TabItem<ID = string> {
  /** Stable tab id used by selection and close callbacks. */
  id: ID;
  /** Visible tab label. */
  text: React.ReactNode;
  /** Registered icon name shown before the label. */
  icon?: string;
  /** Shows a close control. Provide `onClose` on `Tabs` to remove or hide the tab.
   * @default false
   */
  closable?: boolean;
  /** Content rendered in this tab's panel after its first activation. */
  content?: React.ReactNode;
}
export interface TabsProps<ID = string> {
  /** Tabs to display. */
  items: Array<TabItem<ID>>;
  /** Controlled active tab id. */
  active?: ID;
  /** Initial uncontrolled active tab id.
   * @default The first tab id.
   */
  defaultActive?: ID;
  /** Called when the user activates a tab in uncontrolled or controlled use. */
  onChange?: (id: ID) => void;
  /** Called with a closable tab id after its close control, middle-click, or Delete key. */
  onClose?: (id: ID) => void;
  /** Extra content aligned at the trailing edge of the tab bar. */
  extra?: React.ReactNode;
  /** Additional CSS class on the tabs container. */
  className?: string;
  /** Inline styles on the tabs container. */
  style?: React.CSSProperties;
  /** Keeps visited tab panels mounted when inactive. Panels are always mounted lazily on first activation.
   * @default true
   */
  keepAlive?: boolean;
}
export function Tabs<ID = string>(props: TabsProps<ID>): React.JSX.Element;

/* ============================= window ============================= */

export interface DesktopProps {
  /** Windows and other workspace content. */
  children?: React.ReactNode;
  /** Additional CSS class on the desktop. */
  className?: string;
  /** Inline styles on the desktop. Give the desktop a height when it should fill only part of a page. */
  style?: React.CSSProperties;
  /** Shows a taskbar when at least one window is minimized.
   * @default true
   */
  taskbar?: boolean;
}
export function Desktop(props: DesktopProps): React.JSX.Element;

export interface TitleBarProps {
  /** Registered icon name shown before the title. */
  icon?: string;
  /** Window or dialog title content. */
  title?: React.ReactNode;
  /** Id applied to the title text so a parent dialog can use it as its label. */
  titleId?: string;
  /** Shows the close button and is called when it is pressed. */
  onClose?: () => void;
  /** Shows the minimize button and is called when it is pressed. Pass `null` to hide it. */
  onMinimize?: (() => void) | null;
  /** Shows the maximize or restore button and is called when it is pressed. Pass `null` to hide it. */
  onMaximize?: (() => void) | null;
  /** Uses the restore icon and label in the maximize button.
   * @default false
   */
  maximized?: boolean;
  /** Pointer down handler, normally used to start window dragging. */
  onPointerDown?: React.PointerEventHandler<HTMLDivElement>;
  /** Double-click handler, normally used to toggle maximization. */
  onDoubleClick?: React.MouseEventHandler<HTMLDivElement>;
}
export function TitleBar(props: TitleBarProps): React.JSX.Element;

export interface WindowProps {
  /** Stable window id. A random internal id is used when omitted. */
  id?: string;
  /** Stable key used to save position and size in browser local storage. */
  stateKey?: string;
  /** Title shown in the title bar and used as the accessible dialog name. */
  title?: React.ReactNode;
  /** Blocks interaction outside the window, traps focus, shows a backdrop, and closes on Escape when `onClose` is supplied.
   * @default false
   */
  modal?: boolean;
  /** Element inside a modal window that receives initial focus. */
  initialFocusRef?: React.RefObject<HTMLElement>;
  /** Accessible name override. Use it especially when the visible title is omitted or not plain text. */
  'aria-label'?: string;
  /** Registered icon name shown before the title. */
  icon?: string;
  /** Initial left position in pixels within the desktop.
   * @default 60
   */
  x?: number;
  /** Initial top position in pixels within the desktop.
   * @default 40
   */
  y?: number;
  /** Initial width in pixels.
   * @default 420
   */
  width?: number;
  /** Initial height in pixels.
   * @default 300
   */
  height?: number;
  /** Minimum width in pixels while resizing.
   * @default 220
   */
  minWidth?: number;
  /** Minimum height in pixels while resizing.
   * @default 120
   */
  minHeight?: number;
  /** Enables resizing from the window edges and corners.
   * @default true
   */
  resizable?: boolean;
  /** Enables the maximize button and double-click maximize on the title bar.
   * @default true
   */
  maximizable?: boolean;
  /** Enables minimizing to the desktop taskbar for non-modal windows.
   * @default true
   */
  minimizable?: boolean;
  /** Shows the close button and is called when it is pressed. Close a window by stopping rendering it. */
  onClose?: () => void;
  /** Window body content. */
  children?: React.ReactNode;
  /** Footer content. */
  footer?: React.ReactNode;
  /** Toolbar content rendered between the title bar and body. */
  toolbar?: React.ReactNode;
  /** Adds standard padding to the body.
   * @default false
   */
  padded?: boolean;
  /** Additional CSS class on the window. */
  className?: string;
  /** Starts the window maximized.
   * @default false
   */
  defaultMaximized?: boolean;
}
export function Window(props: WindowProps): React.JSX.Element | null;

/* ============================= dialog ============================= */

export interface DialogProps {
  /** Whether the dialog is rendered.
   * @default true
   */
  open?: boolean;
  /** Title shown in the title bar and used as the accessible dialog name. */
  title?: React.ReactNode;
  /** Element inside the dialog that receives initial focus. */
  initialFocusRef?: React.RefObject<HTMLElement>;
  /** Accessible name override. Use it especially when the visible title is omitted or not plain text. */
  'aria-label'?: string;
  /** Registered icon name shown before the title. */
  icon?: string;
  /** Shows the close button and is called when it is pressed or Escape is pressed. */
  onClose?: () => void;
  /** Dialog body content. */
  children?: React.ReactNode;
  /** Footer content, usually action buttons. */
  footer?: React.ReactNode;
  /** Dialog width in pixels when numeric, or any CSS width.
   * @default 420
   */
  width?: number | string;
  /** Additional CSS class on the dialog window. */
  className?: string;
  /** Adds standard padding to the body.
   * @default true
   */
  padded?: boolean;
}
export function Dialog(props: DialogProps): React.JSX.Element | null;

export interface MessageBoxProps<V = unknown> {
  /** Icon and visual tone of the message box.
   * @default 'info'
   */
  type?: 'info' | 'question' | 'warning' | 'error' | 'prompt' | (string & {});
  /** Dialog title. */
  title?: React.ReactNode;
  /** Message content. */
  text?: React.ReactNode;
  /** Initial text in the input of a prompt dialog.
   * @default ''
   */
  input?: string;
  /** Buttons in footer order. */
  buttons: Array<MessageBoxButton<V>>;
  /** Called with the chosen button value; prompt dialogs pass the input text or `null` when cancelled. */
  onDone: (value: V | string | null | undefined) => void;
  /** Dialog width in pixels when numeric, or any CSS width.
   * @default 380
   */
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
  /** Command id passed to click callbacks and matched with `useHotkeys` labels. */
  id?: string;
  /** Visible command label. */
  text?: React.ReactNode;
  /** Registered icon name for the command. */
  icon?: string;
  /** Large commands stand alone; small commands stack in groups of up to three.
   * @default 'large'
   */
  size?: 'large' | 'small';
  /** Menu items opened below the command. */
  items?: MenuItem[];
  /** Marks a toggleable command as pressed.
   * @default false
   */
  active?: boolean;
  /** Disables the command.
   * @default false
   */
  disabled?: boolean;
  /** Tooltip text. When omitted, a plain string `text` label is used as the tooltip. */
  tooltip?: string;
  /** Overrides the shortcut registered for this `id` with `useHotkeys`. Pass `null` to hide it. */
  hotkey?: React.ReactNode;
  /** Called with this item before the ribbon-level click callback. */
  onClick?: (item: RibbonItem) => void;
  /** Use `'custom'` together with `render` for arbitrary content. */
  type?: 'custom' | string;
  /** Render function for a custom item. */
  render?: () => React.ReactNode;
}
export interface RibbonGroup {
  /** Caption displayed under the group. */
  text?: React.ReactNode;
  /** Commands, separators (`'-'`), and custom items in the group. */
  items: Array<RibbonItem | '-'>;
}
export interface RibbonTab<ID = string> {
  /** Stable tab id used by selection callbacks. */
  id: ID;
  /** Visible tab label. */
  text: React.ReactNode;
  /** Command groups shown when this tab is active. */
  groups: RibbonGroup[];
  /** Uses the accent background, commonly for a File tab.
   * @default false
   */
  accent?: boolean;
  /** Called instead of activating the tab when it is clicked or activated from the keyboard. */
  onClick?: () => void;
}
export interface RibbonProps<ID = string> {
  /** Ribbon tabs. */
  tabs: Array<RibbonTab<ID>>;
  /** Controlled active tab id. */
  active?: ID;
  /** Initial uncontrolled active tab id.
   * @default The first tab id.
   */
  defaultActive?: ID;
  /** Called when a tab is activated in uncontrolled or controlled use. */
  onTabChange?: (id: ID) => void;
  /** Called with the command id and command or menu item after a command is chosen. */
  onClick?: (id: string | undefined, item: RibbonItem | MenuCommand) => void;
  /** Extra content aligned at the trailing edge of the tab row. */
  extra?: React.ReactNode;
  /** Additional CSS class on the ribbon. */
  className?: string;
  /** Enables collapsing to only the tab row with the pin button or by double-clicking a tab.
   * @default true
   */
  collapsible?: boolean;
}
export function Ribbon<ID = string>(props: RibbonProps<ID>): React.JSX.Element;

/* ============================= sidebar ============================ */

export interface SidebarItem<ID = string> {
  /** Stable item id passed to selection callbacks. */
  id: ID;
  /** Visible item label. It becomes the tooltip while the sidebar is collapsed. */
  text?: React.ReactNode;
  /** Registered icon name. Items without an icon show a small dot. */
  icon?: string;
  /** Badge content. In the collapsed sidebar any badge becomes a small red dot. */
  badge?: React.ReactNode;
  /** Nested child items. Clicking a parent expands or collapses the branch. */
  items?: Array<SidebarItem<ID> | '-' | { type: 'title'; text: React.ReactNode }>;
  /** Initially expands a branch.
   * @default false
   */
  open?: boolean;
  /** Optional item type metadata. Navigation items normally omit it. */
  type?: string;
}
export interface SidebarProps<ID = string> {
  /** Navigation items, separators (`'-'`), and section titles. */
  items: Array<SidebarItem<ID> | '-' | { type: 'title'; text: React.ReactNode }>;
  /** Controlled selected item id. */
  selected?: ID | null;
  /** Initial uncontrolled selected item id.
   * @default null
   */
  defaultSelected?: ID | null;
  /** Called with the selected leaf item id. */
  onSelect?: (id: ID | null) => void;
  /** Controlled collapsed state. */
  collapsed?: boolean;
  /** Initial uncontrolled collapsed state.
   * @default false
   */
  defaultCollapsed?: boolean;
  /** Called when the collapse button changes the state. */
  onCollapse?: (collapsed: boolean) => void;
  /** Header content shown beside the collapse button while expanded. */
  header?: React.ReactNode;
  /** Footer content, or a function that receives the collapsed state. */
  footer?: React.ReactNode | ((collapsed: boolean) => React.ReactNode);
  /** Expanded width in pixels. The collapsed width is fixed at 52 pixels.
   * @default 220
   */
  width?: number;
  /** Additional CSS class on the navigation element. */
  className?: string;
}
export function Sidebar<ID = string>(props: SidebarProps<ID>): React.JSX.Element;

/* ============================ accordion =========================== */

export interface AccordionItem<ID = string> {
  /** Stable cell id used internally for expansion state. */
  id: ID;
  /** Heading content. */
  title: React.ReactNode;
  /** Registered icon name shown before the title. */
  icon?: string;
  /** Content shown while this cell is expanded. */
  content?: React.ReactNode;
  /** Initially expands this cell. Without `multi`, only the first initially open item stays open.
   * @default false
   */
  open?: boolean;
}
export interface AccordionProps<ID = string> {
  /** Cells to display. */
  items: Array<AccordionItem<ID>>;
  /** Allows several cells to be expanded at the same time.
   * @default false
   */
  multi?: boolean;
  /** Additional CSS class on the accordion. */
  className?: string;
  /** Inline styles on the accordion. */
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
  /** Text or rich React content shown in the tooltip. Empty content disables the tooltip. */
  text: React.ReactNode;
  /** Usually one focusable element that triggers the tooltip. */
  children?: React.ReactNode;
  /** Preferred side. The tooltip flips to another side when there is not enough viewport space.
   * @default 'bottom'
   */
  placement?: 'bottom' | 'top' | 'right' | 'left';
  /** Hover or keyboard-focus delay in milliseconds.
   * @default 400
   */
  delay?: number;
  /** Disables the tooltip without unmounting the child.
   * @default false
   */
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
