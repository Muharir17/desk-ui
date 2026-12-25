# Changelog

## Unreleased

- Add a documentation site built with DeskUI: live examples, props tables, keyboard shortcuts, search, and a migration guide. Prop descriptions now also appear in editors.
- Use `role="radio"` and `aria-checked` (instead of `aria-pressed`) with a single roving `tabIndex`, wrapping arrow-key selection, and `Home`/`End` navigation in single-select `ToggleGroup`; multi-select mode keeps `role="group"` and `aria-pressed`.
- Honor option `disabled` across `RadioGroup`, `CheckboxGroup`, `ToggleGroup`, `Combo`, and `MultiCombo` (skipping disabled items during keyboard navigation and `Select all`, and keeping already-selected disabled `MultiCombo` chips locked), and render option icons inside a named `aria-multiselectable` `listbox` in `MultiCombo`.
- Fix `ColorPicker` to parse `#rgb` and `#rrggbb`, allow non-hex CSS color swatches without crashing, follow external `value` changes, and preserve hue when saturation or brightness reaches zero.
- Fix `NumberInput` arrow keys and spin buttons to step from a valid typed draft (or the committed value otherwise) and clear the draft, `Slider` `Home`/`End` keys to prevent page scrolling and `min === max` to keep finite styles, `TimePicker` to fall back to `5` for invalid `minuteStep` values and never emit minutes `>= 60`, and `Calendar` to follow external `value` changes without resetting manual month navigation.
- Replace native control tooltips with a lazily loaded, delegated DeskUI tooltip layer; support clipped-text-only tooltips, keyboard focus, shortcut labels, viewport flipping, theme-aware styling, and rich `<Tooltip>` content with `left` and `disabled` options.
- Add MaskedInput presets for NIK, NPWP, and Indonesian phone numbers, a custom pattern mask, and locale-aware CurrencyInput with raw FormData values.
- Keep keyboard focus inside Dialog and modal Window, support nested modals and portaled popups, and restore focus to the trigger on close.
- Add arrow keys, Home and End, and first-letter navigation to MenuBar, menus, Tabs, and Ribbon. Load context and toolbar menus on demand to keep initial bundles within budget.
- Validate named form data with per-field rules, connect inline feedback to inputs, and submit only after validation passes.
- Add a high-contrast theme and an automatic mode that follows the device color scheme.
- Load Grid data on demand with server-side sorting, filtering, grouping, pagination, and infinite scrolling.
- Add Grid ref methods to scroll to a row, read the selection, apply filters, and export CSV.
- Export the Grid view to XLSX through a new `getExportData()` ref method and the dependency-free `deskui/grid-xlsx` entry point, loaded on demand via dynamic import; `downloadBlob` in `deskui/utils` saves the result.
- Export the Grid view to PDF with `deskui/grid-pdf`: repeated headers, wrapped text, column splitting, page numbers, A4/Letter/Legal/F4 or custom paper, and custom fonts. Requires the optional peer dependency `jspdf`.
- Validate edited Grid cells with per-column rules and show errors beside the editor.
- Load Tree branches on expansion and support dragging nodes before, after, or inside another node.
- Save Splitter panes, Window geometry, and Grid column preferences in browser storage with `stateKey`.
- Reorder Grid columns by dragging a header, choosing **Move left**/**Move right** in the header menu, or pressing Alt+Shift+ArrowLeft/Right with the grid body focused, freeze columns on the right with `rightSplit`, and persist the column order through `stateKey` and `columnOrder`.
- Fix primary and danger buttons, and other controls, losing their own text color and font size to the base control reset.
- Raise text contrast on accent backgrounds to at least 4.5:1 in every theme: `flat-dark` now uses dark text on its accent, and `mac` uses a slightly deeper blue. Calendar, Pagination, TimePicker, Ribbon, and Sidebar badges now follow `--dui-on-accent`.
- Darken secondary text in `flat` and `mac` so it reaches 4.5:1 on application backgrounds too.
- Add the `--dui-danger-text` token (lighter red in `flat-dark`), and raise the contrast of Avatar initials, Calendar days outside the month, and the Grid group chip.
- Fix white-on-gray button text inside `classic` panel headers.
- Fix `Sidebar` items shrinking instead of scrolling when the list is taller than the sidebar.
- Fix the `Progress` percentage being hard to read where it overlaps the bar.
- Give `DataView` a localized accessible name and accept `aria-label` and `aria-labelledby`.
- Label the `dialog.prompt` input with the prompt text, and activate Sidebar items with Space; Sidebar also exposes the current item and expanded branches to assistive technology.
- Fix `Form` dropping native form attributes such as `id`, `name`, `autoComplete`, and `onReset`, so a button outside the form can submit it with `form="<id>"`.
- Keep `Grid` and `List` inside a parent with a fixed height even when it is not a flex column, so large data stays virtualized.
- Forward `aria-invalid` and `aria-describedby` from `Field` to `Combo`, `DatePicker`, and `TimePicker`.
- Register keyboard shortcuts with `useHotkeys` and display them on menu items with the same `id`.

## 0.3.0

- Compiled ESM and TypeScript declarations for the package root, component groups, and individual components.
- Indonesian and English locales through `DeskUIProvider`, including accessible labels and localized number and date formats.
- DOM refs for form controls and buttons, with documented defaults and event payloads.
- Fixed unspaced numeric range filters in Grid and scrolling in virtual lists.
- Theme token reference and custom theme examples for plain CSS and Tailwind CSS v4.
- Enforced bundle budgets and tested the npm tarball in Vite with React 18 and the Next.js App Router with React 19.
- Included the minified global bundle and the MIT license in the npm package.

## 0.2.0

- React components with four themes, desktop layouts, Grid, Tree, charts, and form controls.
- Inventory demo and component gallery.
