import React from 'react';
import { Grid } from 'deskui/Grid';

const CATEGORIES = ['Input', 'Displays', 'Accessories', 'Video', 'Audio'];

const columns = [
  { id: 'sku', header: 'SKU', width: 110 },
  { id: 'name', header: 'Product', width: 200, filter: 'text' },
  { id: 'category', header: 'Category', width: 120, filter: 'select' },
  { id: 'price', header: 'Price', type: 'number', width: 100, format: (v) => `$${v.toFixed(2)}`, filter: 'text' },
  { id: 'stock', header: 'In stock', type: 'number', width: 90 },
];

const rows = Array.from({ length: 100000 }, (_, i) => ({
  id: i,
  sku: `SKU-${String(i + 1).padStart(6, '0')}`,
  name: `Product ${i + 1}`,
  category: CATEGORIES[i % CATEGORIES.length],
  price: 9.9 + ((i * 37) % 490),
  stock: (i * 13) % 500,
}));

export default function LargeGrid() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 360 }}>
      <Grid columns={columns} data={rows} rowNumbers />
    </div>
  );
}
