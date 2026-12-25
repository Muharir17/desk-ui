export default {
  title: 'ColorPicker',
  group: 'Forms',
  order: 80,
  summary: 'Hex color input with a preset swatch grid and custom HSV picker, available as a compact dropdown or an inline panel.',
  symbols: ['ColorPicker'],
  examples: [
    {
      file: 'dropdown',
      title: 'Dropdown color picker',
      description: 'In default mode ColorPicker renders a live color swatch and editable hex input that opens the palette and HSV panel in a popup.',
    },
    {
      file: 'inline',
      title: 'Inline color panel',
      description: 'Set inline to embed the Palette and Custom HSV tabs directly inside an inspector or settings pane.',
    },
  ],
  keyboard: [
    {
      keys: 'ArrowLeft / ArrowRight',
      action: 'Adjusts the hue slider when focused inside the Custom tab.',
    },
    {
      keys: 'Escape',
      action: 'Closes the popup panel in dropdown mode.',
    },
  ],
  notes: [
    {
      title: 'Hex values and custom swatches',
      body: '`ColorPicker` reads and emits 6-digit `#rrggbb` hex strings (defaulting to `#1e88e5`) and attaches built-in localized accessible labels to its hex inputs, hue slider, and swatch buttons. When supplying a custom `swatches` array, use 6-digit `#rrggbb` strings so HSV conversion stays synchronized.',
    },
  ],
};
