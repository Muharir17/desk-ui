export default {
  title: 'Combo & MultiCombo',
  group: 'Forms',
  order: 50,
  summary: 'Single-select and multi-select dropdown boxes with type-to-filter search, option icons, disabled items, and removable tag chips.',
  symbols: ['Combo', 'MultiCombo'],
  types: ['ComboOption'],
  examples: [
    {
      file: 'combo',
      title: 'Filterable and read-only Combo',
      description: 'Combo filters options as you type by default. Pass icon names or disabled flags on options, or set editable={false} for a fixed select trigger.',
    },
    {
      file: 'multi-combo',
      title: 'MultiCombo with tag chips',
      description: 'MultiCombo manages an array of selected values with option icons, removable chips, and Select all and Clear actions.',
    },
  ],
  keyboard: [
    {
      keys: 'ArrowDown',
      action: 'Opens the popup list when closed, or moves the highlight to the next enabled matching option.',
    },
    {
      keys: 'ArrowUp',
      action: 'Moves the highlight to the previous enabled matching option.',
    },
    {
      keys: 'Enter',
      action: 'Selects the highlighted enabled option in Combo (closing the popup) or toggles it in MultiCombo.',
    },
    {
      keys: 'Backspace',
      action: 'In MultiCombo, removes the last enabled selected chip when the filter query is empty.',
    },
    {
      keys: 'Escape',
      action: 'Closes the popup list and clears any uncommitted filter text.',
    },
  ],
  notes: [
    {
      title: 'Disabled options and locked selections',
      body: 'Both `Combo` and `MultiCombo` render `ComboOption` `icon` names and mark `disabled: true` items with `aria-disabled="true"`, skipping them during keyboard navigation and in `MultiCombo` `Select all`. An already-selected disabled option in `MultiCombo` stays selected across `Select all`, `Clear`, `Backspace`, and chip removal.',
    },
    {
      title: 'Associating labels',
      body: '`Combo` forwards `id`, `aria-invalid`, and `aria-describedby` to its `combobox` `<input>`, so spread `Field` render function props (`{(control) => <Combo {...control} ... />}`) or pair `Field` `htmlFor` with `Combo` `id`.\n\n`MultiCombo` uses `placeholder` (defaulting to the localized `Select…` text) as the `aria-label` for its filter input, while its popup `listbox` exposes a localized accessible name and `aria-multiselectable="true"`. Pass a descriptive `placeholder` and render `MultiCombo` as a direct child of `Field` without `htmlFor`.',
    },
  ],
};
