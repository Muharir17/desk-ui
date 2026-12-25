export default {
  title: 'Popup',
  group: 'Layout & windows',
  order: 50,
  summary: 'A low-level fixed-position layer for custom dropdowns, pickers, and floating panels.',
  symbols: ['Popup'],
  types: ['PopupProps'],
  examples: [
    { file: 'basic', title: 'Positioned popup', description: 'Open a small floating panel under a button and close it from outside, Escape, or its own action.', height: 110 },
  ],
  keyboard: [
    { keys: 'Escape', action: 'Calls `onClose` when a close handler is supplied.' },
  ],
  notes: [
    {
      title: 'Positioning',
      body: '`x` and `y` are viewport coordinates for the desired top-left corner. After measuring the popup, DeskUI moves it inside the viewport. Use `flipX` or `flipY` to align the popup to the opposite edge of its anchor when it overflows.',
    },
    {
      title: 'Portals and dismissal',
      body: 'By default the popup is portaled into the nearest DeskUIProvider layer. Pointer down outside calls `onClose`; pass `ignoreRef` for a trigger whose own click should not close it. Set `portal` to `false` for nested popups such as submenus.',
    },
    {
      title: 'Use the higher-level component first',
      body: 'Popup intentionally has no role, focus management, or menu keyboard behavior. Use MenuList for menus, Dialog for modal content, and Tooltip for informational content; reserve Popup for custom floating UI that provides its own semantics.',
    },
  ],
};
