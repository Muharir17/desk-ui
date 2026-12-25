export default {
  title: 'List',
  group: 'Data',
  order: 40,
  summary: 'Selectable list with item templates, keyboard navigation, drag-to-reorder, and optional row virtualization.',
  symbols: ['List'],
  types: ['ListProps', 'IdentifiedItem'],
  examples: [
    {
      file: 'basic',
      title: 'Selectable list',
      description:
        '`template` renders each item; `multiselect` adds Ctrl/Cmd-click multi-selection. Items fall back to `text` and then `value` without a template.',
      height: 320,
    },
    {
      file: 'reorder',
      title: 'Drag to reorder',
      description: 'Set `onReorder` to let users rearrange items by dragging; the callback receives the reordered items.',
      height: 320,
    },
  ],
  keyboard: [
    { keys: 'ArrowUp / ArrowDown', action: 'Move the selection' },
    { keys: 'Enter', action: 'Call `onItemDoubleClick` for the selected item' },
  ],
  notes: [
    {
      title: 'Virtualization',
      body: 'Set `itemHeight` for fixed-height rows; when the item count exceeds `virtualThreshold` (150 by default) only the visible items are rendered. The list also needs a bounded height, from its parent or its own `style`, so that it scrolls instead of growing to its content.',
    },
    {
      title: 'Loading state',
      body: 'With `loading` the list renders a `SkeletonList` placeholder instead of items.',
    },
  ],
};
