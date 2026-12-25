export default {
  title: 'Ribbon',
  group: 'Navigation',
  order: 20,
  summary: 'Office-style tabbed command bands with large and small commands, menus, custom content, and collapse support.',
  symbols: ['Ribbon'],
  types: ['RibbonItem', 'RibbonGroup', 'RibbonTab', 'RibbonProps'],
  examples: [
    { file: 'basic', title: 'Editor ribbon', description: 'A ribbon with large commands, stacked small commands, a command with a menu, custom content, and a File-style accent tab.', height: 180 },
  ],
  keyboard: [
    { keys: 'ArrowLeft, ArrowRight', action: 'Move focus between ribbon tabs or between enabled commands in the command band.' },
    { keys: 'Enter, Space', action: 'Activate the focused tab or command.' },
    { keys: 'ArrowDown, ArrowUp', action: 'On a command with `items`, open its menu at the first or last item.' },
    { keys: 'Home, End', action: 'Move focus to the first or last tab or command.' },
    { keys: 'A-Z, 0-9', action: 'Move focus to the next tab or command whose label starts with that character.' },
  ],
  notes: [
    {
      title: 'Command layout',
      body: 'Large commands are the default and stand alone. Items with `size: \'small\'` stack vertically in groups of up to three. Use the string `\'-\'` for a separator and `{ type: \'custom\', render }` for application content.',
    },
    {
      title: 'Command events',
      body: 'Leaf commands call their own `onClick` and then the ribbon-level `onClick(id, item)`. Commands with `items` open a menu, and choosing a menu entry reports that entry to the ribbon-level callback.',
    },
    {
      title: 'Tabs and collapsing',
      body: 'The first tab is active by default; use `active` and `onTabChange` for control. With the default `collapsible`, the pin button or double-clicking a tab hides the command band. A tab-level `onClick` intercepts activation, which is useful for a File backstage action.',
    },
    {
      title: 'Tooltips and shortcuts',
      body: 'A string `tooltip`, or otherwise a plain string `text`, is shown by the DeskUI tooltip layer. A command with the same `id` as a `useHotkeys` binding displays its shortcut unless `hotkey` overrides it or is `null`.',
    },
  ],
};
