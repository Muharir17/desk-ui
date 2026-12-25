export default {
  title: 'Button, toolbar, and status',
  group: 'Actions',
  order: 10,
  summary: 'Buttons, grouped actions, dense toolbars, menu buttons, status bars, and progress indicators for desktop-style command surfaces.',
  symbols: ['Button', 'ButtonGroup', 'Toolbar', 'ToolButton', 'ToolMenuButton', 'ToolSeparator', 'ToolSpacer', 'ToolLabel', 'StatusBar', 'StatusItem', 'Progress'],
  examples: [
    { file: 'basic', title: 'Button variants and grouping', description: 'Variants, sizes, icons, disabled state, grouped actions, and a block button.', height: 245 },
    { file: 'toolbar', title: 'Toolbar commands', description: 'Text buttons, an icon-only button, a menu button, a separator, a spacer, and a label.', height: 135 },
    { file: 'status-progress', title: 'Status and progress', description: 'A live progress bar above a status bar with fixed and flexible items.', height: 175 },
  ],
  keyboard: [
    { keys: 'ArrowDown', action: 'Open a focused tool menu button and move focus to the first menu item.' },
    { keys: 'ArrowUp', action: 'Open a focused tool menu button and move focus to the last menu item.' },
    { keys: 'Escape', action: 'Close an open tool menu.' },
  ],
  notes: [
    {
      title: 'Labels and icons',
      body: `Use text for primary commands whenever space allows. An icon-only \`Button\` or \`ToolButton\` still needs an accessible name through \`aria-label\`, \`title\`, \`tooltip\`, or visible text. The components derive a name from title or tooltip content when the rendered content is not text.

The \`hotkey\` prop displays shortcut text in the shared DeskUI tooltip. It does not register the shortcut; use the hotkey support documented with the application shell for global behavior.`,
    },
    {
      title: 'Choose the right container',
      body: `\`ButtonGroup\` visually joins a small set of related buttons. \`Toolbar\` is the larger command surface and has the toolbar accessibility role. Use \`ToolSeparator\` between related clusters, \`ToolSpacer\` to push content to the far edge, and \`ToolLabel\` for static context.

\`ToolMenuButton\` combines a command button with a popup menu. Supply menu items and handle the selected id in \`onSelect\`.`,
    },
    {
      title: 'Status and progress',
      body: `\`StatusBar\` belongs at the bottom edge of a desktop-style workspace. Use the \`grow\` prop on the \`StatusItem\` that should absorb free space. \`Progress\` exposes the progressbar role and value attributes; provide a meaningful label when the visible percentage is not enough context.`,
    },
  ],
};
