export default {
  title: 'Menus',
  group: 'Navigation',
  order: 10,
  summary: 'Application menu bars and popup menu lists with nested items, checks, separators, and shortcut labels.',
  symbols: ['MenuBar', 'MenuList'],
  types: ['MenuCommand', 'MenuSeparator', 'MenuListProps', 'MenuBarProps'],
  examples: [
    { file: 'basic', title: 'Application menu bar', description: 'A compact menu bar with nested commands, a checked item, disabled items, and trailing content.', height: 64 },
    { file: 'standalone', title: 'Menu list from a button', description: 'Use MenuList directly when a custom trigger needs a positioned menu.', height: 96 },
  ],
  keyboard: [
    { keys: 'ArrowLeft, ArrowRight', action: 'Move between top-level menu bar entries. While a menu is open, they switch top-level menus.' },
    { keys: 'ArrowDown, ArrowUp', action: 'Open a top-level menu at its first or last item. In an open menu, move to the next or previous item.' },
    { keys: 'ArrowRight', action: 'Open the focused submenu at its first item.' },
    { keys: 'ArrowLeft', action: 'Close a submenu and return focus to its parent item.' },
    { keys: 'Enter, Space', action: 'Activate the focused command or open its submenu.' },
    { keys: 'Home, End', action: 'Move focus to the first or last item.' },
    { keys: 'A-Z, 0-9', action: 'Move focus to the next item whose label starts with that character.' },
    { keys: 'Escape', action: 'Close the current submenu, or close a root menu and restore focus to its trigger.' },
    { keys: 'Tab, Shift+Tab', action: 'Close the menu and continue tab navigation after or before the trigger.' },
  ],
  notes: [
    {
      title: 'Item shape',
      body: "Menu entries are objects with `id`, `text`, `icon`, `checked`, `disabled`, `items`, `hotkey`, and `onClick` fields. Use the string '-' or `{ type: 'separator' }` for a separator. Entries in `items` open submenus; leaf entries call the item handler and then the menu-level `onSelect` callback.",
    },
    {
      title: 'Shortcut labels',
      body: 'A menu item with the same `id` as a `useHotkeys` binding displays that shortcut automatically. An explicit `hotkey` value replaces the registered label, and `hotkey: null` hides it. Submenu parents do not display shortcut labels.',
    },
    {
      title: 'Opening and closing',
      body: 'MenuBar positions its popups below the top-level entries and flips them inside the viewport when needed. Pointer down outside the menu closes it. MenuList uses the same behavior when `onClose` is supplied.',
    },
  ],
};
