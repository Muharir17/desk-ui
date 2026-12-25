export default {
  title: 'Performance',
  group: 'Guides',
  order: 40,
  summary: 'Keep the first bundle small with subpath imports and lazy optional features, then measure real interactions such as filtering and scrolling the virtualized Grid.',
  symbols: [],
  examples: [
    { file: 'deferred-export', title: 'Load an optional exporter on demand', description: 'The XLSX writer is imported only after the user asks for it.', height: 115 },
  ],
  notes: [
    {
      title: 'Bundle budgets are enforced',
      body: `The production build enforces a 50 KiB gzip budget (51,200 bytes) for initial demo JavaScript, excluding React and React DOM. The consumer contract also checks small fixtures for Provider plus Button, Provider plus Button plus Grid, utility-only imports, and the XLSX writer. These budgets catch accidental dependency changes even when a demo still feels fast.

This documentation has its own initial-JavaScript budget because React is bundled locally here. It does not weaken the library or Grid budgets.`,
    },
    {
      title: 'Import only what the first screen needs',
      body: `Use public subpaths such as \`deskui/Provider\`, \`deskui/Button\`, and \`deskui/Grid\`. Optional exporters live outside the component bundle: \`deskui/grid-xlsx\` and \`deskui/grid-pdf\`. Load them with a dynamic import when the user requests an export.

The Grid component keeps server loading, cell editing, header menus, layout persistence, and other optional paths out of its initial chunk where the package structure allows it.`,
      code: `async function exportWorkbook(data) {
  const { gridToXLSX } = await import('deskui/grid-xlsx');
  return gridToXLSX(data, { sheetName: 'Inventory' });
}`,
    },
    {
      title: 'Large data belongs in a virtualized Grid',
      body: `Grid renders only the visible row window for large local data. This needs a bounded height: place it in a flex column with a fixed or viewport-based height, otherwise it grows to its content and renders every row. For server-backed data, supply \`onRequest\` and apply sorting, filtering, grouping, and paging on the server. Use \`loadMode="infinite"\` when appending pages is a better fit than paging controls.

Keep rows flat, give every row a stable unique \`id\`, and pass the abort signal to \`fetch\` so superseded requests do not write state.`,
    },
    {
      title: 'Measure the interaction, not only the download',
      body: `The repository benchmark opens a production build in headless Chromium with 100,000 rows. It measures first render, text filtering, and animation frames during a scroll through the full data set. The documented targets are at most 300 ms for first render, at most 150 ms for the filter, and at least 55 frames per second while scrolling.

Run \`npm run test:performance\` after changes that touch rendering, filtering, virtualization, or data handling. Record browser and hardware details with the result.`,
    },
    {
      title: 'Application-side habits',
      body: `Memoize column definitions and row transformations when they are stable. Avoid creating large derived arrays on every render. Keep editor and render functions small, defer export work, and split secondary screens with \`React.lazy\`. A profiler trace from the real application is more useful than optimizing an isolated component by guesswork.`,
    },
  ],
};
