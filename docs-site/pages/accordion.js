export default {
  title: 'Accordion',
  group: 'Layout & windows',
  order: 20,
  summary: 'Stacked expandable cells for navigation, inspectors, and grouped settings.',
  symbols: ['Accordion'],
  types: ['AccordionItem', 'AccordionProps'],
  examples: [
    { file: 'basic', title: 'Single and multiple expansion', description: 'The default accordion keeps one cell open; `multi` allows several open cells.', height: 320 },
  ],
  keyboard: [
    { keys: 'Enter, Space', action: 'Expand or collapse the focused section header.' },
  ],
  notes: [
    {
      title: 'Expansion model',
      body: 'Expansion is uncontrolled. Items with `open` are expanded initially; without `multi`, only the first initially open item starts expanded. Clicking a header in single mode closes the previously open cell.',
    },
    {
      title: 'Content mounting',
      body: 'Cell content is rendered only while its cell is open. State inside a closed cell is not preserved.',
    },
  ],
};
