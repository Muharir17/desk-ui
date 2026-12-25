export default {
  title: 'Desktop and windows',
  group: 'Layout & windows',
  order: 30,
  summary: 'A desktop workspace with draggable, resizable, minimizable, maximizable, and modal windows.',
  symbols: ['Desktop', 'Window', 'TitleBar'],
  types: ['DesktopProps', 'WindowProps', 'TitleBarProps'],
  examples: [
    { file: 'desktop', title: 'Desktop window', description: 'Open a window that can move, resize, maximize, minimize to the taskbar, and close.', height: 430 },
    { file: 'modal', title: 'Modal window', description: 'A modal window traps focus and closes from Escape or its footer action.', height: 300 },
  ],
  keyboard: [
    { keys: 'Escape', action: 'Closes a modal window when `onClose` is supplied.' },
    { keys: 'Tab, Shift+Tab', action: 'Cycle focus inside the active modal window.' },
  ],
  notes: [
    {
      title: 'Workspace model',
      body: 'Render Window inside Desktop when you want z-order management, workspace bounds, and a minimize taskbar. Desktop is positioned relative and needs a height when it should occupy only part of a page.',
    },
    {
      title: 'Closing is controlled by the parent',
      body: '`onClose` is a request, not automatic destruction. Remove the Window element in the handler. The same pattern is used for modal and non-modal windows.',
      code: `const [open, setOpen] = useState(false);
{open && <Window title="Editor" onClose={() => setOpen(false)} />}`,
    },
    {
      title: 'Geometry and persistence',
      body: 'Windows start at `x`, `y`, `width`, and `height` and can move or resize within `minWidth` and `minHeight`. A stable `stateKey` stores position and size in browser local storage and clamps the restored geometry so part of the title remains reachable in the workspace.',
    },
    {
      title: 'Modal windows',
      body: '`modal` adds a backdrop, keeps Tab navigation inside the window, blocks outside interaction, and restores focus when it closes. Modal windows cannot be minimized. Use `initialFocusRef` to choose the first focused control.',
    },
    {
      title: 'TitleBar',
      body: 'TitleBar is the composable header used by Window and Dialog. It renders only the controls whose callbacks are supplied and exposes drag and double-click hooks for custom window implementations.',
    },
  ],
};
