export default {
  title: 'Input',
  group: 'Forms',
  order: 20,
  summary: 'Single-line text inputs with optional leading icons, multi-line text areas, and locale-aware numeric spin inputs.',
  symbols: ['Input', 'TextArea', 'NumberInput'],
  examples: [
    {
      file: 'text-inputs',
      title: 'Text inputs and text area',
      description: 'Input and TextArea forward native HTML attributes, refs, and DOM events. Pass icon to Input to display a leading icon.',
    },
    {
      file: 'number-input',
      title: 'Locale-aware NumberInput',
      description: 'NumberInput formats numbers for the active locale, clamps values to min and max, and steps with arrow keys or spin buttons.',
    },
  ],
  keyboard: [
    {
      keys: 'ArrowUp / ArrowDown',
      action: 'Increments or decrements a focused NumberInput by step from the typed draft (if valid) or committed value, clamped to min and max.',
    },
    {
      keys: 'Enter',
      action: 'Blurs a focused NumberInput to parse and commit typed text.',
    },
  ],
  notes: [
    {
      title: 'Event signatures',
      body: '`Input` and `TextArea` forward native React DOM events (`onChange(event)`), whereas `NumberInput` is value-based and calls `onChange(number)` in both controlled (`value`) and uncontrolled (`defaultValue`) modes.',
    },
    {
      title: 'Locale formatting, stepping, and FormData',
      body: '`NumberInput` formats and parses numbers using the active `DeskUIProvider` `locale` (`1,250.5` in `en`, `1.250,5` in `id`). Pressing `ArrowUp`/`ArrowDown` or clicking the spin buttons steps from the typed draft when it parses (or from the committed value otherwise) and clears the draft. Unparseable text reverts to the last committed value on blur, and committed numbers round to at most six decimal places.\n\nBecause `NumberInput` does not accept a `name` attribute, read its controlled state or pair it with `<input type="hidden" name="..." />` when submitting through `FormData`.',
    },
  ],
};
