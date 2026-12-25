export default {
  title: 'Provider and application services',
  group: 'Utilities',
  order: 10,
  summary: 'DeskUIProvider supplies theme and locale context, the popup layer, context menus, promise-based message boxes, toast messages, and exported formatting helpers.',
  symbols: [
    'DeskUIProvider', 'useDeskUI', 'useContextMenu', 'useDialog', 'useMessage', 'THEMES',
    'DEFAULT_LOCALE', 'INTL_LOCALES', 'LOCALES', 'SUPPORTED_LOCALES', 'LocaleContext', 'LocaleProvider', 'useLocale',
    'resolveLocale', 'getIntlLocale', 'translate', 'getThemes', 'formatNumber', 'formatCompactNumber', 'parseLocaleNumber',
    'formatDate', 'parseDateInput', 'formatMonthYear', 'getMonthNames', 'getWeekdayNames', 'getCalendarWeekdays',
    'parseTimeInput', 'formatFileSize',
  ],
  types: ['DeskUITheme', 'DeskUILocale', 'DeskUIThemeDefinition', 'DeskUILocaleContextValue', 'LocaleProviderProps', 'MessageBoxButton', 'DialogOptions', 'DialogAPI', 'MessageOptions', 'MessageAPI', 'DeskUIContextValue'],
  examples: [
    { file: 'messages', title: 'Toast messages', description: 'Transient information, success, and error messages from useMessage.', height: 150 },
    { file: 'dialogs', title: 'Promise-based dialogs', description: 'Confirm and prompt flows resolve with the user answer.', height: 165 },
    { file: 'context-menu', title: 'Context menu service', description: 'The provider positions the shared menu layer for right-click actions.', height: 145 },
  ],
  notes: [
    {
      title: 'One provider for application services',
      body: `Place \`DeskUIProvider\` around the DeskUI application surface. It creates the theme class, locale context, fixed popup layer, shared context-menu service, toast region, and lazy message-box implementation. Nested providers are allowed, which is how the examples on this page isolate their theme and services.

\`useDeskUI()\` returns the complete context value. Prefer the narrower hooks \`useContextMenu()\`, \`useDialog()\`, \`useMessage()\`, and \`useLocale()\` when a component needs only one service.`,
    },
    {
      title: 'Dialogs return promises',
      body: `\`useDialog()\` exposes \`alert\`, \`confirm\`, and \`prompt\`. Each method returns a Promise that resolves when the user closes the dialog. Confirm resolves to a boolean by default, while prompt resolves to the entered string or \`null\`.

The dialog implementation is loaded after the provider mounts. If that optional chunk cannot load, DeskUI falls back to native browser dialogs where their behavior can represent the requested dialog.`,
    },
    {
      title: 'Messages are transient',
      body: `\`useMessage()\` accepts a string or an options object. Use a title for a distinct result, a semantic type such as \`success\` or \`error\`, and a longer \`expire\` only when the message carries an action or error the user needs time to read. The provider keeps a small stack and announces the region politely.`,
    },
    {
      title: 'Constants and helper exports',
      body: `\`THEMES\` is the default theme list. \`getThemes(locale)\` returns localized labels. Locale constants and standalone formatting helpers are exported from the same module so edge code such as tests, server-adjacent formatters, and integration glue does not need a React context.

Check the signatures below before passing locale arguments: most formatters accept one, while \`parseTimeInput\` intentionally parses the DeskUI time format without a locale argument.`,
    },
  ],
};
