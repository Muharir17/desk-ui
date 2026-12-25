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
  /** Tooltip text and fallback accessible name. */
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
  /** Buttons in footer order; defaults to one localized primary OK button with value `true`. */
  buttons?: Array<MessageBoxButton<V>>;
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
  /** Extra class names for the root element. */
  className?: string;
  /** Inline styles for the root element. */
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
  /** Not available in server mode; rows come from `onRequest`. */
  data?: never;
  /** Not available in server mode. */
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
  /** Extra class names for the root element. */
  className?: string;
  /** Inline styles for the root element. */
  style?: React.CSSProperties;
  /** Content of the empty state. @default localized "Empty list" text */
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
  /** Extra class names for the root element. */
  className?: string;
  /** Inline styles for the root element. */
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
  /** Extra class names for the root element. */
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
  /** Extra class names for the root element. */
  className?: string;
  /** Inline styles for the root element. */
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
  /** Extra class names for the root element. */
  className?: string;
  /** Inline styles for the root element. */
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
  /** Extra class names for the root element. */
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
  /** Extra class names for the root element. */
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
  /** Extra class names for the root element. */
  className?: string;
}
export function SkeletonCards(props: SkeletonCardsProps): React.JSX.Element;
export interface SkeletonChartProps {
  /** Chart height in pixels. @default 220 */
  height?: number;
  /** Number of bars. @default 12 */
  bars?: number;
  /** Extra class names for the root element. */
  className?: string;
}
export function SkeletonChart(props: SkeletonChartProps): React.JSX.Element;
export interface SkeletonListProps {
  /** Number of rows. @default 6 */
  count?: number;
  /** Show a round avatar placeholder per row. @default true */
  avatar?: boolean;
  /** Extra class names for the root element. */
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
  /** Marks the input invalid; supplied by the `Field` render function. */
  'aria-invalid'?: React.AriaAttributes['aria-invalid'];
  /** IDs of elements describing the input; supplied by the `Field` render function. */
  'aria-describedby'?: string;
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
  /** Marks the input invalid; supplied by the `Field` render function. */
  'aria-invalid'?: React.AriaAttributes['aria-invalid'];
  /** IDs of elements describing the input; supplied by the `Field` render function. */
  'aria-describedby'?: string;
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
  /** Marks the input invalid; supplied by the `Field` render function. */
  'aria-invalid'?: React.AriaAttributes['aria-invalid'];
  /** IDs of elements describing the input; supplied by the `Field` render function. */
  'aria-describedby'?: string;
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
  /** Called with the active value or array of active values when a click or a selection key changes it. */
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
  /** Extra class names for the root element. */
  className?: string;
  /** Inline styles for the root element. */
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
  /** Extra class names for the root element. */
  className?: string;
  /** Inline styles for the root element. */
  style?: React.CSSProperties;
}
export function Table<Row extends Record<string, unknown> = Record<string, unknown>>(props: TableProps<Row>): React.JSX.Element;

/* ============================ utilitas ============================ */

export function cx(...values: ClassValue[]): string;
/** Triggers a browser download for a Blob and revokes its object URL. */
export function downloadBlob(blob: Blob, filename?: string): void;
