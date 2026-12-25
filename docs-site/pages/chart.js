export default {
  title: 'Chart',
  group: 'Data',
  order: 70,
  summary: 'Lightweight SVG charts — bar, horizontal bar, stacked, line, area, pie, and donut — with a shared data shape.',
  symbols: ['Chart'],
  types: ['ChartProps', 'ChartSeries'],
  examples: [
    {
      file: 'types',
      title: 'Every chart type',
      description:
        'All seven types share `data`, `category`, and `series`. Pie and donut read the first series only; a donut shows the total in its center.',
      height: 400,
    },
    {
      file: 'format',
      title: 'Custom formats',
      description:
        '`format` styles tooltip values and `axisFormat` the axis ticks; both default to locale-aware number formatting.',
      height: 380,
    },
  ],
  notes: [
    {
      title: 'Data shape',
      body: 'Each row needs a `category` field for axis labels or slice names and one numeric field per series. Missing or non-numeric values count as zero.',
    },
    {
      title: 'Loading state',
      body: 'With `loading` the chart renders a `SkeletonChart` placeholder of the same `height`.',
    },
  ],
};
