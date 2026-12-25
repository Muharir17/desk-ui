// Kontrak CI konsumen DeskUI: build -> tarball -> instalasi nyata di contoh
// Vite (React 18) dan Next.js App Router (React 19) -> typecheck/build/smoke.
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import assert from 'node:assert/strict';
import { gzipSync } from 'node:zlib';
import { build as bundleWithEsbuild } from 'esbuild';
import { COMPONENT_EXPORTS, MODULE_EXPORTS, UTILITY_EXPORTS } from './public-api.mjs';

const root = resolve(new URL('../..', import.meta.url).pathname);
const artifacts = join(root, 'examples', '.artifacts');
const deskuiVersion = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).version;
const viteDir = join(root, 'examples', 'consumer-vite');
const nextDir = join(root, 'examples', 'consumer-next');
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const npx = process.platform === 'win32' ? 'npx.cmd' : 'npx';
const env = { ...process.env, NEXT_TELEMETRY_DISABLED: '1', CI: '1' };

function run(file, args, cwd = root, extraEnv = {}) {
  console.log(`\n$ ${file} ${args.join(' ')}  (${cwd})`);
  execFileSync(file, args, { cwd, env: { ...env, ...extraEnv }, stdio: 'inherit' });
}
function out(file, args, cwd = root) {
  return execFileSync(file, args, { cwd, env, encoding: 'utf8' });
}

function packTarball() {
  mkdirSync(artifacts, { recursive: true });
  const raw = out(npm, ['pack', '--json', '--pack-destination', artifacts], root);
  const parsed = JSON.parse(raw);
  const info = Array.isArray(parsed) ? parsed[0] : parsed;
  const filename = info.filename || info.name;
  const tarball = join(artifacts, filename);
  assert.ok(existsSync(tarball), `tarball tidak ditemukan: ${tarball}`);

  const files = (info.files || []).map((f) => f.path || f);
  assert.ok(files.includes('dist/esm/index.js'), 'tarball tidak memuat dist/esm/index.js');
  assert.ok(files.includes('dist/types/index.d.ts'), 'tarball tidak memuat dist/types/index.d.ts');
  assert.ok(files.includes('dist/deskui.css'), 'tarball tidak memuat CSS biasa');
  assert.ok(files.includes('dist/tailwind.css'), 'tarball tidak memuat CSS Tailwind');
  assert.ok(files.includes('dist/deskui.global.min.js'), 'tarball tidak memuat global bundle minified');
  assert.ok(files.includes('LICENSE'), 'tarball tidak memuat LICENSE');
  assert.ok(!files.some((f) => f.endsWith('.jsx') || f.startsWith('src/')), 'tarball masih memuat source JSX mentah');
  const listing = out('tar', ['-tzf', tarball], root);
  assert.ok(!/^package\/src\//m.test(listing), 'tarball masih memuat direktori src');
  assert.ok(!/\.jsx$/m.test(listing), 'tarball masih memuat berkas .jsx');
  console.log(`tarball bersih: ${filename} (${files.length} entri metadata npm)`);
  return tarball;
}

function assertInstalledTarball(example) {
  const pkgPath = join(example, 'node_modules', 'deskui', 'package.json');
  assert.ok(existsSync(pkgPath), `deskui tidak terpasang di ${example}`);
  const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
  assert.equal(pkg.name, 'deskui');
  assert.equal(pkg.version, deskuiVersion);
  assert.ok(!existsSync(join(example, 'node_modules', 'deskui', 'src')), 'paket terpasang masih membawa src');
  assert.ok(existsSync(join(example, 'node_modules', 'deskui', 'dist', 'esm', 'index.js')), 'ESM hilang');
  assert.ok(existsSync(join(example, 'node_modules', 'deskui', 'dist', 'types', 'index.d.ts')), 'tipe hilang');
}

function writeSubpathTypeFixture() {
  const imports = [];
  const values = [];
  let index = 0;
  const add = (entry, symbols) => {
    const ns = `Subpath${index++}`;
    imports.push(`import * as ${ns} from 'deskui/${entry}';`);
    for (const symbol of symbols) values.push(`${ns}.${symbol}`);
  };
  for (const [entry, symbols] of Object.entries(MODULE_EXPORTS)) add(entry, symbols);
  for (const [entry, symbols] of Object.entries(COMPONENT_EXPORTS)) add(entry, symbols);
  for (const [entry, symbols] of Object.entries(UTILITY_EXPORTS)) add(entry, symbols);
  const source = `${imports.join('\n')}\n\nexport const subpathValues = [\n  ${values.join(',\n  ')},\n];\n`;
  writeFileSync(join(viteDir, 'src', 'generated-subpaths.ts'), source);
}

async function checkBundleFixtures() {
  const fixtureDir = join(viteDir, '.fixtures');
  mkdirSync(fixtureDir, { recursive: true });
  const fixtures = {
    minimal: {
      source: `import { DeskUIProvider } from 'deskui/Provider';
import { Button } from 'deskui/Button';
console.log(DeskUIProvider, Button);
`,
      limit: 10 * 1024,
    },
    grid: {
      source: `import { DeskUIProvider } from 'deskui/Provider';
import { Button } from 'deskui/Button';
import { Grid } from 'deskui/Grid';
console.log(DeskUIProvider, Button, Grid);
`,
      limit: 16 * 1024,
    },
    utils: {
      source: `import { aggregate, gridToCSV } from 'deskui/grid-utils';
console.log(aggregate, gridToCSV);
`,
    },
    xlsx: {
      source: `import { gridToXLSX } from 'deskui/grid-xlsx';
console.log(gridToXLSX);
`,
    },
  };
  const rows = [];
  for (const [name, fixture] of Object.entries(fixtures)) {
    const entry = join(fixtureDir, `${name}.js`);
    writeFileSync(entry, fixture.source);
    const result = await bundleWithEsbuild({
      absWorkingDir: root,
      entryPoints: [entry],
      bundle: true,
      minify: true,
      format: 'esm',
      splitting: true,
      outdir: join(fixtureDir, 'build'),
      metafile: true,
      write: false,
      external: ['react', 'react-dom'],
      logLevel: 'warning',
    });
    const { outputs } = result.metafile;
    const entryOutput = Object.keys(outputs).find((file) => resolve(root, outputs[file].entryPoint ?? '') === entry);
    assert.ok(entryOutput, `Missing bundle fixture entry for ${name}`);
    const files = new Map(result.outputFiles.map((file) => [file.path, file.text]));
    const initial = new Set();
    const visit = (file) => {
      if (initial.has(file)) return;
      initial.add(file);
      for (const imported of outputs[file].imports) {
        if (!imported.external && imported.kind !== 'dynamic-import') visit(imported.path);
      }
    };
    visit(entryOutput);
    const initialCode = [...initial].map((file) => files.get(resolve(root, file)));
    const code = [...files.values()].join('\n');
    const gzip = initialCode.reduce((size, chunk) => size + gzipSync(chunk).length, 0);
    rows.push(`${name}: ${gzip} byte gzip`);
    if (fixture.limit) assert.ok(gzip <= fixture.limit, `${name} ${gzip} byte gzip melampaui ${fixture.limit} byte`);
    assert.ok(!code.includes('dui-chart'), `${name} masih memuat Chart`);
    assert.ok(!code.includes('dui-color'), `${name} masih memuat ColorPicker`);
    assert.ok(!code.includes('dui-upload'), `${name} masih memuat FileUpload`);
    if (name === 'minimal') assert.ok(!code.includes('dui-grid'), 'minimal masih memuat Grid');
    if (name === 'grid') {
      assert.ok(code.includes('dui-grid'), 'fixture grid tidak memuat Grid');
      assert.ok(code.includes('Could not load data.'), 'fixture grid tidak memuat server Grid');
      assert.ok(code.includes('clearf'), 'fixture grid tidak memuat menu header');
      assert.ok(code.includes('deskui:layout:v1:'), 'fixture grid tidak memuat penyimpanan layout');
      assert.ok(!initialCode.some((chunk) => chunk.includes('deskui:layout:v1:')), 'penyimpanan layout masih ada di JS awal');
      assert.ok(!initialCode.some((chunk) => chunk.includes('Could not load data.') || chunk.includes('dui-cell-editor') || chunk.includes('clearf')),
        'server Grid, editor sel, atau menu header masih ada di JS awal');
      assert.ok(!code.includes('gridToXLSX') && !code.includes('jspdf'), 'fixture grid masih memuat penulis XLSX/PDF');
    }
    if (name !== 'utils' && name !== 'xlsx') {
      assert.ok(code.includes('dui-menu-item'), 'fixture tidak memuat context menu');
      assert.ok(!initialCode.some((chunk) => chunk.includes('dui-menu-item')), 'context menu masih ada di JS awal');
      assert.ok(code.includes('dui-shared-tip'), 'fixture tidak memuat tooltip layer');
      assert.ok(!initialCode.some((chunk) => chunk.includes('dui-shared-tip')), 'tooltip layer masih ada di JS awal');
    }
    if (name === 'utils') {
      assert.ok(!code.includes('dui-grid'), 'grid-utils masih memuat Grid');
      assert.ok(!code.includes('createContext'), 'grid-utils masih memuat Provider/context');
      assert.ok(!code.includes('react'), 'grid-utils masih memuat impor React');
    }
    if (name === 'xlsx') {
      // Penulis XLSX mandiri: boleh memuat modul deskui saja, tanpa dependensi lain.
      assert.ok(!Object.keys(result.metafile.inputs).some((p) => p.includes('node_modules') && !p.includes('node_modules/deskui')), 'grid-xlsx menarik dependensi eksternal');
      assert.ok(!code.includes('react'), 'grid-xlsx masih memuat impor React');
      assert.ok(!code.includes('dui-grid'), 'grid-xlsx masih memuat komponen Grid');
    }
  }
  console.log(`fixture bundle: ok (${rows.join(', ')})`);
}

function installExamples() {
  for (const dir of [viteDir, nextDir]) {
    // npm tidak selalu menyegarkan dependency file: bila nama/versi tarball sama.
    rmSync(join(dir, 'node_modules', 'deskui'), { recursive: true, force: true });
    const lockPath = join(dir, 'package-lock.json');
    if (existsSync(lockPath)) {
      const lock = JSON.parse(readFileSync(lockPath, 'utf8'));
      if (lock.packages) delete lock.packages['node_modules/deskui'];
      writeFileSync(lockPath, `${JSON.stringify(lock, null, 2)}\n`);
    }
    run(npm, ['install', '--no-audit', '--no-fund', '--force'], dir);
    assertInstalledTarball(dir);
  }
}

async function checkNextServer() {
  const port = 3271;
  console.log(`\n$ next start -p ${port} (pemeriksaan SSR)`);
  const child = spawn(npm, ['run', 'start', '--', '-p', String(port)], {
    cwd: nextDir,
    env,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let stderr = '';
  child.stderr.on('data', (d) => { stderr += d; });
  try {
    const deadline = Date.now() + 30_000;
    let html = '';
    while (Date.now() < deadline) {
      try {
        const res = await fetch(`http://127.0.0.1:${port}/`);
        if (res.ok) { html = await res.text(); break; }
      } catch { /* server belum siap */ }
      await new Promise((r) => setTimeout(r, 250));
    }
    assert.ok(html, `server Next tidak merespons. ${stderr}`);
    assert.match(html, /Fixture Next\.js App Router/);
    assert.match(html, /Fixture Next/, 'markup komponen client tidak ter-SSR');
    assert.match(html, /class="dui dui-theme-flat"/, 'tema auto harus memakai flat saat SSR');
    assert.match(html, /server-csv/, 'hasil util server tidak terender');
    console.log('next SSR smoke: ok');
  } finally {
    child.kill('SIGTERM');
  }
}

console.log('== DeskUI consumer contract ==');
run(npm, ['run', 'build'], root);
packTarball();
installExamples();
await checkBundleFixtures();

console.log('\n== Vite / React 18 ==');
writeSubpathTypeFixture();
run(npm, ['run', 'typecheck'], viteDir);
run(npm, ['run', 'build'], viteDir);
run(npm, ['run', 'smoke'], viteDir);
run(npx, ['@tailwindcss/cli', '-i', 'src/tailwind-check.css', '-o', join('..', '.artifacts', 'tailwind-consumer.css'), '--minify'], viteDir);
const tailwindOut = readFileSync(join(artifacts, 'tailwind-consumer.css'), 'utf8');
assert.ok(tailwindOut.includes('--dui-bg') || tailwindOut.includes('.dui'), 'output Tailwind tidak memuat token/CSS DeskUI');
assert.ok(tailwindOut.includes('.theme-high-contrast\\:font-semibold'), 'varian high-contrast tidak tersedia di Tailwind');
console.log('tailwind v4 package import: ok');

console.log('\n== Next.js App Router / React 19 ==');
run(npm, ['run', 'typecheck'], nextDir);
run(npm, ['run', 'build'], nextDir);
run(npm, ['run', 'smoke'], nextDir);
await checkNextServer();

console.log('\nconsumer contract: ok');
