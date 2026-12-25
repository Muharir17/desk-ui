import React, { useState } from 'react';
import { Button } from 'deskui/Button';

const data = {
  columns: [{ id: 'name', header: 'Name' }, { id: 'stock', header: 'Stock' }],
  rows: [{ id: 1, name: 'Keyboard', stock: 42 }, { id: 2, name: 'Hub', stock: 18 }],
};

export default function DeferredExport() {
  const [status, setStatus] = useState('The XLSX writer has not been loaded.');
  const [busy, setBusy] = useState(false);

  const loadWriter = async () => {
    setBusy(true);
    try {
      const { gridToXLSX } = await import('deskui/grid-xlsx');
      const blob = await gridToXLSX(data, { sheetName: 'Stock' });
      setStatus(`XLSX writer loaded on demand and produced ${blob.size} bytes.`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
      <Button variant="primary" onClick={loadWriter} disabled={busy}>{busy ? 'Loading…' : 'Load XLSX writer'}</Button>
      <span role="status">{status}</span>
    </div>
  );
}
