import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { arch, cpus, platform, release } from 'node:os';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { chromium } from 'playwright';

const fixtureUrl = 'http://127.0.0.1/grid-benchmark';
const scriptUrl = 'http://127.0.0.1/grid.js';
const samplesPerRun = 3;
const scrollDurationMs = 2_000;
const maxRows = 60;

const [bundle, css] = await Promise.all([
  build({
    entryPoints: [fileURLToPath(new URL('./grid-fixture.jsx', import.meta.url))],
    bundle: true,
    minify: true,
    write: false,
    define: { 'process.env.NODE_ENV': '"production"' },
  }),
  readFile(new URL('../../dist/deskui.css', import.meta.url), 'utf8'),
]);
const markup = `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>DeskUI Grid benchmark</title>
<style>body{margin:0}${css}</style>
<div id="root"></div>
<script defer src="/grid.js"></script>
</html>`;

async function measure(browser) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const pageErrors = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  page.setDefaultTimeout(10_000);
  try {
    await page.route('**/*', (route) => {
      switch (route.request().url()) {
        case fixtureUrl:
          return route.fulfill({ contentType: 'text/html', body: markup });
        case scriptUrl:
          return route.fulfill({ contentType: 'text/javascript', body: bundle.outputFiles[0].text });
        default:
          return route.abort();
      }
    });

    await page.goto(fixtureUrl);
    await page.waitForFunction(() => window.deskuiGridBenchmark?.renderMs > 0);
    const renderMs = await page.evaluate(() => window.deskuiGridBenchmark.renderMs);
    const mountedRows = page.locator('.dui-grid-canvas .dui-grid-row');
    assert.ok((await mountedRows.count()) <= maxRows, 'Too many rows mounted on first render');

    const filter = page.getByRole('textbox', { name: 'Filter Booking' });
    await filter.fill('nusantara');
    await page.waitForFunction(() => window.deskuiGridBenchmark.filterMs > 0);
    const filterMs = await page.evaluate(() => window.deskuiGridBenchmark.filterMs);
    const visibleBookings = await mountedRows.locator('.dui-grid-cell', { hasText: 'booking' }).evaluateAll((cells) => cells.map((cell) => cell.textContent));
    assert.ok(visibleBookings.length > 0);
    assert.equal(visibleBookings.length, await mountedRows.count());
    assert.ok(visibleBookings.every((name) => name.startsWith('Nusantara booking ')), 'The filter displayed a nonmatching row');

    await filter.clear();
    await page.waitForFunction(() => window.deskuiGridBenchmark.fullViewReady());
    const { fps, maxMountedRows: scrollingRows } = await page.evaluate(
      (duration) => window.deskuiGridBenchmark.scroll(duration), scrollDurationMs,
    );
    await page.getByText('Metro booking 100000', { exact: true }).waitFor({ state: 'visible' });
    const maxMountedRows = Math.max(scrollingRows, await mountedRows.count());
    assert.ok(maxMountedRows <= maxRows, `Virtualization mounted ${maxMountedRows} rows while scrolling`);
    assert.deepEqual(pageErrors, [], 'Browser errors during the benchmark');
    return { renderMs, filterMs, fps, maxMountedRows };
  } catch (error) {
    if (pageErrors.length) throw new Error(pageErrors.join('\n'), { cause: error });
    throw error;
  } finally {
    await page.close();
  }
}

const browser = await chromium.launch();
const samples = [];
try {
  console.log(`Chromium ${browser.version()} · Node ${process.version} · ${platform()} ${release()} ${arch()} · ${cpus()[0]?.model}`);
  for (let index = 0; index < samplesPerRun; index++) samples.push(await measure(browser));
} finally {
  await browser.close();
}

const median = (key) => samples.map((sample) => sample[key]).sort((a, b) => a - b)[Math.floor(samples.length / 2)];
const rounded = (value) => Number(value.toFixed(2));
console.table(samples.map(({ renderMs, filterMs, fps, maxMountedRows }) => ({
  'First render (ms)': rounded(renderMs),
  'Text filter (ms)': rounded(filterMs),
  'Scroll (fps)': rounded(fps),
  'Max mounted rows': maxMountedRows,
})));

const limits = [
  { key: 'renderMs', label: 'First render', passes: (value) => value <= 300, target: '≤ 300 ms' },
  { key: 'filterMs', label: 'Text filter', passes: (value) => value <= 150, target: '≤ 150 ms' },
  { key: 'fps', label: 'Scroll', passes: (value) => value >= 55, target: '≥ 55 fps' },
];
const failures = [];
for (const { key, label, passes, target } of limits) {
  const value = median(key);
  const result = `${label} median ${rounded(value)} · target ${target}`;
  if (passes(value)) console.log(`PASS ${result}`);
  else failures.push(result);
}
assert.deepEqual(failures, [], 'Grid performance budget exceeded');
