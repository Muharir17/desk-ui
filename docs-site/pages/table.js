export default {
  title: 'Table',
  group: 'Data',
  order: 30,
  summary: 'Simple styled HTML table for reports and static data, with an optional caption and totals footer.',
  symbols: ['Table'],
  types: ['TableProps', 'TableColumn'],
  examples: [
    {
      file: 'basic',
      title: 'Report table',
      description:
        'Columns support `align`, `width`, and `format`. `caption` gives the table an accessible title and `footer` renders a totals row keyed by column id.',
      height: 320,
    },
  ],
  notes: [
    {
      title: 'When to use Table instead of Grid',
      body: '`Table` renders every row without virtualization and has no sorting, filtering, or editing. Use `Grid` for interactive or large datasets.',
    },
  ],
};
