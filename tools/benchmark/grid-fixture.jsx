import React from 'react';
import { createRoot } from 'react-dom/client';
import { Grid } from '../../dist/esm/Grid.js';
import { DeskUIProvider } from '../../dist/esm/Provider.js';

const rowCount = 100_000;
const rowHeight = 28;
const columns = [
  { id: 'name', header: 'Booking', width: 260, filter: 'text' },
  { id: 'status', header: 'Status', width: 140 },
  { id: 'rooms', header: 'Rooms', width: 100, type: 'number' },
  { id: 'reference', header: 'Reference', width: 160 },
];
const rows = Array.from({ length: rowCount }, (_, index) => ({
  id: index + 1,
  name: `${index % 100 === 0 ? 'Nusantara' : 'Metro'} booking ${index + 1}`,
  status: index % 2 === 0 ? 'Confirmed' : 'Pending',
  rooms: index % 5 + 1,
  reference: `BK-${index + 1}`,
}));

const canvas = () => document.querySelector('.dui-grid-canvas');
const firstBooking = () => canvas()?.firstElementChild?.querySelector('.dui-grid-cell:not(.is-rn)')?.textContent;
const viewReady = (count) => parseFloat(canvas()?.style.height) === count * rowHeight && firstBooking() === 'Nusantara booking 1';
const benchmark = {};
window.deskuiGridBenchmark = benchmark;
benchmark.fullViewReady = () => viewReady(rowCount);

function afterPaint(ready, measure) {
  function check() {
    if (ready()) requestAnimationFrame(measure);
    else requestAnimationFrame(check);
  }
  requestAnimationFrame(check);
}

// Playwright fills the real header input. Start timing at the browser event.
document.addEventListener('input', (event) => {
  if (event.target.value !== 'nusantara') return;
  const start = performance.now();
  afterPaint(
    () => viewReady(rowCount / 100),
    () => { benchmark.filterMs = performance.now() - start; },
  );
}, { capture: true });

benchmark.scroll = async (durationMs) => {
  const body = document.querySelector('.dui-grid-body');
  const scrollRange = body.scrollHeight - body.clientHeight;
  let previousRow = canvas().firstElementChild;
  let updatedFrames = 0;
  let maxMountedRows = canvas().childElementCount;
  let start;
  const elapsed = await new Promise((resolve) => {
    function scrollFrame(now) {
      start ??= now;
      const elapsedMs = now - start;
      const first = canvas().firstElementChild;
      if (first && first !== previousRow) updatedFrames++;
      previousRow = first;
      maxMountedRows = Math.max(maxMountedRows, canvas().childElementCount);
      body.scrollTop = Math.min(elapsedMs / durationMs, 1) * scrollRange;
      if (elapsedMs < durationMs) requestAnimationFrame(scrollFrame);
      else resolve(elapsedMs);
    }
    requestAnimationFrame(scrollFrame);
  });
  return { fps: updatedFrames * 1000 / elapsed, maxMountedRows };
};

const start = performance.now();
createRoot(document.getElementById('root')).render(
  <DeskUIProvider locale="en" style={{ height: '100vh' }}>
    <Grid columns={columns} data={rows} rowHeight={rowHeight} rowNumbers leftSplit={1} />
  </DeskUIProvider>,
);
afterPaint(
  benchmark.fullViewReady,
  () => { benchmark.renderMs = performance.now() - start; },
);
