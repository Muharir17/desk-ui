import React, { useState } from 'react';
import { Grid } from 'deskui/Grid';

const columns = [
  { id: 'item', header: 'Item', width: 180, editable: true },
  {
    id: 'qty',
    header: 'Qty',
    type: 'number',
    width: 90,
    editable: true,
    validate: (v) => (v == null || v < 0 ? 'Enter a quantity of 0 or more.' : null),
  },
  { id: 'status', header: 'Status', width: 140, editable: true, options: ['In stock', 'Low stock', 'Ordered'] },
  { id: 'done', header: 'Done', type: 'check', width: 70, editable: true },
];

const initial = [
  { id: 1, item: 'Keyboard Pro', qty: 25, status: 'In stock', done: true },
  { id: 2, item: 'USB-C Dock', qty: 4, status: 'Low stock', done: false },
  { id: 3, item: 'Webcam HD', qty: 0, status: 'Ordered', done: false },
  { id: 4, item: 'Desk Mat XL', qty: 60, status: 'In stock', done: true },
];

export default function EditingGrid() {
  const [rows, setRows] = useState(initial);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 280 }}>
      <Grid
        columns={columns}
        data={rows}
        onCellEdit={(rowId, columnId, value) =>
          setRows((rs) => rs.map((r) => (r.id === rowId ? { ...r, [columnId]: value } : r)))
        }
      />
    </div>
  );
}
