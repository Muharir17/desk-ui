import React, { useRef, useState } from 'react';
import { Grid } from 'deskui/Grid';
import { Button } from 'deskui/Button';
import { downloadBlob } from 'deskui/utils';

const money = (v) => `$${v.toFixed(2)}`;

const columns = [
  { id: 'name', header: 'Product', width: 190 },
  { id: 'category', header: 'Category', width: 120 },
  { id: 'price', header: 'Price', type: 'number', width: 100, format: money, summary: 'sum' },
  { id: 'stock', header: 'In stock', type: 'number', width: 90, summary: 'sum' },
];

const products = [
  { id: 1, name: 'Keyboard Pro', category: 'Input', price: 89.9, stock: 34 },
  { id: 2, name: 'Wireless Mouse', category: 'Input', price: 45.0, stock: 112 },
  { id: 3, name: '27" Monitor', category: 'Displays', price: 319.0, stock: 12 },
  { id: 4, name: 'USB-C Dock', category: 'Accessories', price: 149.5, stock: 8 },
  { id: 5, name: 'Headset', category: 'Audio', price: 119.0, stock: 41 },
];

export default function ExportGrid() {
  const grid = useRef(null);
  const [busy, setBusy] = useState('');

  async function exportXLSX() {
    setBusy('xlsx');
    try {
      const { gridToXLSX } = await import('deskui/grid-xlsx');
      const blob = await gridToXLSX(grid.current.getExportData(), { sheetName: 'Products', title: 'Inventory' });
      downloadBlob(blob, 'inventory.xlsx');
    } finally {
      setBusy('');
    }
  }

  async function exportPDF() {
    setBusy('pdf');
    try {
      const { gridToPDF } = await import('deskui/grid-pdf');
      const blob = await gridToPDF(grid.current.getExportData(), {
        title: 'Inventory',
        subtitle: 'Exported from the docs example',
      });
      downloadBlob(blob, 'inventory.pdf');
    } finally {
      setBusy('');
    }
  }

  return (
    <div style={{ height: 340, display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div style={{ display: 'flex', gap: 8 }}>
        <Button onClick={exportXLSX} disabled={Boolean(busy)}>{busy === 'xlsx' ? 'Exporting…' : 'Export XLSX'}</Button>
        <Button onClick={exportPDF} disabled={Boolean(busy)}>{busy === 'pdf' ? 'Exporting…' : 'Export PDF'}</Button>
      </div>
      <Grid ref={grid} columns={columns} data={products} />
    </div>
  );
}
