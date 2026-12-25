export default {
  title: 'Migrating from 0.2 and 0.3',
  group: 'Guides',
  order: 50,
  summary: 'Breaking visual changes, required code updates, and new features in the current unreleased version.',
  symbols: [],
  examples: [],
  notes: [
    {
      title: 'Scope',
      body: 'This guide compares the 0.3.0 baseline at commit `b67c6f3` with the current unreleased tree. Version 0.2 applications should first account for the compiled-package and locale work already released in 0.3.0, then apply the changes below. Areas not listed here have no breaking change visible in that diff.',
    },
    {
      title: 'Control colors look different',
      body: 'The base control reset no longer defeats component text color and font size. Primary and danger buttons, calendar selected days, pagination current pages, TimePicker selections, Ribbon accent tabs, Sidebar badges, and other accent controls now consistently use their intended foreground color. The mac theme accent is a deeper blue, and flat-dark uses dark text on its accent so accent surfaces meet at least 4.5:1 contrast. Progress percentages no longer use blend-mode white text.\n\nNo code change is required. Review custom CSS that depended on the old incorrect inheritance or hard-coded accent foregrounds.',
    },
    {
      title: 'Tooltips replace native title behavior',
      body: 'Inside DeskUIProvider, DeskUI controls no longer show native browser `title` tooltips. Their `title` text is emitted as `data-dui-tip` and displayed by the shared DeskUI tooltip layer after hover delay or keyboard-visible focus. `Button`, `ToolButton`, and `ToolMenuButton` no longer render a native `title` attribute, so their tooltips appear only under a `DeskUIProvider`. Controls keep accessible names, but applications that relied on native browser tooltip timing or styling will see the themed layer instead.\n\nUpdate tests that query these buttons by `title`; no other code change is required for supported `title` props. Use `tooltip` on buttons where available, `<Tooltip>` for rich content, or the documented data attributes for custom controls.',
      code: `// Before: relying on the browser tooltip
<ToolButton icon="save" title="Save" />

// After: same prop, displayed by DeskUI
<ToolButton icon="save" title="Save" />

// Or use a rich tooltip
<Tooltip text={<b>Saves immediately</b>} placement="left">
  <Button icon="save">Save</Button>
</Tooltip>`,
    },
    {
      title: 'Modal keyboard focus is now trapped',
      body: 'Dialog and `<Window modal>` keep Tab navigation inside the active modal, close on Escape when `onClose` is supplied, restore focus to the opener, and support nested modals and portaled popups. This is an accessibility fix, but custom contents that depended on tabbing out of a modal must move inside it.\n\nSet `initialFocusRef` when the first tabbable element is not the correct starting point.',
      code: `const nameRef = useRef(null);
<Dialog title="Rename" initialFocusRef={nameRef} onClose={close}>
  <input ref={nameRef} aria-label="Name" />
</Dialog>`,
    },
    {
      title: 'Forms validate before submit',
      body: 'Named form data can now be validated with per-field `validate` rules. Invalid submission is blocked and inline feedback is connected to its input. Existing forms without rules continue to submit, but forms using the new callback must use the function child or control props so `aria-invalid` and `aria-describedby` reach the input.\n\n`Form` also now forwards native attributes such as `id`, `name`, `autoComplete`, and `onReset`. This restores expected browser behavior and may make external buttons with `form="your-id"` start working.',
      code: `<Field label="Guest" validate={(values) =>
  values.get('guest') ? null : 'Enter the guest name.'
}>
  {(control) => <Input {...control} name="guest" />}
</Field>`,
    },
    {
      title: 'Menus, tabs, and ribbon are keyboard navigable',
      body: 'MenuBar, popup menus, Tabs, and Ribbon now support arrow keys, Home and End, first-letter navigation, and menu-submenu movement. They may intercept keys that were previously unhandled while focus was in those controls.\n\nEach menu bar, tab list, and ribbon command group is now a single Tab stop. In 0.3.0 every item was one, so update keyboard tests and instructions that press Tab to reach a later item: use the arrow keys instead.\n\nTabs are also wrapped in new `.dui-tab-list` and `.dui-ribbon-tab-list` elements. Custom CSS that uses a child selector (`>`) from the tab bar to a tab must include the new element.',
    },
    {
      title: 'Single-select ToggleGroup is a radio group',
      body: 'Buttons in a single-select `ToggleGroup` now use `role="radio"` with `aria-checked` instead of `aria-pressed`. Tab stops once on the group, and the arrow keys, Home, and End move the selection. Multi-select groups are unchanged.\n\nUpdate tests or CSS that look for `aria-pressed` or `role="button"` in single-select groups.',
      code: `// Before
screen.getByRole('button', { name: 'Week', pressed: true });

// After
screen.getByRole('radio', { name: 'Week', checked: true });`,
    },
    {
      title: 'Disabled options are honored',
      body: 'Options with `disabled: true` in `RadioGroup`, `CheckboxGroup`, `ToggleGroup`, `Combo`, and `MultiCombo` can no longer be selected. Earlier versions accepted the flag in the types but ignored it. A disabled option that is already selected in `MultiCombo` stays selected.',
    },
    {
      title: 'Register application shortcuts explicitly',
      body: 'The new `useHotkeys` hook registers shortcuts only while its component is mounted. Menu items with the same `id` display the shortcut automatically. `Mod` is Command on macOS and Ctrl elsewhere.',
      code: `useHotkeys([
  { id: 'save', keys: 'Mod+S', handler: save },
]);

<MenuBar items={[{
  text: 'File',
  items: [{ id: 'save', text: 'Save' }],
}]} />`,
    },
    {
      title: 'Persist layouts with stateKey',
      body: 'Splitter pane sizes and collapsed states, Window geometry, and Grid column preferences can now persist in browser local storage. This is opt-in and does not change components without a key. Give panes stable React keys.',
      code: `<Splitter stateKey="inventory-layout">
  <Pane key="navigation" size={220} collapsible>…</Pane>
  <Pane key="content">…</Pane>
</Splitter>

<Window stateKey="inventory-editor" title="Editor" />`,
    },
    {
      title: 'Grid server loading, refs, editing, order, and export',
      body: 'Grid can load pages or infinite rows through `onRequest`, expose `scrollToRow`, `getSelected`, `setFilter`, `exportCSV`, and `getExportData` through its ref, validate edited cells, freeze right-hand columns with `rightSplit`, reorder columns, and persist column preferences with `stateKey`. `columnOrder` controls the order from your own state. XLSX export is dependency-free through `deskui/grid-xlsx`; PDF export through `deskui/grid-pdf` requires the optional `jspdf` peer dependency. `downloadBlob` is exported from `deskui/utils`.\n\nThese APIs are additive. Existing local-data grids do not require changes.',
      code: `import { gridToXLSX } from 'deskui/grid-xlsx';
import { downloadBlob } from 'deskui/utils';

const grid = useRef(null);

async function exportInventory() {
  const blob = await gridToXLSX(grid.current.getExportData());
  downloadBlob(blob, 'inventory.xlsx');
}

<Grid ref={grid} columns={columns} data={rows} />`,
    },
    {
      title: 'Tree lazy loading and drag movement',
      body: 'Tree nodes can request children on expansion through `loadChildren`, reset that loading with `loadKey`, and move nodes before, after, or inside another node through `onMove`. These APIs are additive; static trees do not require changes.',
    },
    {
      title: 'New high-contrast and automatic themes',
      body: '`high-contrast` is a new built-in theme, and `theme="auto"` follows the device color scheme by resolving to `flat` or `flat-dark`. Tailwind users also gain the `theme-high-contrast:` variant. Existing explicit themes remain available.',
      code: `<DeskUIProvider theme="auto">…</DeskUIProvider>`,
    },
    {
      title: 'New inputs',
      body: '`MaskedInput` includes NIK, NPWP, Indonesian phone, and custom pattern masks. `CurrencyInput` formats locale-aware currency while exposing raw numeric values through form data. Both are additive and available from `deskui/MaskedInput` or the package root.',
    },
    {
      title: 'Imports and package entries',
      body: 'Existing 0.3 package-root, component-group, and individual-component imports remain in place. New subpaths include `deskui/Hotkeys`, `deskui/MaskedInput`, `deskui/CurrencyInput`, `deskui/grid-xlsx`, `deskui/grid-pdf`, and `downloadBlob` in `deskui/utils`. There is no import migration for components that already used public 0.3 subpaths.',
      code: `import { useHotkeys } from 'deskui/Hotkeys';
import { MaskedInput, CurrencyInput } from 'deskui/MaskedInput';
import { gridToXLSX } from 'deskui/grid-xlsx';
import { downloadBlob } from 'deskui/utils';`,
    },
    {
      title: 'What does not break',
      body: 'The diff shows no breaking signature change for existing public components. Existing DeskUIProvider locale usage, local Grid data, static Tree data, form controls without validation callbacks, explicit themes, window and splitter usage without `stateKey`, and imports from the package root or documented subpaths continue to compile. The visible differences are the corrected accent foregrounds, tooltip presentation, keyboard behavior and Tab stops, tab markup, and fixed native form attributes described above.',
    },
  ],
};
