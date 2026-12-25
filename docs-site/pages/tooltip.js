export default {
  title: 'Tooltips',
  group: 'Feedback',
  order: 30,
  summary: 'Theme-aware hover and keyboard tooltips, including rich content and clipped-text-only hints.',
  symbols: ['Tooltip'],
  types: ['TooltipProps'],
  examples: [
    { file: 'rich', title: 'Rich tooltip component', description: 'A React tooltip with explicit placement and a small action inside its content.', height: 130 },
    { file: 'attributes', title: 'Attribute and overflow tooltips', description: 'DeskUI attributes provide simple tooltips and clipped-text-only labels.', height: 160 },
  ],
  keyboard: [
    { keys: 'Escape', action: 'Dismisses an open tooltip. A focus tooltip that only repeats the control name lets Escape continue to a dialog.' },
  ],
  notes: [
    {
      title: 'Delegated control tooltips',
      body: 'Inside DeskUIProvider, controls emit `data-dui-tip` instead of relying on native `title` behavior. Existing `title` props on DeskUI buttons and toolbar buttons remain the text source, but the browser no longer shows its own tooltip. `data-dui-tip-key` adds a shortcut label and `data-dui-tip-place` chooses `top`, `right`, `bottom`, or `left`.',
    },
    {
      title: 'When tooltips appear',
      body: 'Shared tooltips open after a 400 millisecond hover delay or on keyboard-visible focus. They close on Escape, pointer down, scroll, resize, or when the pointer leaves the anchor and tooltip. Touch input does not create hover tooltips. Tooltips that only repeat visible, unclipped text are suppressed unless they carry a shortcut label.',
    },
    {
      title: 'Clipped text only',
      body: '`data-dui-tip-overflow` shows a tooltip only when the element or one of its descendants is actually clipped. An empty value uses the element text as the tooltip; a nonempty value overrides that text. This is useful for truncated grid cells and labels.',
      code: `<span data-dui-tip-overflow>Very long truncated label</span>`,
    },
    {
      title: 'Rich Tooltip component',
      body: 'Use `<Tooltip>` when content needs React markup or explicit `placement`, `delay`, or `disabled` behavior. The component portals its content into the provider layer and merges its id into `aria-describedby` only when it adds information beyond the accessible name. Without a DeskUIProvider, no tooltip is shown.',
    },
  ],
};
