export default {
  title: 'Skeleton',
  group: 'Feedback',
  order: 40,
  summary: 'Loading placeholders in bar, text, table, card, chart, and list shapes, with a reduced-motion-safe shimmer.',
  symbols: ['Skeleton', 'SkeletonText', 'SkeletonTable', 'SkeletonCards', 'SkeletonChart', 'SkeletonList'],
  types: ['SkeletonProps', 'SkeletonTextProps', 'SkeletonTableProps', 'SkeletonCardsProps', 'SkeletonChartProps', 'SkeletonListProps'],
  examples: [
    {
      file: 'all',
      title: 'All shapes',
      description:
        'Compose `Skeleton` bars for any shape, or use the ready-made `SkeletonText`, `SkeletonTable`, `SkeletonCards`, `SkeletonChart`, and `SkeletonList` blocks.',
      height: 780,
    },
  ],
  notes: [
    {
      title: 'Built into other components',
      body: '`Grid`, `Chart`, `List`, and `DataView` show matching skeletons through their `loading` prop, so placeholders are rarely needed by hand.',
      code: '<Grid columns={columns} data={rows} loading={loading} />\n<Chart type="bar" data={data} category="month" series={series} loading={loading} />',
    },
    {
      title: 'Motion',
      body: 'The shimmer uses only transform and opacity, and turns off automatically when the user prefers reduced motion; `animated` disables it entirely.',
    },
  ],
};
