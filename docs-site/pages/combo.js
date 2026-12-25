export default {
  title: 'Combo & MultiCombo',
  group: 'Forms',
  order: 50,
  summary: 'Single-select and multi-select dropdown boxes with type-to-filter search, option icons, and removable tag chips.',
  symbols: ['Combo', 'MultiCombo'],
  types: ['ComboOption'],
  examples: [
    {
      file: 'combo',
      title: 'Filterable and read-only Combo',
      description: 'Combo filters options as you type by default. Pass icon names on options or set editable={false} for a fixed select trigger.',
    },
    {
      file: 'multi-combo',
      title: 'MultiCombo with tag chips',
      description: 'MultiCombo manages an array of selected values with removable chips and quick Select all and Clear actions.',
    },
  ],
  keyboard: [
    {
      keys: 'ArrowDown',
      action: 'Opens the popup list when closed, or moves the highlight to the next matching option.',
    },
    {
      keys: 'ArrowUp',
      action: 'Moves the highlight to the previous matching option.',
    },
    {
      keys: 'Enter',
      action: 'Selects the highlighted option in Combo (closing the popup) or toggles it in MultiCombo.',
    },
    {
      keys: 'Backspace',
      action: 'In MultiCombo, removes the last selected chip when the filter query is empty.',
    },
    {
      keys: 'Escape',
      action: 'Closes the popup list and clears any uncommitted filter text.',
    },
  ],
  notes: [
    {
      title: 'Associating labels',
      body: '`Combo` forwards `id` to its `combobox` `<input>`, so spread `Field` render function props (`{(control) => <Combo {...control} ... />}`) or pair `Field` `htmlFor` with `Combo` `id`.\n\n`MultiCombo` does not take an `id` prop; its internal filter input uses `placeholder` (defaulting to the localized `Select…` text) as its `aria-label`. Pass a descriptive `placeholder` and render `MultiCombo` as a direct child of `Field` without `htmlFor`.',
    },
  ],
};
