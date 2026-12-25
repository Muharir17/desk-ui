import React, { useState } from 'react';
import { Chart } from 'deskui/Chart';

const TYPES = ['bar', 'barH', 'stacked', 'line', 'area', 'pie', 'donut'];

const data = [
  { month: 'Jan', inbound: 42, outbound: 31 },
  { month: 'Feb', inbound: 55, outbound: 38 },
  { month: 'Mar', inbound: 38, outbound: 44 },
  { month: 'Apr', inbound: 61, outbound: 40 },
  { month: 'May', inbound: 49, outbound: 52 },
  { month: 'Jun', inbound: 70, outbound: 55 },
];

const series = [
  { value: 'inbound', text: 'Goods in' },
  { value: 'outbound', text: 'Goods out' },
];

export default function ChartTypes() {
  const [type, setType] = useState('bar');
  return (
    <div>
      <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
        Chart type
        <select className="dui-input" value={type} onChange={(e) => setType(e.target.value)} style={{ width: 140 }}>
          {TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
      </label>
      <Chart type={type} data={data} category="month" series={series} height={300} title="Warehouse traffic" />
    </div>
  );
}
