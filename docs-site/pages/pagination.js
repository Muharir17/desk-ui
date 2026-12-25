export default {
  title: 'Pagination',
  group: 'Data',
  order: 60,
  summary: 'Page navigation with first, previous, numbered, next, and last buttons plus an optional rows-per-page selector.',
  symbols: ['Pagination'],
  types: ['PaginationProps'],
  examples: [
    {
      file: 'paged',
      title: 'Paging a list',
      description:
        'Slice your data by the current `page` and `pageSize`. Pass `onPageSizeChange` to show a dropdown with `pageSizes` choices.',
      height: 380,
    },
  ],
  notes: [
    {
      title: 'Server grids',
      body: 'A `Grid` with `onRequest` renders its own `Pagination` in the footer; use this component for `List`, `DataView`, or your own paged views.',
    },
    {
      title: 'Controlled or uncontrolled',
      body: 'Use `page` with `onChange` to control the page, or `defaultPage` to let the component track it.',
    },
  ],
};
