export default {
  title: 'ColorPicker',
  group: 'Forms',
  order: 80,
  summary: 'Color input with a preset swatch grid and custom HSV picker, available as a compact dropdown or an inline panel.',
  symbols: ['ColorPicker'],
  examples: [
    {
      file: 'dropdown',
      title: 'Dropdown color picker',
      description: 'In default mode ColorPicker renders a live color swatch, an editable hex input, and a chevron button that opens the palette and HSV panel in a popup.',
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
      title: 'Color formats and HSV synchronization',
      body: '`ColorPicker` parses both `#rrggbb` and `#rgb` hex values (emitting `#rrggbb` from the Custom HSV picker and defaulting to `#1e88e5`), and custom `swatches` may also include named CSS colors without breaking selection. External `value` updates resynchronize the HSV picker automatically, while dragging saturation or brightness to `0` preserves the current hue.',
    },
  ],
};
