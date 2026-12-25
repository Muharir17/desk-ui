import React from 'react';
import { Grid } from 'deskui/Grid';

const money = (v) => `$${v.toFixed(2)}`;

const columns = [
  { id: 'order', header: 'Order', width: 90 },
  { id: 'customer', header: 'Customer', width: 170 },
  { id: 'region', header: 'Region', width: 120 },
  { id: 'items', header: 'Items', type: 'number', width: 80, summary: 'sum' },
  { id: 'total', header: 'Total', type: 'number', width: 110, summary: 'sum', format: money },
];

const orders = [
  { id: 1, order: 'A-101', customer: 'Acme Corp', region: 'West', items: 4, total: 418.0 },
  { id: 2, order: 'A-102', customer: 'Blue Ocean', region: 'East', items: 2, total: 189.9 },
  { id: 3, order: 'A-103', customer: 'Cedar Ltd', region: 'West', items: 7, total: 640.5 },
  { id: 4, order: 'A-104', customer: 'Delta Co', region: 'North', items: 1, total: 45.0 },
  { id: 5, order: 'A-105', customer: 'Acme Corp', region: 'West', items: 3, total: 272.9 },
  { id: 6, order: 'A-106', customer: 'Elm Studio', region: 'East', items: 5, total: 512.0 },
  { id: 7, order: 'A-107', customer: 'Blue Ocean', region: 'East', items: 6, total: 388.4 },
  { id: 8, order: 'A-108', customer: 'Fox & Sons', region: 'North', items: 2, total: 97.5 },
];

export default function GroupedGrid() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 360 }}>
      <Grid columns={columns} data={orders} groupable defaultGroupBy="region" />
    </div>
  );
}
