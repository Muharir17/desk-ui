export default {
  title: 'Theming',
  group: 'Guides',
  order: 20,
  summary: 'Choose one of the built-in desktop themes, follow the system appearance, or define a custom theme by overriding DeskUI CSS tokens.',
  symbols: [],
  examples: [
    { file: 'theme-gallery', title: 'Built-in themes', description: 'The same controls rendered in each built-in theme.', height: 390 },
    { file: 'tokens', title: 'Using theme tokens', description: 'Custom surfaces can use the same variables as DeskUI components.', height: 170 },
  ],
  notes: [
    {
      title: 'Built-in themes and automatic mode',
      body: `DeskUI includes \`flat\`, \`flat-dark\`, \`classic\`, \`mac\`, and \`high-contrast\`. Pass the theme id to \`DeskUIProvider\`. Use \`theme="auto"\` to follow the operating system; automatic mode resolves to \`flat\` or \`flat-dark\`.

The theme picker in this documentation includes every built-in theme and automatic mode. Themes are applied by a class on the provider, so nested providers can display different themes side by side.`,
    },
    {
      title: 'CSS tokens',
      body: `Themes are sets of \`--dui-*\` custom properties. Tokens cover typography, surfaces, text, borders, accents, selection, focus, controls, title bars, semantic colors, tooltips, radius, shadows, row heights, chart series, and skeleton shimmer. Any token not overridden by a custom theme inherits the base \`flat\` value.

Use the tokens in application-owned surfaces so custom panels and cards track the active theme. Prefer semantic tokens over hard-coded colors.`,
      code: `.inventory-card {
  border: 1px solid var(--dui-border);
  border-radius: var(--dui-radius-win);
  background: var(--dui-surface);
  color: var(--dui-text);
  box-shadow: var(--dui-shadow);
}`,
    },
    {
      title: 'Tailwind CSS v4 integration',
      body: `The \`deskui/tailwind.css\` entry registers token-backed utilities such as \`bg-dui-surface\`, \`text-dui-muted\`, \`border-dui-border\`, \`rounded-dui\`, and \`shadow-dui\`. It also registers theme variants: \`theme-flat:*\`, \`theme-dark:*\`, \`theme-classic:*\`, \`theme-mac:*\`, and \`theme-high-contrast:*\`.

Use utilities for layout and spacing. Keep component overrides small and semantic; do not recreate the component theme with utility classes.`,
      code: `<div className="rounded-dui border border-dui-border bg-dui-surface-2 p-3 theme-dark:bg-dui-surface">
  A surface that follows the active theme
</div>`,
    },
    {
      title: 'Create a custom theme',
      body: `Write a \`.dui-theme-<name>\` block and pass that name to \`DeskUIProvider\`. Start with the tokens that identify the product: surfaces, text, accent, selection, focus, radius, and shadows. Check both normal text and text placed on selected or accent backgrounds.`,
      code: `.dui-theme-emerald {
  --dui-bg: #edf3f0;
  --dui-surface: #ffffff;
  --dui-surface-2: #f4f8f6;
  --dui-text: #182620;
  --dui-muted: #5c7066;
  --dui-border: #d5e2db;
  --dui-accent: #157f50;
  --dui-accent-2: #0f6841;
  --dui-on-accent: #ffffff;
  --dui-selected: #d2ecdf;
  --dui-selected-text: #103826;
  --dui-focus: #157f50;
}`,
    },
    {
      title: 'Accessibility checks',
      body: `The high-contrast theme is part of the supported set, not an afterthought. When creating a theme, verify keyboard focus rings, selected text, muted text, borders, disabled controls, and semantic danger and success colors in both a dense grid and a form. Keep a contrast-checking tool in the review loop.`,
    },
  ],
};
