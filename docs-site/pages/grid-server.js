export default {
  title: 'Server-side Grid',
  group: 'Data',
  order: 11,
  summary:
    'Load Grid rows from an API with `onRequest`: the grid sends sort, filter, and group in every query and renders a pager or an infinite scroll footer.',
  symbols: [],
  types: ['GridServerProps', 'GridRequest', 'GridResponse'],
  examples: [
    {
      file: 'paging',
      title: 'Paging',
      description:
        'Default mode: the footer renders a `Pagination` control and each page turn, sort, or filter change triggers a new request.',
      height: 420,
    },
    {
      file: 'infinite',
      title: 'Infinite scroll',
      description:
        'With `loadMode="infinite"` the next page is appended when the scroll nears the end or the Load more button is pressed.',
      height: 420,
    },
  ],
  notes: [
    {
      title: 'Bounded height',
      body: 'Give the grid a flex column parent with a fixed or viewport-based height. The pager then stays in view, and infinite loading can detect when the scroll nears the end.',
    },
    {
      title: 'Request contract',
      body: '`onRequest(query, signal)` receives `{ page, pageSize, sort, filter, group }` and must resolve to `{ rows, total }`: the requested page of rows plus the total match count across all pages. `page` is zero-based. A rejected promise shows a footer with a Retry button.',
      code: "async function loadBookings(query, signal) {\n  const params = new URLSearchParams({ query: JSON.stringify(query) });\n  const response = await fetch(`/api/bookings?${params}`, { signal });\n  if (!response.ok) throw new Error('Booking search failed');\n  return response.json(); // { rows, total }\n}",
    },
    {
      title: 'Server responsibilities',
      body: 'Apply `sort` (`{ id, dir }` or `null`), `filter` (a map of column ids to strings), and `group` on the server before paging, and return rows in group order when grouping. Select filters compare against the column\'s `filterOptions`. Pass the supplied abort `signal` to your fetch so stale requests are cancelled.',
    },
    {
      title: 'Reloading',
      body: 'Changing `requestKey` starts again at page zero with the current sort, filters, and grouping — use it when an outside condition such as a search box changes. Sorting, filtering, and grouping already reset the page automatically.',
    },
    {
      title: 'Limits',
      body: '`treeColumn` is not available in server mode; use local `data` for hierarchical rows. Group headers, summaries, and `getExportData()` only cover the rows already loaded.',
    },
  ],
};
