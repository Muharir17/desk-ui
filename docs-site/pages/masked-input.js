export default {
  title: 'Masked & Currency Input',
  group: 'Forms',
  order: 30,
  summary: 'Formatted identifier inputs for NIK, NPWP, phone numbers, and custom masks, plus locale-aware currency inputs that submit raw FormData values.',
  symbols: ['MaskedInput', 'CurrencyInput'],
  types: ['MaskedInputChangeMeta'],
  examples: [
    {
      file: 'presets-and-formdata',
      title: 'Presets, custom masks, and raw FormData',
      description: 'MaskedInput and CurrencyInput display formatted separators in the visible input while submitting clean raw values through a hidden named input.',
    },
    {
      file: 'currency-options',
      title: 'Currency decimals, bounds, and negative values',
      description: 'Configure currency prefix, fractional decimals, min and max clamping on blur or Enter, and negative amounts.',
    },
  ],
  keyboard: [
    {
      keys: 'Backspace / Delete',
      action: 'When the caret sits adjacent to a mask separator or thousands separator, skips across the separator to delete the neighboring character.',
    },
    {
      keys: 'Enter',
      action: 'In CurrencyInput, applies min and max clamping before an enclosing form reads FormData.',
    },
  ],
  notes: [
    {
      title: 'Built-in presets and custom patterns',
      body: '`mask="nik"` formats 16 digits as `9999 9999 9999 9999`. `mask="npwp"` formats up to 15 digits as `99.999.999.9-999.999` and switches to `9999 9999 9999 9999` at 16 digits; both 15-digit and 16-digit values report `complete: true`. `mask="phone"` formats up to 13 digits as `9999-9999-99999`, normalizes typed or pasted `628…`, `+628…`, and `8…` prefixes to start with `0`, and reports `complete: true` for 10 to 13 digits starting with `0`.\n\nCustom mask strings use `9` for an ASCII digit, `A` for an ASCII letter, `*` for either, and any other character as a literal separator or prefix.',
    },
    {
      title: 'Format checking vs official validity',
      body: 'Masks check character format and length only. They do not verify checksums, region codes, or whether a NIK, NPWP, or phone number exists or is officially registered. Always perform authoritative verification on the server when your application requires it.',
    },
    {
      title: 'Currency rounding, clamping, and limits',
      body: '`CurrencyInput` formats grouping and decimal separators using the active `DeskUIProvider` `locale` (`1,234,567.89` in `en`, `1.234.567,89` in `id`). Fractional digits stay visible while editing, emitted numbers round half away from zero to `decimals` (`0` to `10`), and extra digits trim on blur. `min` and `max` never clamp mid-typing; they apply on blur and before `Enter` submits a form, rounding inward when a bound falls between representable values.\n\nAn empty field emits `null`, and a named field writes a plain non-exponent decimal string to `FormData`. Because the value is a JavaScript `number`, very large amounts remain subject to IEEE-754 precision limits, and browser native undo (`Ctrl+Z` / `Cmd+Z`) does not step through individual formatted edits.',
    },
  ],
};
