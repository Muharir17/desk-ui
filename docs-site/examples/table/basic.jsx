import React from 'react';
import { Table } from 'deskui/Table';

const money = (v) => `$${v.toFixed(2)}`;

const columns = [
  { id: 'quarter', header: 'Quarter' },
  { id: 'licenses', header: 'Licenses', align: 'right' },
  { id: 'revenue', header: 'Revenue', align: 'right', format: money },
  { id: 'costs', header: 'Costs', align: 'right', format: money },
];

const data = [
  { id: 1, quarter: 'Q1', licenses: 84, revenue: 24860.0, costs: 11230.5 },
  { id: 2, quarter: 'Q2', licenses: 97, revenue: 28940.0, costs: 12100.0 },
  { id: 3, quarter: 'Q3', licenses: 91, revenue: 26310.5, costs: 11785.2 },
  { id: 4, quarter: 'Q4', licenses: 118, revenue: 34220.0, costs: 13420.0 },
];

const totals = {
  quarter: 'Total',
  licenses: data.reduce((s, r) => s + r.licenses, 0),
  revenue: money(data.reduce((s, r) => s + r.revenue, 0)),
  costs: money(data.reduce((s, r) => s + r.costs, 0)),
};

export default function ReportTable() {
  return (
    <Table
      columns={columns}
      data={data}
      footer={totals}
      caption="License sales by quarter"
      bordered
    />
  );
}
