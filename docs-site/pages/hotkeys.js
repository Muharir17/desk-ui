export default {
  title: 'Keyboard shortcuts',
  group: 'Utilities',
  order: 10,
  summary: 'Register application shortcuts while a component is mounted and show matching labels on menu commands.',
  symbols: ['useHotkeys'],
  types: ['HotkeyBinding'],
  examples: [
    { file: 'basic', title: 'Shortcut with a menu label', description: 'A registered F2 shortcut updates application state and appears beside the matching menu item.', height: 120 },
  ],
  notes: [
    {
      title: 'Key syntax',
      body: 'Write combinations such as `Mod+S`, `Ctrl+Shift+Z`, `Alt+N`, `F2`, `Delete`, or `Ctrl+Plus`. `Mod` means Command on macOS and Ctrl on other platforms. Modifier aliases include `Ctrl`/`Control`, `Alt`/`Option`, `Shift`, and `Meta`/`Cmd`/`Command`. Invalid combinations throw an error.',
      code: `useHotkeys([
  { id: 'save', keys: 'Mod+S', handler: save },
  { id: 'redo', keys: ['Mod+Y', 'Mod+Shift+Z'], handler: redo },
]);`,
    },
    {
      title: 'Inputs and native controls',
      body: 'Typing, text editing, composition, arrow adjustment in native controls, and unmodified activation keys stay with the focused control. Command-style combinations such as Ctrl+S and function keys still run from text fields. Alt-modified printable keys also run on platforms where they are not needed for typing, while macOS leaves Option-modified printable keys to the field. `allowInInput` overrides the text-field and select rule only. Activation, arrow, and menu keys used by a focused control stay with it.',
    },
    {
      title: 'Priority and modals',
      body: 'When several components register the same key, the later and more deeply nested registration wins; disabling it falls back to the previous one. While a Dialog or modal Window is open, only shortcuts registered inside the active modal run. Browser commands such as F5 or Ctrl+S are still suppressed when a modal blocks their page-level handlers.',
    },
    {
      title: 'Labels and repeated keys',
      body: 'Pass `id` to connect a binding with menu, toolbar-menu, ribbon, or context-menu items. The first entry of a `keys` array is displayed. Handlers do not repeat for a held key unless `repeat` is true, and `enabled: false` leaves the key available to the browser or another registration.',
    },
  ],
};
