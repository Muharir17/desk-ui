export default {
  title: 'Tabs',
  group: 'Navigation',
  order: 40,
  summary: 'Lazy tabbed document or settings panels with keyboard navigation and optional close controls.',
  symbols: ['Tabs'],
  types: ['TabItem', 'TabsProps'],
  examples: [
    { file: 'basic', title: 'Closable document tabs', description: 'Tabs mount content lazily, preserve visited panel state, and can be closed.', height: 240 },
  ],
  keyboard: [
    { keys: 'ArrowLeft, ArrowRight', action: 'Move focus between tabs without changing the active panel.' },
    { keys: 'Enter, Space', action: 'Activate the focused tab.' },
    { keys: 'Home, End', action: 'Move focus to the first or last tab.' },
    { keys: 'A-Z, 0-9', action: 'Move focus to the next tab whose label starts with that character.' },
    { keys: 'Delete', action: 'Close the focused tab when it is closable and `onClose` is supplied.' },
  ],
  notes: [
    {
      title: 'Lazy and preserved content',
      body: 'A tab panel is mounted the first time its tab becomes active. With the default `keepAlive`, visited panels stay mounted while hidden, preserving local component state. Set `keepAlive={false}` to unmount inactive panels.',
    },
    {
      title: 'Closing tabs',
      body: 'A `closable` tab shows a close control. Middle-clicking the tab also closes it. `Tabs` calls `onClose(id)` but does not remove the item itself; update the `items` array in application state.',
    },
    {
      title: 'Controlled selection',
      body: 'Use `active` with `onChange` for controlled selection. Otherwise `defaultActive` chooses the initial tab and defaults to the first item.',
    },
  ],
};
