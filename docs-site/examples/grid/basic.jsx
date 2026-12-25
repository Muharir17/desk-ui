import React from 'react';
import { Grid } from 'deskui/Grid';

const columns = [
  { id: 'name', header: 'Product', width: 180, filter: 'text' },
  { id: 'category', header: 'Category', width: 130, filter: 'select' },
  { id: 'price', header: 'Price', type: 'number', width: 100, format: (v) => `$${v.toFixed(2)}`, filter: 'text' },
  { id: 'stock', header: 'In stock', type: 'number', width: 90 },
];

const products = [
  { id: 1, name: 'Keyboard Pro', category: 'Input', price: 89.9, stock: 34 },
  { id: 2, name: 'Wireless Mouse', category: 'Input', price: 45.0, stock: 112 },
  { id: 3, name: '27" Monitor', category: 'Displays', price: 319.0, stock: 12 },
  { id: 4, name: 'USB-C Dock', category: 'Accessories', price: 149.5, stock: 8 },
  { id: 5, name: 'Laptop Stand', category: 'Accessories', price: 39.9, stock: 57 },
  { id: 6, name: 'Webcam HD', category: 'Video', price: 69.0, stock: 23 },
  { id: 7, name: 'Headset', category: 'Audio', price: 119.0, stock: 41 },
  { id: 8, name: 'Desk Mat XL', category: 'Accessories', price: 24.9, stock: 90 },
];

export default function BasicGrid() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 340 }}>
      <Grid columns={columns} data={products} selection="multi" rowNumbers />
    </div>
  );
}
