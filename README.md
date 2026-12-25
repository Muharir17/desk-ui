# DeskUI

DeskUI is a **React 18 and Tailwind CSS v4** component library for desktop-style web applications. It provides a consistent set of ready-to-use components for business applications, including menu bars, toolbars, windows, data grids, tree views, and compact forms.

![DeskUI inventory demo with a ribbon toolbar, navigation tree, data grid, and product form](docs/images/deskui-inventory.png)

## Components

| Category | Components |
|---|---|
| Core | `DeskUIProvider` (themes, popups, dialogs), `Icon`, `Button`, `ButtonGroup`, `Progress` |
| Layout & Windows | `Splitter` + `Pane`, `Panel`, `Tabs`, `Desktop`, `Window`, `Dialog` |
| Menu & Toolbar | `MenuBar`, `MenuList`, `useContextMenu()`, `useHotkeys()`, `Toolbar`, `ToolButton`, `ToolMenuButton`, `ToolSeparator`, `ToolSpacer`, `StatusBar` |
| Grid, Tree & Table | `Grid` (virtual scrolling, sorting, column resizing, multi-selection, keyboard navigation, inline editing), `Tree` (tri-state checkboxes), `Table` |
| Forms & Inputs | `Form`, `Field`, `FieldSet`, `FormRow`, `Input`, `TextArea`, `NumberInput`, `MaskedInput`, `CurrencyInput`, `Checkbox`, `Switch`, `RadioGroup`, `Combo`, `Calendar`, `DatePicker` |
| Message boxes | `useDialog()` provides promise-based `alert`, `confirm`, and `prompt` methods |

The built-in themes are `flat`, `flat-dark`, `classic` (classic Windows), `mac` (macOS), and `high-contrast`.

### DHTMLX Suite component mapping

| DHTMLX widget | DeskUI |
|---|---|
| Layout | `Splitter`/`Pane`, `Panel`, `Accordion` |
| Window, Popup, Message | `Desktop`/`Window`, `Dialog`, `Popup`, `Tooltip`, `useDialog()`, `useMessage()` |
| Menu, Toolbar, Ribbon, Sidebar, Tabbar | `MenuBar`, `useContextMenu()`, `Toolbar`, `Ribbon`, `Sidebar`, `Tabs` |
| Grid, TreeGrid, Tree | `Grid` (+ `treeColumn`), `Tree`, `Table` |
| List, DataView, Pagination | `List` (virtual scrolling, drag-to-reorder), `DataView`, `Pagination` |
| Chart | `Chart` (bar, barH, stacked, line, area, pie, donut) |
| Form, Calendar, ComboBox, Slider, TimePicker, ColorPicker | `Form`/`Field`, `Calendar`, `DatePicker`, `Combo`, `MultiCombo`, `Slider`, `TimePicker`, `ColorPicker` |
| Other form controls | `MaskedInput`, `CurrencyInput`, `CheckboxGroup`, `ToggleGroup`, `RadioGroup`, `Switch`, `Avatar`, `FileUpload` |
| — | `Skeleton`, `SkeletonText`, `SkeletonTable`, `SkeletonCards`, `SkeletonChart`, `SkeletonList` |

Grid supports frozen columns (`leftSplit`, `rightSplit`), drag-to-reorder columns (`reorderable`, `columnOrder`/`defaultColumnOrder`/`onColumnOrderChange`; keyboard: focus a cell, then **Alt+Shift+ArrowLeft/Right** moves its column one step inside its frozen/scroll section), header filters (`filter: 'text'|'select'` and numeric expressions like `>100` or `5..20`), footer and group summaries (`summary`), drag-to-group (`groupBy`), TreeGrid, column visibility, automatic column widths, header menus (including **Move left**/**Move right** for reordering), copying with Ctrl+C, and CSV, XLSX, and PDF export (`gridToCSV`, `deskui/grid-xlsx`, `deskui/grid-pdf`).

Row dragging between grids, range selection, and row or column spanning are outside the current feature set. The scope covers the Suite components listed above. Gantt, Scheduler, Kanban, Spreadsheet, Pivot, and Diagram are separate DHTMLX products.

## Project structure

```text
src/
  index.js            Public component exports
  Provider.jsx        DeskUIProvider, useDialog, useContextMenu, THEMES
  Layout.jsx          Splitter, Pane, Panel, Tabs
  Window.jsx          Desktop, Window, TitleBar
  Dialog.jsx          Dialog, MessageBox
  Menu.jsx            MenuBar, MenuList
  Hotkeys.jsx         useHotkeys
  Button.jsx          Button, Toolbar*, StatusBar, Progress
  Grid.jsx  Tree.jsx  Table.jsx  Form.jsx  MaskedInput.jsx  Chart.jsx  Skeleton.jsx
  Ribbon.jsx Sidebar.jsx Accordion.jsx List.jsx DataView.jsx Pagination.jsx Tooltip.jsx
  Slider.jsx TimePicker.jsx ColorPicker.jsx MultiCombo.jsx ToggleGroup.jsx Avatar.jsx FileUpload.jsx
  Popup.jsx Icon.jsx  utils.js
  styles/
    deskui.css        Component styles and theme tokens in @layer components
    tailwind.css      Tailwind v4 theme utilities and theme-* variants
demo/                 Demo app with lazy-loaded modules
build.mjs             Build script for esbuild and the Tailwind CLI
```

## Documentation site

Every component has a page with live examples, props, and keyboard shortcuts, plus guides for theming and [migration](docs-site/pages/migration.js). Run `npm run demo` and open `/docs/`. Sources live in `docs-site/`; prop descriptions come from the JSDoc in `types/index.d.ts`. `npm run test:docs` checks API coverage and audits every page in Chromium.

## Getting started

```bash
npm ci
npm run build        # Build the package in dist/ and the demo in site/
npx serve site       # Serve the demo locally
```

To try DeskUI in another application, run `npm pack` after building and install the resulting tarball with `npm install /path/to/deskui-0.3.0.tgz`.

Find booking grid examples for [Laravel and Inertia React](docs/Integration.md#laravel-and-inertia-react), the [Next.js App Router](docs/Integration.md#nextjs-app-router), and [other frameworks and backend languages](docs/Integration.md#other-frameworks-and-languages).

### Using React and Tailwind v4 with Vite

```css
/* src/app.css */
@import "deskui/tailwind.css";   /* Or use the path to src/styles/tailwind.css */
```

```jsx
import { DeskUIProvider, MenuBar, Toolbar, ToolButton, Splitter, Pane, Panel, Grid } from 'deskui';

const columns = [{ id: 'name', header: 'Name' }];
const rows = [{ id: 1, name: 'Example item' }];

export default function App() {
  return (
    <DeskUIProvider theme="flat" className="h-dvh">
      <MenuBar items={[{ text: 'File', items: [{ id: 'new', text: 'New', hotkey: 'Ctrl+N' }] }]}
               onSelect={(id) => console.log(id)} />
      <Toolbar><ToolButton icon="plus" text="New" /></Toolbar>
      <Splitter>
        <Pane size={240} collapsible><Panel title="Navigation">…</Panel></Pane>
        <Pane><Grid columns={columns} data={rows} selection="multi" /></Pane>
      </Splitter>
    </DeskUIProvider>
  );
}
```

For plain CSS, use `import 'deskui/deskui.css'`.

### Using the Next.js App Router

Import the package CSS from your layout. Put screens that use state, event handlers, or refs in a Client Component with the `'use client'` directive. Import components from `deskui` or from subpaths such as `deskui/Grid`, `deskui/Combo`, and `deskui/Provider`.

See the [App Router example](docs/Integration.md#nextjs-app-router) for passing server-provided data to a DeskUI Client Component.

### Server-side Grid

Supply `onRequest` to load Grid rows from an API. The Grid requests a new page when the user sorts, filters, or groups the data. `page` is zero-based, and the response contains the requested rows and the total number of matching rows.

```jsx
import { Grid } from 'deskui/Grid';

const columns = [
  { id: 'guest', header: 'Guest', filter: 'text' },
  { id: 'status', header: 'Status', filter: 'select', filterOptions: ['Confirmed', 'Pending'] },
];

async function loadBookings(query, signal) {
  const params = new URLSearchParams({ query: JSON.stringify(query) });
  const response = await fetch(`/api/bookings?${params}`, { signal });
  if (!response.ok) throw new Error('Booking search failed');
  return response.json();
}

export function BookingsGrid() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 400 }}>
      <Grid columns={columns} onRequest={loadBookings} pageSize={50} groupable />
    </div>
  );
}
```

- Paging is the default. Use `loadMode="infinite"` to append pages when the user scrolls near the end or presses **Load more**. Failed requests can be retried from the Grid.
- Apply `sort` (`{ id, dir }` or `null`), `filter` (a map of column IDs to strings), and `group` (a column ID or `null`) on the server before paging. Return flat rows with stable, unique IDs and a consistent order across pages. For grouping, return rows in group order. Group headers and summaries use the rows currently loaded.
- Changing `requestKey` starts again at page zero with the current sort, filters, and grouping. Pass the supplied abort signal to your fetch call. Select filters use the column's `filterOptions`.
- In Next.js, create the request handler inside a Client Component. For hierarchical rows, use the existing `data` and `treeColumn` props in local mode.

### Grid ref methods

Pass a React ref to `Grid` to call these methods after it mounts. TypeScript apps can use `useRef<GridHandle>(null)` with `GridHandle` imported from `deskui/Grid`.

| Method | Behavior |
| --- | --- |
| `scrollToRow(id)` | Scrolls a row into view by its exact ID and returns `true` when found. Filtered, collapsed, or unloaded rows return `false`. |
| `getSelected()` | Returns a copy of the selected IDs, including selections retained across pages. |
| `setFilter(columnId, value)` | Sets a filter on a known column and returns whether the column exists. Pass `null`, `undefined`, or an empty string to clear it. Server mode sends the resulting filter in its next request. |
| `exportCSV(separator = ';')` | Returns CSV text for the current filtered and sorted data view with the columns currently shown. Server mode exports the loaded page or the accumulated infinite-scroll rows. |
| `getExportData()` | Returns a plain snapshot of the current view — visible columns in display order with their pixel widths, and rows in filtered and sorted order. Group entries and tree levels are included; collapsed groups and tree nodes are exported in full. In server mode only the loaded rows are included, with no skeleton rows. |

Read the updated view after React applies a filter change. In server mode, the updated rows are available after the request resolves.

### Export Grid data to XLSX

`gridToXLSX` lives in its own entry point so the XLSX writer never joins the initial bundle. Load it with a dynamic import when the user asks for an export:

```jsx
import { downloadBlob } from 'deskui/utils';

async function exportExcel(gridRef) {
  const { gridToXLSX } = await import('deskui/grid-xlsx');
  const blob = await gridToXLSX(gridRef.current.getExportData(), {
    sheetName: 'Products',
    title: 'Inventory',
  });
  downloadBlob(blob, 'inventory.xlsx');
}
```

The writer is dependency-free: numbers, dates, and booleans become real Excel cells, the header row is frozen and bold, column widths follow the grid, and group subtotals and tree indentation are preserved. `gridToXLSX` also accepts plain `{ columns, rows }` data without a Grid ref, and `options` accepts `sheetName`, `title`, and `totals: false` to skip the summary row. The total covers every exported row, including rows inside collapsed tree nodes, so in a TreeGrid it can differ from the footer on screen. In server mode the snapshot contains only the rows the grid has loaded.

### Export Grid data to PDF

`gridToPDF` takes the same data. It uses jsPDF, an optional peer dependency that only apps with PDF export need: run `npm install jspdf` (version 4.2.1 or later 4.x).

```jsx
const { gridToPDF } = await import('deskui/grid-pdf');
const blob = await gridToPDF(gridRef.current.getExportData(), {
  title: 'Inventory',
  pageSize: 'f4',
  pageNumbers: (page, pages) => `Page ${page} of ${pages}`,
});
downloadBlob(blob, 'inventory.pdf');
```

The header repeats on every page, long text wraps, and columns that do not fit continue on the next pages with the first column repeated. Options are `title`, `subtitle`, `orientation` (`auto` by default), `pageSize` (`a4`, `letter`, `legal`, `f4`, or `[width, height]` in millimetres), `margin`, `fontSize`, `pageNumbers`, `totals`, and `font`. The built-in font covers Western European text; other characters print as `?` with a console warning unless you pass `font: { name, data, boldData }` with a TrueType font.

### Grid cell validation

Set `validate(value, row)` on an editable column. Return an error message to keep the original value, or return nothing to accept the change. The Grid shows the message in the cell and calls `onCellEdit` only for an accepted change.

```tsx
import type { GridColumn } from 'deskui/Grid';

const columns: GridColumn[] = [{
  id: 'quantity',
  header: 'Quantity',
  type: 'number',
  editable: true,
  validate: (value) => {
    if (typeof value !== 'number' || value < 0) return 'Enter a nonnegative quantity.';
  },
}];
```

Validation runs on commit using a synchronous rule. Numeric columns pass a number or `null` for a blank entry. Checkbox columns pass booleans, and other editors pass strings. Use Escape to discard an invalid draft. For server-backed editing, validate updates in the backend as well.

### Loading and moving Tree nodes

Mark a remote parent with `hasChildren: true` and omit `items`. When the user expands the node, Tree calls `loadChildren(node, signal)`, caches the returned children, and offers a retry if loading fails. A successful empty array removes the expand control. Use stable, unique node IDs and change `loadKey` when switching data sources to reset the cache and the Tree's internal state.

```jsx
import { useState } from 'react';
import { Tree } from 'deskui/Tree';

export function FolderTree({ roots }) {
  const [data, setData] = useState(roots);
  return (
    <Tree
      data={data}
      loadChildren={async (folder, signal) => {
        const response = await fetch(`/api/folders/${encodeURIComponent(folder.id)}/children`, { signal });
        if (!response.ok) throw new Error('Could not load folder');
        return response.json();
      }}
      onMove={setData}
    />
  );
}
```

`onMove(nextData, move)` enables desktop drag-and-drop. Drop near the top, center, or bottom of a row to place the source before, inside, or after the target. Expand an unloaded target and wait for its children before dropping inside it. The callback receives the new tree and the destination parent ID and index. Apply the new tree in your app and use the move details if you need to persist the change.

### Saving layouts

Give a `Splitter`, `Window`, or `Grid` a stable `stateKey` to restore its layout after a remount or reload. Each component type uses its own namespace in browser local storage.

- `<Splitter stateKey="inventory-panels">` saves pane sizes and collapsed states. Give panes stable React keys to keep their settings when you reorder or add panes.
- `<Window stateKey="inventory-editor">` saves the window's position and size. The restored position keeps the title within the workspace.
- `<Grid stateKey="inventory-columns">` saves column widths, visibility, and order by column ID in both local and server modes.

Use a distinct key for each layout within a component type. Defaults apply when a valid saved layout is unavailable. Components restore settings in the browser after their initial render.

### Keyboard shortcuts

Register shortcuts with `useHotkeys` while a component is mounted. Menu items with the same `id` display the shortcut in menu bars, toolbar menus, ribbon menus, and context menus.

```jsx
import { useHotkeys } from 'deskui/Hotkeys';
import { MenuBar } from 'deskui/Menu';

export function EditorMenu({ onSave, onRedo, canRedo }) {
  useHotkeys([
    { id: 'save', keys: 'Mod+S', handler: onSave },
    { id: 'redo', keys: ['Mod+Y', 'Mod+Shift+Z'], enabled: canRedo, handler: onRedo },
  ]);
  return (
    <MenuBar
      items={[{ text: 'File', items: [
        { id: 'save', text: 'Save', onClick: onSave },
        { id: 'redo', text: 'Redo', disabled: !canRedo, onClick: onRedo },
      ] }]}
    />
  );
}
```

- **Keys.** `Mod` is Command on macOS and Ctrl elsewhere. Combine it with `Ctrl`, `Alt`, `Shift`, or `Meta`, and use names such as `Del`, `Esc`, `Up`, `F5`, `Space`, or `Plus`. Browsers reserve some combinations, such as Ctrl+N and Ctrl+W.
- **Text fields.** Typing and standard editing keys such as Ctrl+Z stay with the focused field. Commands such as Ctrl+S still run. Set `allowInInput` to `true` or `false` to override this for a binding.
- **Focused controls.** Without Ctrl, Alt, or Meta, Enter and Space stay with a focused button, link, or checkbox, and arrow keys stay with radio buttons and sliders. Open menus and popups keep their own navigation and Escape keys.
- **Modals.** While a `Dialog` or modal `Window` is open, only shortcuts registered by components rendered inside it run. Escape closes a modal that has `onClose`.
- **Holding a key.** The handler runs once per press. Set `repeat: true` for commands such as undo.
- **Conflicts.** When two enabled bindings share a combination, one handler runs. Within a hook call, the first binding has priority. Across components, a child has priority over its parent, and a component mounted later has priority over an earlier one. Shortcuts skip events whose default action a component has already prevented, such as Ctrl+A in a multi-select Grid.

### Tooltips

DeskUI controls use styled tooltips instead of the browser's native `title` behavior whenever they are rendered inside `DeskUIProvider`. Toolbar buttons, ribbon commands, collapsed sidebar items, toggle buttons, window and taskbar buttons, color swatches, avatars, and splitter hints use the shared layer. Existing `title` props remain the text source but are emitted as `data-dui-tip`, so no native and DeskUI tooltip appears at the same time. A `tooltip` prop is also available on buttons and toolbar buttons, and a `hotkey` label is shown beside the tooltip text. Ribbon commands pick up a shortcut registered with `useHotkeys` through their command `id` unless `hotkey` is set explicitly.

The shared implementation is delegated and loads on the first hover or keyboard focus that needs it. It does not attach state or listeners to each control. You can use the same attributes for lightweight custom content:

```jsx
<button type="button" data-dui-tip="Save all changes" data-dui-tip-key="Ctrl+S" aria-label="Save">
  <Icon name="save" />
</button>

<div className="truncate" data-dui-tip-overflow="">
  Only shown when this long text is clipped
</div>
```

- `data-dui-tip="text"` shows text. The layer suppresses it when it merely repeats fully visible control text; it is still useful for icon-only controls, clipped text, or a different title.
- `data-dui-tip-key="Ctrl+S"` adds a shortcut label. Keep shortcuts truthful and platform appropriate.
- `data-dui-tip-place="top|right|bottom|left"` chooses the preferred side. The tooltip flips and clamps inside the viewport.
- `data-dui-tip-overflow` enables clipped-text mode. If the attribute is empty, the element's `textContent` becomes the tooltip. The tooltip appears only when the element or one of its children is actually clipped, which is how Grid cells and headers should use it. Put the attribute on the cell or header content element that has `overflow: hidden`/`text-overflow: ellipsis`; do not add per-cell React state or event listeners.

Tooltips open after a short hover delay or on keyboard-visible focus (`:focus-visible`). Escape closes only an open tooltip, except that a focus tooltip repeating the control's name lets Escape through to the dialog. The pointer may move onto the tooltip unless it covers another control with its own tooltip, which then takes over. Touch input does not create hover tooltips, and scroll, resize, or pointer down dismisses one. When the tooltip adds information beyond the accessible name, the layer merges its ID into `aria-describedby` and removes only that ID afterwards. Without a `DeskUIProvider`, controls keep their accessible names but show no tooltip.

Use the `<Tooltip>` component when the content needs React markup or an explicit placement. It accepts `text` (including React nodes), `placement="top|right|bottom|left"`, `delay`, and `disabled`:

```jsx
<Tooltip text={<b>Reordering is saved automatically</b>} placement="left">
  <Button icon="info" aria-label="About ordering" />
</Tooltip>
```

### Form validation

Give each `Field` a synchronous `validate` function. It receives the submitted `FormData` and returns a message for an invalid value. `Form` runs every mounted rule on submit and calls `onSubmit` with the original form event when all rules pass. Feedback is updated on each submission.

```jsx
import { Field, Form, Input } from 'deskui/Form';
import { Button } from 'deskui/Button';

export function BookingForm({ onSave }) {
  return (
    <Form onSubmit={(event) => onSave(new FormData(event.currentTarget))}>
      <Field
        label="Guest name"
        validate={(values) => {
          if (!String(values.get('guest') ?? '').trim()) return 'Enter the guest name.';
        }}
      >
        {(control) => <Input {...control} name="guest" aria-required="true" />}
      </Field>
      <Button type="submit">Save booking</Button>
    </Form>
  );
}
```

Spread the render function's control props onto the input to connect its label, hint, and error for assistive technology. Use a `name` on native inputs to include their values in `FormData`. A rule can also read controlled values for widgets such as `DatePicker`. Pass server feedback through the existing `error` prop.

Browser constraints such as an input's `required` attribute run before DeskUI rules. Use `<Form noValidate>` to handle feedback for those constraints in your own rules. The `Field` prop `required` adds a visual marker.

### Masked inputs

`MaskedInput` formats identifiers while keeping the submitted and emitted value free of mask literals. `onChange(raw, { formatted, complete })` receives the raw characters, the displayed text, and whether the mask is complete. With a `name`, only a hidden input carries that name, so `FormData` contains the raw value. Both controlled (`value`) and uncontrolled (`defaultValue`) forms are supported, and refs point to the visible input element.

| `mask` | Display pattern | Raw value |
|---|---|---|
| `'nik'` | `9999 9999 9999 9999` | 16 digits |
| `'npwp'` | `99.999.999.9-999.999` through 15 digits; `9999 9999 9999 9999` for 16 digits | 15 or 16 digits are complete |
| `'phone'` | `0812-0000-0000`-style grouping | Indonesian numbers normalized to start with `0`; 10 to 13 digits are complete |

A custom mask uses `9` for a digit, `A` for an ASCII letter, `*` for either one, and every other character as a literal. Typing, selection replacement, deletion beside separators, and formatted or partly invalid paste input keep the caret at the logical character position. Phone input accepts `08…`, `628…`, and `+628…`. Composition text is left alone until the IME composition ends.

`CurrencyInput` accepts a `number` or `null` and emits the same type. Grouping and decimal separators follow the provider locale (`1.234.567,89` in Indonesian and `1,234,567.89` in English). `currency` defaults to `'IDR'` and is shown as a prefix, which is also exposed to screen readers through `aria-describedby`. Use `decimals` (default `0`), `min`, `max`, and `allowNegative` to constrain entry. The locale's decimal separator is always recognized, even with `decimals={0}`: the fraction stays visible while editing, the emitted value is rounded to `decimals` half away from zero, and the extra digits drop from the display on blur. Values are not clamped while typing; `min` and `max` apply on blur and before a form submit triggered by Enter, rounding inwards when a bound falls between two representable values. An empty input emits `null`. A named field submits the locale-independent numeric string (never exponent notation) through the same hidden-input mechanism. Because the public value is a JavaScript `number`, very large amounts remain subject to its precision limits.

```jsx
import { Button } from 'deskui/Button';
import { Field, Form } from 'deskui/Form';
import { CurrencyInput, MaskedInput } from 'deskui/MaskedInput';

export function ApplicantForm({ onSave }) {
  return (
    <Form onSubmit={(event) => onSave(new FormData(event.currentTarget))}>
      <Field
        label="NIK"
        validate={(values) => {
          if (String(values.get('nik') ?? '').length !== 16) return 'Enter the 16-digit NIK format.';
        }}
      >
        {(control) => (
          <MaskedInput {...control} mask="nik" name="nik" defaultValue="1234567890123456" />
        )}
      </Field>
      <Field label="NPWP">
        {(control) => <MaskedInput {...control} mask="npwp" name="npwp" defaultValue="000000000000000" />}
      </Field>
      <Field label="Phone">
        {(control) => <MaskedInput {...control} mask="phone" name="phone" defaultValue="081200000000" />}
      </Field>
      <Field label="Loan amount">
        {(control) => <CurrencyInput {...control} name="amount" defaultValue={1250000} min={0} />}
      </Field>
      <Button type="submit">Save applicant</Button>
    </Form>
  );
}
```

The example numbers are placeholders. Masks check only the entered format and length; they do not verify that a NIK or NPWP exists, belongs to a person, or passes an issuing authority's checksum or registration rules. Validate those facts on the server when your application needs them.

Known limits: because both components rewrite the input text to apply formatting, the browser's native undo (Ctrl/Cmd+Z) does not step through individual edits in these fields. Pasted numbers are interpreted by separator position, so a paste that mixes both separators is disambiguated by the rules above rather than by the source document's locale.

### Theme selection

Use `<DeskUIProvider theme="auto">` to follow the device's light or dark preference and update when it changes. With server rendering, automatic mode starts with `flat` and resolves the device preference after hydration. `useDeskUI().theme` exposes the active palette, and `getThemes(locale)` returns localized options for a theme picker.

Use `<DeskUIProvider theme="high-contrast">` for stronger text contrast, control borders, and visible keyboard focus. Tailwind users can customize this palette with the `theme-high-contrast:` variant. Keep the default `flat` palette by omitting the `theme` prop.

### Locale

Use `locale="id"` for Indonesian or `locale="en"` for English. The default is `id`. The provider localizes built-in text and formats numbers and dates, including in popups. Your application supplies its own labels and data. DatePicker returns a local date as `YYYY-MM-DD`, and TimePicker returns a time as `HH:mm`.

```jsx
<DeskUIProvider theme="flat" locale="en">
  <App />
</DeskUIProvider>
```

## Performance

The table shows approximate initial demo bundle sizes reported by `npm run build`.

| Initial demo payload | gzip |
|---|---|
| Application JavaScript and components | ~30 KB |
| Minified Tailwind and DeskUI CSS | ~14 KB |
| React 18 production build (cached CDN) | ~42 KB |

1. **Per-component imports** such as `import { Grid } from 'deskui/Grid'` limit the modules the bundler needs to process. The main `deskui` entry point provides all public exports.
2. **Code splitting** with `React.lazy` and `Suspense` loads modules such as Chart, DataView, and ColorPicker when their demo sections open.
3. **Virtualization** renders a window of rows in the DOM. Grid uses it by default. List uses it when `itemHeight` is set and the item count exceeds 150 by default.
4. **Pagination** displays one page of cards at a time in DataView.
5. **Lazy tab mounting** renders tab content on first visit and preserves its state with `keepAlive`.
6. **`useDeferredValue`** keeps typing responsive when filtering thousands of grid rows.
7. **CSS containment** uses `contain: layout paint` in scroll areas and `content-visibility: auto` on cards with the `.dui-cv` class. Animations use `transform` and `opacity`.
8. **Production builds** use esbuild minification and code splitting, Tailwind minification, and the React production build from a CDN.

See the [performance guide](docs/Performance.md) for lazy-loading patterns, bundle budgets, and large-data checks.

## Skeleton

```jsx
<Grid columns={columns} data={rows} loading={loading} />
<Chart type="bar" data={data} loading={loading} />
<List data={tasks} loading={loading} />
<DataView data={cards} loading={loading} />

<Suspense fallback={<SkeletonCards count={12} />}><Catalog /></Suspense>
{loading ? <SkeletonText lines={3} /> : <p>{content}</p>}
```

## Tailwind CSS v4

- DeskUI styles live in `@layer components`, so Tailwind utilities passed through `className` can override them.
- Theme tokens are available as utilities such as `bg-dui-surface`, `bg-dui-surface-2`, `text-dui-muted`, `text-dui-accent`, `border-dui-border`, `rounded-dui`, `shadow-dui`, and `font-dui`.
- Use `theme-flat:`, `theme-dark:`, `theme-classic:`, and `theme-mac:` to apply utilities to a specific built-in theme.

```jsx
<div className="p-3 rounded-dui bg-dui-surface-2 border border-dui-border theme-mac:rounded-xl theme-classic:shadow-none" />
```

## Creating a custom theme

Define a theme by overriding CSS custom properties.

```css
.dui-theme-green {
  --dui-accent: #1f8a4c;
  --dui-accent-2: #17703d;
  --dui-selected: #d6f0df;
  --dui-title-bg: #1f8a4c;
  --dui-title-text: #fff;
}
```

```jsx
<DeskUIProvider theme="green">…</DeskUIProvider>
```

See the full list of variables at the top of [`src/styles/deskui.css`](src/styles/deskui.css).

## API notes

- **Form controls.** Input and TextArea forward native DOM events. NumberInput, Combo, and other value-based controls use `value` or `defaultValue` and pass the new value to `onChange`. Checkbox and Switch use `checked` or `defaultChecked` and emit a boolean. Avatar uses `src` or `defaultSrc`.
- **DOM refs.** Input, NumberInput, MaskedInput, CurrencyInput, Checkbox, Switch, Combo, MultiCombo, DatePicker, TimePicker, and ColorPicker expose their input elements. TextArea exposes its textarea. FileUpload exposes its hidden file input, and Avatar exposes its wrapping label. Form exposes the form element. Calendar and group controls expose their containers, and Slider exposes its first thumb. Button, ToolButton, and ToolMenuButton expose their button elements.
- **Grid.** Columns use `{ id, header, width, type: 'text'|'number'|'date'|'check', editable, options, format, render, sortValue, align }`. Callbacks include `onCellEdit(id, column, value)`, `onSelectionChange(ids)`, `onRowDoubleClick(row)`, and `onContextMenu(e, row)`. Use the arrow keys, Page Up and Page Down, Home and End, Enter or F2 to edit, Space to toggle a checkbox, and Ctrl+A to select all.
- **Window.** Render windows inside `<Desktop>`. To close a window, stop rendering it from the `onClose` handler. You can move windows, resize them from their edges and corners, double-click the title bar to maximize them, or minimize them to the taskbar.
- **Modal focus.** Dialog and `<Window modal>` keep Tab navigation inside the active modal, close on Escape when `onClose` is supplied, and restore focus to the opening control when it remains available. Pass `initialFocusRef` to choose the first focused element.
- **Menu.** Items use `{ id, text, icon, hotkey, checked, disabled, items }`. Use `'-'` as a separator. Submenus can be nested. A shortcut registered with `useHotkeys` appears on items with the same `id`. An explicit `hotkey` label replaces it, and `hotkey: null` hides it.
- **Keyboard navigation.** Use the arrow keys, Home, End, or the first letter of an item's name to move through menus, tabs, and ribbon commands. Enter or Space activates the focused item. Escape closes an open menu and restores its trigger. A closable tab supports Delete while focused.
- **Icons.** Use `registerIcon('name', '24x24 SVG path')` to add an icon.
