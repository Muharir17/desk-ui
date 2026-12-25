import React from 'react';
import { Grid } from 'deskui/Grid';

const STATUSES = ['Confirmed', 'Pending', 'Cancelled'];

const columns = [
  { id: 'guest', header: 'Guest', width: 180, filter: 'text' },
  { id: 'room', header: 'Room', type: 'number', width: 80 },
  { id: 'status', header: 'Status', width: 130, filter: 'select', filterOptions: STATUSES },
  { id: 'nights', header: 'Nights', type: 'number', width: 90 },
  { id: 'total', header: 'Total', type: 'number', width: 110, format: (v) => `$${v.toFixed(2)}` },
];

const BOOKINGS = Array.from({ length: 473 }, (_, i) => ({
  id: i + 1,
  guest: `Guest ${i + 1}`,
  room: 100 + ((i * 7) % 40),
  status: STATUSES[i % STATUSES.length],
  nights: 1 + (i % 9),
  total: 80 + ((i * 37) % 620),
}));

// Simulates a JSON API: the server applies the query, then returns one page.
function fakeServer(query, signal) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      let rows = BOOKINGS;
      const { guest, status } = query.filter;
      if (guest) rows = rows.filter((r) => r.guest.toLowerCase().includes(guest.toLowerCase()));
      if (status) rows = rows.filter((r) => r.status === status);
      if (query.sort) {
        const { id, dir } = query.sort;
        const m = dir === 'asc' ? 1 : -1;
        rows = [...rows].sort((a, b) => (a[id] > b[id] ? m : a[id] < b[id] ? -m : 0));
      }
      const start = query.page * query.pageSize;
      resolve({ rows: rows.slice(start, start + query.pageSize), total: rows.length });
    }, 300);
    signal.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(new DOMException('Aborted', 'AbortError'));
    });
  });
}

export default function PagedServerGrid() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 360 }}>
      <Grid columns={columns} onRequest={fakeServer} pageSize={25} rowNumbers />
    </div>
  );
}
