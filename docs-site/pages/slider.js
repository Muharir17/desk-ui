export default {
  title: 'Slider',
  group: 'Forms',
  order: 70,
  summary: 'Single-thumb and dual-thumb range sliders with step snapping, hover/focus tooltips, tick labels, and custom formatters.',
  symbols: ['Slider'],
  examples: [
    {
      file: 'basic',
      title: 'Single value and custom format',
      description: 'Supply label for the slider accessible name, step to snap movement, and format to customize the value tooltip.',
    },
    {
      file: 'range-and-ticks',
      title: 'Range selection and tick marks',
      description: 'Enable range for a [start, end] tuple with non-crossing thumbs, and pass ticks={true} or an array of custom tick positions.',
    },
  ],
  keyboard: [
    {
      keys: 'ArrowRight / ArrowUp',
      action: 'Increases the focused thumb value by step.',
    },
    {
      keys: 'ArrowLeft / ArrowDown',
      action: 'Decreases the focused thumb value by step.',
    },
    {
      keys: 'PageUp / PageDown',
      action: 'Moves the focused thumb by 10 steps.',
    },
    {
      keys: 'Home / End',
      action: 'Jumps the focused thumb to min or max (clamped to the other thumb in range mode).',
    },
  ],
  notes: [
    {
      title: 'Accessible labeling',
      body: '`Slider` applies its `label` prop directly as `aria-label` on each `role="slider"` thumb and does not accept an `id` prop. Always provide `label`, and when placing `Slider` inside a `Field`, render it as a direct child without `htmlFor` rather than using the `Field` render function.',
    },
  ],
};
