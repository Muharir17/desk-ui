export default {
  title: 'Locale and formatting',
  group: 'Guides',
  order: 30,
  summary: 'DeskUI ships Indonesian and English UI strings plus locale-aware helpers for numbers, compact numbers, dates, month and weekday names, times, and file sizes.',
  symbols: [],
  examples: [
    { file: 'formatting', title: 'Formatted values', description: 'The same values formatted by each supported locale.', height: 190 },
    { file: 'locale-context', title: 'Localized controls', description: 'Hooks read translations and formatting helpers from the nearest provider.', height: 150 },
  ],
  notes: [
    {
      title: 'Supported locales',
      body: `\`SUPPORTED_LOCALES\` contains \`'id'\` and \`'en'\`. The default is Indonesian (\`DEFAULT_LOCALE\` is \`'id'\`). Pass \`locale="en"\` or \`locale="id"\` to \`DeskUIProvider\`. Locale resolution also accepts longer strings that start with a supported code, such as \`en-US\`.

DeskUI maps its locale codes to Intl tags through \`INTL_LOCALES\`: Indonesian uses \`id-ID\` and English uses \`en-GB\`. The English date examples therefore use day-first formatting rather than United States formatting.`,
    },
    {
      title: 'Translations inside components',
      body: `Use \`useLocale()\` when a component needs the nearest locale context. The returned \`t(key, params)\` function translates built-in UI strings and interpolates \`{name}\` parameters. It also exposes formatters and calendar helpers. \`LocaleProvider\` is available when only translation context is needed; application chrome still belongs under \`DeskUIProvider\`.`,
      code: `import { useLocale } from 'deskui/Provider';

function Total({ value }) {
  const { formatNumber, t } = useLocale();
  return <span>{t('gridTotal')}: {formatNumber(value)}</span>;
}`,
    },
    {
      title: 'Standalone helpers',
      body: `The Provider module exports standalone helpers for applications that format values outside a component tree: \`formatNumber\`, \`formatCompactNumber\`, \`parseLocaleNumber\`, \`formatDate\`, \`parseDateInput\`, \`formatMonthYear\`, \`getMonthNames\`, \`getWeekdayNames\`, \`getCalendarWeekdays\`, \`parseTimeInput\`, and \`formatFileSize\`.

Most helpers accept a locale string after the value. Check the signatures in the Provider API reference before passing options.`,
    },
    {
      title: 'Message dictionaries',
      body: `\`LOCALES\` exposes the built-in message dictionaries and \`translate(locale, key, params)\` formats one key directly. These are intended for integration edges and tests. Application components should normally use \`useLocale()\` so they follow the nearest provider.`,
    },
  ],
};
