// Build: node build.mjs
//  dist/esm/modules/*.js        modul sumber terkompilasi sekali (instance tunggal)
//  dist/esm/<Komponen>.js       entry ESM tipis per modul/komponen publik
//  dist/types/*.d.ts            deklarasi TypeScript per subpath
//  dist/deskui.esm.js           paket ESM monolitik untuk kompatibilitas lama
//  dist/deskui.global(.min).js  skrip global window.DeskUI (butuh React UMD)
//  dist/deskui.css              CSS tanpa Tailwind
//  dist/tailwind.css            titik masuk Tailwind v4
//  site/                        demo: ESM + code splitting + minify, memakai dist/esm
import { build, transform } from 'esbuild';
import { execFileSync, execSync } from 'node:child_process';
import { mkdirSync, copyFileSync, rmSync, readdirSync, readFileSync, statSync, writeFileSync, existsSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { join, resolve, dirname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { EXPORTER_MODULES, MODULE_EXPORTS, COMPONENT_EXPORTS, UTILITY_EXPORTS, componentSource, PUBLIC_SUBPATHS } from './tools/build/public-api.mjs';
import { buildDocsSite, DOCS_SIZE_LIMIT } from './tools/build/docs.mjs';

const SIZE_LIMIT = 51_200;
const root = process.cwd();
const globals = { react: 'React', 'react-dom': 'ReactDOM', 'react-dom/client' : 'ReactDOM' };
const globalPlugin = {
  name: 'globals',
  setup(b) {
    b.onResolve({ filter: /^(react|react-dom|react-dom\/client)$/ }, (a) => ({ path: a.path, namespace: 'g' }));
    b.onLoad({ filter: /.*/, namespace: 'g' }, (a) => ({ contents: `module.exports = window.${globals[a.path]};` }));
  },
};
const common = {
  jsx: 'transform', jsxFactory: 'React.createElement', jsxFragment: 'React.Fragment',
  target: 'es2020', legalComments: 'none', logLevel: 'warning',
  tsconfigRaw: { compilerOptions: { jsx: 'react', useDefineForClassFields: true } },
};

const q = JSON.stringify;
const client = (code) => `'use client';\n${code}`;
const stripJsxSpecifiers = (code, prefix = './') => code
  .replace(/((?:from|import)\s*['"])\.\/([A-Za-z0-9_-]+)\.jsx(['"])/g, `$1${prefix}$2.js$3`)
  .replace(/(import\s*\(\s*['"])\.\/([A-Za-z0-9_-]+)\.jsx(['"]\s*\))/g, `$1${prefix}$2.js$3`);

async function compileModule(file) {
  const src = readFileSync(join('src', file), 'utf8');
  const out = await transform(src, {
    ...common,
    loader: file.endsWith('.jsx') ? 'jsx' : 'js',
    sourcefile: join('src', file),
  });
  return stripJsxSpecifiers(out.code);
}

function rewriteIndex(code) {
  return code
    .replace(/((?:from|import)\s*['"])\.\/([A-Za-z0-9_-]+)\.jsx(['"])/g, '$1./modules/$2.js$3')
    .replace(/((?:from|import)\s*['"])\.\/utils\.js(['"])/g, '$1./modules/utils.js$2');
}

async function compileLibrary() {
  const moduleDir = 'dist/esm/modules';
  mkdirSync(moduleDir, { recursive: true });
  const files = readdirSync('src').filter((f) => /\.(jsx|js)$/.test(f) && f !== 'index.js').sort();
  for (const f of files) {
    const name = f.replace(/\.(jsx|js)$/, '.js');
    writeFileSync(join(moduleDir, name), await compileModule(f));
  }

  const indexSource = readFileSync('src/index.js', 'utf8');
  const compiledIndex = await transform(indexSource, { ...common, loader: 'js', sourcefile: 'src/index.js' });
  writeFileSync('dist/esm/index.js', client(rewriteIndex(compiledIndex.code)));

  // Subpath kelompok mempertahankan seluruh ekspor berkas sumber 0.2.
  for (const mod of Object.keys(MODULE_EXPORTS)) {
    const code = `export * from './modules/${mod}.js';\n`;
    // Utilitas bebas React tidak ditandai 'use client' agar aman di server/Node.
    writeFileSync(`dist/esm/${mod}.js`, EXPORTER_MODULES.includes(mod) ? code : client(code));
  }

  // Alias komponen hanya meneruskan simbol yang diminta, tetapi tetap menunjuk
  // ke modul yang sama sehingga konteks Provider/state modul tidak terduplikasi.
  for (const [entry, symbols] of Object.entries(COMPONENT_EXPORTS)) {
    const mod = componentSource(entry);
    writeFileSync(`dist/esm/${entry}.js`, client(`export { ${symbols.join(', ')} } from './modules/${mod}.js';\n`));
  }

  // Utilitas murni tidak memakai directive client dan aman diimpor di server.
  writeFileSync('dist/esm/utils.js', `export { ${UTILITY_EXPORTS.utils.join(', ')} } from './modules/utils.js';\n`);

  // gridToCSV/aggregate dipisah melalui tree-shaking agar tidak menarik komponen Grid.
  const virtualGridUtils = {
    name: 'virtual-grid-utils',
    setup(b) {
      b.onResolve({ filter: /^virtual:grid-utils$/ }, () => ({ path: 'virtual:grid-utils', namespace: 'v' }));
      b.onLoad({ filter: /.*/, namespace: 'v' }, () => ({
        contents: `export { ${UTILITY_EXPORTS['grid-utils'].join(', ')} } from './src/Grid.jsx';`,
        resolveDir: root,
        loader: 'js',
      }));
    },
  };
  const sideEffectFreeReact = {
    name: 'side-effect-free-react-external',
    setup(b) {
      b.onResolve({ filter: /^react(?:-dom)?(?:\/|$)/ }, (a) => ({ path: a.path, external: true, sideEffects: false }));
    },
  };
  await build({
    ...common,
    entryPoints: ['virtual:grid-utils'],
    bundle: true,
    format: 'esm',
    outfile: 'dist/esm/grid-utils.js',
    plugins: [virtualGridUtils, sideEffectFreeReact],
    write: false,
  }).then((r) => writeFileSync('dist/esm/grid-utils.js', r.outputFiles[0].text));
}

async function compileTypes() {
  mkdirSync('dist/types', { recursive: true });
  copyFileSync('types/index.d.ts', 'dist/types/index.d.ts');
  copyFileSync('types/Provider.d.ts', 'dist/types/Provider.d.ts');

  const typeNames = {
    DeskUIProvider: ['DeskUIProviderProps'], MenuBar: ['MenuBarProps'], MenuList: ['MenuListProps'],
    ButtonGroup: ['ButtonGroupProps'], Toolbar: ['ToolbarProps'], ToolButton: ['ToolButtonProps'],
    ToolMenuButton: ['ToolMenuButtonProps'], StatusBar: ['StatusBarProps'], StatusItem: ['StatusItemProps'],
    Progress: ['ProgressProps'], Splitter: ['SplitterProps'], Pane: ['PaneProps'], Panel: ['PanelProps'],
    Tabs: ['TabsProps', 'TabItem'], Desktop: ['DesktopProps'], TitleBar: ['TitleBarProps'],
    MessageBox: ['MessageBoxProps', 'MessageBoxButton'], SkeletonText: ['SkeletonTextProps'],
    SkeletonTable: ['SkeletonTableProps'], SkeletonCards: ['SkeletonCardsProps'], SkeletonChart: ['SkeletonChartProps'],
    SkeletonList: ['SkeletonListProps'], CheckboxGroup: ['CheckboxGroupProps'], Field: ['FieldProps', 'FieldControlProps'],
    FieldSet: ['FieldSetProps'], FormRow: ['FormRowProps'], Input: ['InputProps'], TextArea: ['TextAreaProps'],
    NumberInput: ['NumberInputProps'], Checkbox: ['CheckboxProps'], Switch: ['SwitchProps'],
    RadioGroup: ['RadioGroupProps', 'ChoiceOption'], Combo: ['ComboProps', 'ComboOption'],
    Calendar: ['CalendarProps'], DatePicker: ['DatePickerProps'], CurrencyInput: ['CurrencyInputProps'],
  };
  const groupTypes = {
    Provider: ['DeskUIProviderProps', 'DeskUIContextValue', 'DeskUILocale', 'DeskUITheme', 'DialogAPI', 'DialogOptions', 'MessageOptions'],
    Icon: ['IconProps'], Hotkeys: ['HotkeyBinding'], Popup: ['PopupProps'], Menu: ['MenuItem', 'MenuCommand', 'MenuListProps', 'MenuBarProps'],
    Button: ['ButtonProps', 'ButtonGroupProps', 'ToolbarProps', 'ToolButtonProps', 'ToolMenuButtonProps', 'StatusBarProps', 'StatusItemProps', 'ProgressProps'],
    Layout: ['SplitterProps', 'PaneProps', 'PanelProps', 'TabsProps', 'TabItem'],
    Window: ['DesktopProps', 'WindowProps', 'TitleBarProps'], Dialog: ['DialogProps', 'MessageBoxProps', 'MessageBoxButton'],
    Grid: ['GridProps', 'GridColumn', 'GridRow', 'GridSelection', 'GridSortDirection', 'GridLoadMode', 'GridRequest', 'GridResponse', 'GridServerProps', 'GridHandle', 'GridRowId'],
    Ribbon: ['RibbonProps', 'RibbonTab', 'RibbonGroup', 'RibbonItem'], Sidebar: ['SidebarProps', 'SidebarItem'],
    Accordion: ['AccordionProps', 'AccordionItem'], List: ['ListProps'], DataView: ['DataViewProps'],
    Pagination: ['PaginationProps'], Tooltip: ['TooltipProps'], Chart: ['ChartProps', 'ChartSeries', 'ChartType'],
    Skeleton: ['SkeletonProps', 'SkeletonTextProps', 'SkeletonTableProps', 'SkeletonCardsProps', 'SkeletonChartProps', 'SkeletonListProps'],
    Slider: ['SliderProps', 'SliderSingleProps', 'SliderRangeProps'], TimePicker: ['TimePickerProps'],
    ColorPicker: ['ColorPickerProps'], MultiCombo: ['MultiComboProps', 'ComboOption'],
    ToggleGroup: ['CheckboxGroupProps', 'ToggleGroupProps', 'ChoiceOption'], Avatar: ['AvatarProps'],
    FileUpload: ['FileUploadProps', 'UploadedFile'], Tree: ['TreeProps', 'TreeNode', 'TreeMove'], Table: ['TableProps', 'TableColumn'],
    Form: ['FormProps', 'FieldProps', 'FieldControlProps', 'FieldSetProps', 'FormRowProps', 'InputProps', 'TextAreaProps', 'NumberInputProps', 'CheckboxProps', 'SwitchProps', 'RadioGroupProps', 'ComboProps', 'CalendarProps', 'DatePickerProps', 'ChoiceOption', 'ComboOption'],
    MaskedInput: ['MaskedInputProps', 'MaskedInputMask', 'MaskedInputPreset', 'MaskedInputChangeMeta', 'CurrencyInputProps'],
  };

  const decl = (symbols, types = []) => {
    const typePart = types.length ? `export type { ${[...new Set(types)].join(', ')} } from './index.js';\n` : '';
    return `${typePart}export { ${symbols.join(', ')} } from './index.js';\n`;
  };
  for (const [mod, symbols] of Object.entries(MODULE_EXPORTS)) {
    if (mod !== 'Provider' && !EXPORTER_MODULES.includes(mod)) writeFileSync(`dist/types/${mod}.d.ts`, decl(symbols, groupTypes[mod] || []));
  }
  for (const mod of EXPORTER_MODULES) copyFileSync(`types/${mod}.d.ts`, `dist/types/${mod}.d.ts`);
  for (const [entry, symbols] of Object.entries(COMPONENT_EXPORTS)) {
    writeFileSync(`dist/types/${entry}.d.ts`, decl(symbols, typeNames[entry] || []));
  }
  copyFileSync('types/utils.d.ts', 'dist/types/utils.d.ts');
  writeFileSync('dist/types/grid-utils.d.ts', `export { ${UTILITY_EXPORTS['grid-utils'].join(', ')} } from './index.js';\n`);
}

function expectedExports() {
  const out = {
    '.': { types: './dist/types/index.d.ts', import: './dist/esm/index.js', default: './dist/esm/index.js' },
    './deskui.css': './dist/deskui.css',
    './tailwind.css': './dist/tailwind.css',
    './deskui.global.js': './dist/deskui.global.js',
    './deskui.global.min.js': './dist/deskui.global.min.js',
    './utils': { types: './dist/types/utils.d.ts', import: './dist/esm/utils.js', default: './dist/esm/utils.js' },
    './grid-utils': { types: './dist/types/grid-utils.d.ts', import: './dist/esm/grid-utils.js', default: './dist/esm/grid-utils.js' },
    './package.json': './package.json',
  };
  for (const p of PUBLIC_SUBPATHS) {
    out[`./${p}`] = { types: `./dist/types/${p}.d.ts`, import: `./dist/esm/${p}.js`, default: `./dist/esm/${p}.js` };
  }
  return out;
}

function validatePackageManifest() {
  const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
  const want = expectedExports();
  const same = (a, b) => isDeepStrictEqual(a, b);
  const missing = Object.keys(want).filter((k) => !same(pkg.exports?.[k], want[k]));
  const extra = Object.keys(pkg.exports || {}).filter((k) => !(k in want));
  if (missing.length || extra.length || pkg.main !== 'dist/esm/index.js' || pkg.module !== 'dist/esm/index.js' || pkg.types !== 'dist/types/index.d.ts') {
    throw new Error(`package.json tidak cocok dengan peta ekspor. tidak cocok: ${missing.join(', ') || '-'}; ekstra: ${extra.join(', ') || '-'}`);
  }
}

function validateInternalImports() {
  const files = [];
  const walk = (d) => readdirSync(d).forEach((f) => {
    const p = join(d, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (p.endsWith('.js')) files.push(p);
  });
  walk('dist/esm');
  const missing = [];
  const pattern = /(?:import|export)\s(?:[^'";]*?\sfrom\s*)?['"](\.{1,2}\/[^'"]+)['"]/g;
  for (const file of files) {
    const code = readFileSync(file, 'utf8');
    for (const m of code.matchAll(pattern)) {
      const target = resolve(dirname(file), m[1]);
      if (!existsSync(target)) missing.push(`${file}: ${m[1]}`);
    }
  }
  if (missing.length) throw new Error(`impor internal dist tidak resolve:\n${missing.join('\n')}`);
}

async function validateTypeRuntimeParity() {
  const tsModule = await import('typescript');
  const ts = tsModule.default || tsModule;
  const program = ts.createProgram(['types/index.d.ts'], {
    strict: true,
    noEmit: true,
    target: ts.ScriptTarget.ES2020,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    jsx: ts.JsxEmit.React,
    skipLibCheck: true,
  });
  const checker = program.getTypeChecker();
  const source = program.getSourceFile('types/index.d.ts');
  const moduleSymbol = source && checker.getSymbolAtLocation(source);
  const exported = moduleSymbol ? checker.getExportsOfModule(moduleSymbol) : [];
  const typeValueExports = new Set(exported.filter((x) => x.flags & ts.SymbolFlags.Value).map((x) => x.name));
  const runtime = await import(pathToFileURL(resolve('dist/esm/index.js')).href);
  const runtimeNames = Object.keys(runtime).filter((name) => name !== '__esModule');
  const missing = runtimeNames.filter((name) => !typeValueExports.has(name));
  const extra = [...typeValueExports].filter((name) => !runtimeNames.includes(name));
  if (missing.length) throw new Error(`ekspor runtime tanpa deklarasi nilai TypeScript: ${missing.join(', ')}`);
  if (extra.length) throw new Error(`deklarasi nilai TypeScript tanpa ekspor runtime: ${extra.join(', ')}`);
}

function validateDist() {
  const bad = [];
  const walk = (d) => readdirSync(d).forEach((f) => {
    const p = join(d, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.jsx$/.test(p)) bad.push(p);
  });
  walk('dist');
  if (bad.length) throw new Error(`dist masih memuat JSX mentah: ${bad.join(', ')}`);
  for (const p of PUBLIC_SUBPATHS) {
    for (const f of [`dist/esm/${p}.js`, `dist/types/${p}.d.ts`]) {
      if (!existsSync(f)) throw new Error(`artefak hilang: ${f}`);
    }
  }
}

async function smokeGlobalBundle() {
  const { JSDOM } = await import('jsdom');
  const dom = new JSDOM('<div id="root"></div>', { runScripts: 'dangerously' });
  for (const file of [
    'node_modules/react/umd/react.development.js',
    'node_modules/react-dom/umd/react-dom.development.js',
    'dist/deskui.global.min.js',
  ]) {
    dom.window.eval(readFileSync(file, 'utf8'));
  }
  const w = dom.window;
  if (!w.DeskUI?.Button || !w.DeskUI?.Grid) throw new Error('global bundle tidak mengekspos DeskUI lengkap');
  w.ReactDOM.flushSync(() => {
    w.ReactDOM.createRoot(w.document.getElementById('root')).render(w.React.createElement(w.DeskUI.Button, null, 'ok'));
  });
  if (!w.document.getElementById('root').innerHTML.includes('dui-btn')) throw new Error('global bundle gagal merender Button');
  console.log('smoke-global: ok');
}

async function smokeTestEntries() {
  const base = pathToFileURL(resolve('dist/esm')).href + '/';
  const code = `
    const base = ${q(base)};
    const groups = ${JSON.stringify(MODULE_EXPORTS)};
    const aliases = ${JSON.stringify(COMPONENT_EXPORTS)};
    const root = await import(base + 'index.js');
    for (const [name, symbols] of Object.entries(groups)) {
      const ns = await import(base + name + '.js');
      for (const symbol of symbols) {
        if (!(symbol in ns)) throw new Error(name + ' tidak mengekspor ' + symbol);
      }
    }
    for (const [name, symbols] of Object.entries(aliases)) {
      const ns = await import(base + name + '.js');
      for (const symbol of symbols) {
        if (!(symbol in ns)) throw new Error(name + ' tidak mengekspor ' + symbol);
      }
    }
    const provider = await import(base + 'Provider.js');
    const grid = await import(base + 'Grid.js');
    const input = await import(base + 'Input.js');
    const utils = await import(base + 'utils.js');
    const gridUtils = await import(base + 'grid-utils.js');
    if (root.DeskUIProvider !== provider.DeskUIProvider) throw new Error('Provider terduplikasi');
    if (root.Grid !== grid.Grid) throw new Error('Grid terduplikasi');
    if (root.Input !== input.Input) throw new Error('Input terduplikasi');
    if (utils.cx('a', false, 'b') !== 'a b') throw new Error('utils gagal');
    if (typeof gridUtils.gridToCSV !== 'function') throw new Error('grid-utils gagal');
    console.log('smoke-entry: ok (' + Object.keys(groups).length + ' grup, ' + Object.keys(aliases).length + ' alias)');
  `;
  execFileSync(process.execPath, ['--input-type=module', '-e', code], { stdio: 'inherit' });
}

// Penulis berkas harus jalan di Node tanpa React, dan tidak boleh masuk ke
// grafik chunk Grid maupun bundel global/index.
async function checkExporterIsolation() {
  const data = { columns: [{ id: 'a', header: 'A' }], rows: [{ a: 1 }] };
  const graph = async (entry) => {
    const result = await build({
      ...common, entryPoints: [`dist/esm/${entry}.js`], bundle: true, format: 'esm', write: false, metafile: true,
      external: ['react', 'react-dom', 'react-dom/client', 'jspdf'], logLevel: 'silent',
    });
    const inputs = Object.values(result.metafile.inputs);
    return { paths: Object.keys(result.metafile.inputs), imports: inputs.flatMap((input) => input.imports) };
  };
  const grid = await graph('Grid');
  for (const mod of EXPORTER_MODULES) {
    const [fn] = MODULE_EXPORTS[mod];
    const exporter = await import(pathToFileURL(resolve(`dist/esm/${mod}.js`)).href);
    const blob = await exporter[fn](data);
    if (!(blob?.size > 100)) throw new Error(`${fn} gagal menghasilkan berkas di Node`);
    const { imports } = await graph(mod);
    if (imports.some((i) => /^react/.test(i.path))) throw new Error(`deskui/${mod} menarik React`);
    if (imports.some((i) => i.path === 'jspdf' && i.kind !== 'dynamic-import')) throw new Error('jspdf diimpor statis');
    if (grid.paths.some((p) => p.includes(mod))) throw new Error(`Grid menarik modul ${mod}`);
    for (const f of ['dist/esm/index.js', 'dist/deskui.esm.js', 'dist/deskui.global.js', 'dist/deskui.global.min.js']) {
      if (readFileSync(f, 'utf8').includes(fn)) throw new Error(`${f} mengekspor ${fn}`);
    }
  }
  console.log('exporter-isolation: ok');
}

function initialJsReport(metafile) {
  const outputs = metafile.outputs;
  const entry = Object.keys(outputs).find((p) => /site\/js\/main\.js$/.test(p));
  if (!entry) throw new Error('entry demo tidak ditemukan di metafile');
  const seen = new Set();
  const visit = (out) => {
    if (seen.has(out)) return;
    seen.add(out);
    for (const imp of outputs[out].imports || []) {
      if (imp.path in outputs && imp.kind !== 'dynamic-import') visit(imp.path);
    }
  };
  visit(entry);
  return [...seen].sort().map((out) => {
    const bytes = readFileSync(out);
    return { file: out, bytes: bytes.length, gzip: gzipSync(bytes).length };
  });
}

rmSync('site', { recursive: true, force: true });
rmSync('dist', { recursive: true, force: true });
mkdirSync('dist/esm', { recursive: true });
mkdirSync('site', { recursive: true });

validatePackageManifest();
await compileLibrary();
await compileTypes();
validateDist();
validateInternalImports();
await validateTypeRuntimeParity();

// Paket monolitik lama dan global.
await build({ ...common, entryPoints: ['src/index.js'], bundle: true, format: 'esm', outfile: 'dist/deskui.esm.js', external: ['react', 'react-dom'] });
await build({ ...common, entryPoints: ['src/index.js'], bundle: true, format: 'iife', globalName: 'DeskUI', outfile: 'dist/deskui.global.js', plugins: [globalPlugin] });
await build({ ...common, entryPoints: ['src/index.js'], bundle: true, format: 'iife', globalName: 'DeskUI', outfile: 'dist/deskui.global.min.js', minify: true, plugins: [globalPlugin] });
copyFileSync('src/styles/deskui.css', 'dist/deskui.css');
copyFileSync('src/styles/tailwind.css', 'dist/tailwind.css');

// Demo memakai hasil dist/esm, bukan src, sehingga ukuran dan perilaku mencerminkan paket.
const distResolver = {
  name: 'deskui-dist-resolver',
  setup(b) {
    b.onResolve({ filter: /^deskui(?:\/|$)/ }, (a) => {
      const sub = a.path.replace(/^deskui\/?/, '');
      const file = sub ? `${sub}.js` : 'index.js';
      return { path: resolve(root, 'dist/esm', file) };
    });
  },
};
const demo = await build({
  ...common,
  entryPoints: ['demo/main.jsx'],
  bundle: true,
  format: 'esm',
  splitting: true,
  outdir: 'site/js',
  minify: true,
  chunkNames: 'chunk-[hash]',
  resolveExtensions: ['.jsx', '.js'],
  plugins: [globalPlugin, distResolver],
  metafile: true,
});
execSync('npx @tailwindcss/cli -i demo/demo.css -o site/app.css --minify', { stdio: 'pipe' });
copyFileSync('demo/index.html', 'site/index.html');

await smokeTestEntries();
await smokeGlobalBundle();
await checkExporterIsolation();

// Laporan ukuran: JS awal adalah entry + semua chunk yang diimpor statis.
const initial = initialJsReport(demo.metafile);
const initialTotal = initial.reduce((s, x) => s + x.gzip, 0);
console.log('\nJS awal demo (entry + impor statis; React UMD eksternal)');
for (const x of initial) console.log(x.file.padEnd(42), String(x.bytes).padStart(8), 'B', String(x.gzip).padStart(8), 'B gzip');
console.log('TOTAL'.padEnd(42), ''.padStart(8), '', String(initialTotal).padStart(8), `B gzip (batas ${SIZE_LIMIT})`);
if (initialTotal > SIZE_LIMIT) throw new Error(`JS awal demo ${initialTotal} byte gzip melampaui batas ${SIZE_LIMIT} byte`);

// Dokumentasi memakai paket dist dan React production lokal. Anggaran ini
// terpisah dari demo dan tidak mengubah batas demo maupun fixture Grid.
const docs = await buildDocsSite({ root, common, distResolver });
console.log('\nJS awal dokumentasi (entry + impor statis; React production lokal)');
for (const x of docs.initial) console.log(x.file.padEnd(48), String(x.bytes).padStart(8), 'B', String(x.gzip).padStart(8), 'B gzip');
console.log('TOTAL'.padEnd(48), ''.padStart(8), '', String(docs.total).padStart(8), `B gzip (batas ${DOCS_SIZE_LIMIT}; ${docs.pageCount} halaman, ${docs.exampleCount} contoh)`);
if (docs.total > DOCS_SIZE_LIMIT) throw new Error(`JS awal dokumentasi ${docs.total} byte gzip melampaui batas ${DOCS_SIZE_LIMIT} byte`);

// Laporan artefak umum.
const rows = [];
const walkFiles = (d) => readdirSync(d).forEach((f) => { const p = join(d, f); if (statSync(p).isDirectory()) walkFiles(p); else rows.push(p); });
walkFiles('site');
['dist/deskui.esm.js', 'dist/deskui.global.min.js', 'dist/deskui.css'].forEach((f) => rows.push(f));
console.log('\nBerkas                         mentah      gzip');
rows.filter((f) => /\.(js|css)$/.test(f)).forEach((f) => {
  const b = readFileSync(f);
  console.log(f.padEnd(30), (b.length / 1024).toFixed(1).padStart(7) + ' KB', (gzipSync(b).length / 1024).toFixed(1).padStart(7) + ' KB');
});
