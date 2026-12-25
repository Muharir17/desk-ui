import React from 'react';
import { Chart } from 'deskui/Chart';

const data = [
  { month: 'Jan', revenue: 12400 },
  { month: 'Feb', revenue: 15800 },
  { month: 'Mar', revenue: 13950 },
  { month: 'Apr', revenue: 18200 },
  { month: 'May', revenue: 21400 },
];

const series = [{ value: 'revenue', text: 'Revenue' }];

export default function FormattedChart() {
  return (
    <Chart
      type="line"
      data={data}
      category="month"
      series={series}
      height={300}
      title="Monthly revenue"
      format={(v) => `$${v.toLocaleString('en-US')}`}
      axisFormat={(v) => `$${Math.round(v / 1000)}k`}
    />
  );
}
