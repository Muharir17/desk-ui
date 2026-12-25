export default {
  title: 'Choices & Toggles',
  group: 'Forms',
  order: 40,
  summary: 'Boolean checkboxes and switches, single-choice radio groups, multi-choice checkbox groups, and segmented toggle buttons.',
  symbols: ['Checkbox', 'Switch', 'RadioGroup', 'CheckboxGroup', 'ToggleGroup'],
  types: ['ChoiceOption'],
  examples: [
    {
      file: 'boolean-controls',
      title: 'Checkbox and Switch',
      description: 'Use Checkbox and Switch for boolean options with controlled checked or uncontrolled defaultChecked state.',
    },
    {
      file: 'option-groups',
      title: 'RadioGroup and CheckboxGroup',
      description: 'Pass primitive values or { value, text, disabled } objects to options. Set inline={false} to stack choices vertically.',
    },
    {
      file: 'toggle-group',
      title: 'Segmented ToggleGroup',
      description: 'ToggleGroup renders a roving-tabindex radio group by default or an aria-pressed button group when multi is true, supporting icons, tooltips, compact sm size, and full-width stretching.',
    },
  ],
  keyboard: [
    {
      keys: 'Tab',
      action: 'Enters a single-mode ToggleGroup or RadioGroup on the checked option (or first enabled option); focuses each enabled button in multi-mode ToggleGroup.',
    },
    {
      keys: 'ArrowLeft / ArrowRight / ArrowUp / ArrowDown',
      action: 'Moves focus and selects the previous or next enabled option in a RadioGroup or single-mode ToggleGroup, wrapping around and skipping disabled options.',
    },
    {
      keys: 'Home / End',
      action: 'Moves focus and selects the first or last enabled option in a single-mode ToggleGroup.',
    },
    {
      keys: 'Space',
      action: 'Toggles a focused Checkbox, Switch, or CheckboxGroup item.',
    },
    {
      keys: 'Space / Enter',
      action: 'Toggles a focused multi-mode ToggleGroup button, or checks an unselected single-mode ToggleGroup radio.',
    },
  ],
  notes: [
    {
      title: 'Roles, disabled options, and icon-only segments',
      body: '`RadioGroup`, `CheckboxGroup`, and `ToggleGroup` accept primitive arrays such as `[\'Daily\', \'Weekly\']` or `ChoiceOption` objects (`{ value, text, icon, title, hotkey, disabled }`). Setting `disabled: true` disables the underlying input or button and skips it during keyboard navigation.\n\nIn single-select mode (`multi={false}`), `ToggleGroup` exposes `role="radiogroup"` with `role="radio"`, `aria-checked`, and a single roving `tabIndex`. In `multi` mode, it exposes `role="group"` with `aria-pressed` on each toggle button. When rendering icon-only buttons in `ToggleGroup` without `text`, always set `title` so each item receives an accessible `aria-label` and DeskUI tooltip.',
    },
  ],
};
