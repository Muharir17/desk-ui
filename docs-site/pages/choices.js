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
      description: 'Pass primitive values or { value, text } objects to options. Set inline={false} to stack choices vertically.',
    },
    {
      file: 'toggle-group',
      title: 'Segmented ToggleGroup',
      description: 'ToggleGroup selects one value by default or an array of values when multi is true, with support for icons, tooltips, compact sm size, and full-width stretching.',
    },
  ],
  keyboard: [
    {
      keys: 'Space',
      action: 'Toggles a focused Checkbox, Switch, CheckboxGroup item, or ToggleGroup segment.',
    },
    {
      keys: 'Enter',
      action: 'Activates a focused ToggleGroup segment button.',
    },
    {
      keys: 'ArrowLeft / ArrowRight / ArrowUp / ArrowDown',
      action: 'Moves focus and selection across radio buttons in a focused RadioGroup.',
    },
  ],
  notes: [
    {
      title: 'Option objects and icon-only segments',
      body: '`RadioGroup`, `CheckboxGroup`, and `ToggleGroup` accept primitive arrays such as `[\'Daily\', \'Weekly\']` or `ChoiceOption` objects (`{ value, text, icon, title, hotkey }`).\n\nWhen rendering icon-only buttons in `ToggleGroup` without `text`, always set `title` so each button receives an accessible `aria-label` and a themed DeskUI tooltip.',
    },
  ],
};
