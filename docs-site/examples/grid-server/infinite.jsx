import React from 'react';
import { Grid } from 'deskui/Grid';

const columns = [
  { id: 'file', header: 'File', width: 220, filter: 'text' },
  { id: 'size', header: 'Size', type: 'number', width: 100, format: (v) => `${v} KB` },
  { id: 'modified', header: 'Modified', width: 130 },
];

const FILES = Array.from({ length: 900 }, (_, i) => ({
  id: i + 1,
  file: `log-${String(i + 1).padStart(4, '0')}.txt`,
  size: 4 + ((i * 29) % 800),
  modified: `Dec ${(i % 24) + 1}`,
}));

// Simulates a JSON API returning one page of an appendable result set.
function fakeServer(query, signal) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      const term = query.filter.file;
      const rows = term ? FILES.filter((r) => r.file.includes(term)) : FILES;
      const start = query.page * query.pageSize;
      resolve({ rows: rows.slice(start, start + query.pageSize), total: rows.length });
    }, 300);
    signal.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(new DOMException('Aborted', 'AbortError'));
    });
  });
}

export default function InfiniteServerGrid() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 360 }}>
      <Grid columns={columns} onRequest={fakeServer} loadMode="infinite" pageSize={40} rowNumbers />
    </div>
  );
}
