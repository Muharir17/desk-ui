import { build } from 'esbuild';
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { loadDocPages, sortDocPages, validateExampleLinks, listExampleFiles } from './docs-data.mjs';
import { docsTypeFiles, extractDocsTypes } from './docs-props.mjs';
import { MODULE_EXPORTS } from './public-api.mjs';

export const DOCS_SIZE_LIMIT = 61_440;

const json = (value) => JSON.stringify(value);

function propNamesFor(page, metadata) {
  const names = new Set();
  for (const symbol of page.symbols) {
    for (const prop of metadata.symbols[symbol]?.props ?? []) names.add(prop.name);
  }
  for (const type of page.types ?? []) {
    for (const prop of metadata.types[type]?.props ?? []) names.add(prop.name);
  }
  return [...names].sort();
}

function registrySource(pages) {
  const rows = pages.map((page) => {
    const examples = Object.fromEntries(page.examples.map((example) => [
      example.file,
      `() => import(${json(`virtual:docs-example/${page.slug}/${example.file}`)})`,
    ]));
    const exampleCode = Object.entries(examples).map(([file, loader]) => `${json(file)}: ${loader}`).join(', ');
    return `{
      slug: ${json(page.slug)}, title: ${json(page.title)}, group: ${json(page.group)}, order: ${page.order},
      load: () => import(${json(`./docs-site/pages/${page.slug}.js`)}),
      examples: { ${exampleCode} },
    }`;
  });
  return `export const pages = [\n${rows.join(',\n')}\n];\nexport const loadProps = () => import('virtual:docs-props');\nexport const loadSearch = () => import('virtual:docs-search');\n`;
}

function searchSource(pages, metadata) {
  const rows = pages.map((page) => ({
    slug: page.slug,
    title: page.title,
    group: page.group,
    summary: page.summary,
    symbols: [...page.symbols, ...(page.types ?? [])],
    propNames: propNamesFor(page, metadata),
  }));
  return `export default ${JSON.stringify(rows)};\n`;
}

function docsVirtualPlugin(registry, search, exampleSources, metadata) {
  const namespace = 'deskui-docs-generated';
  return {
    name: 'deskui-docs-generated',
    setup(api) {
      api.onResolve({ filter: /^virtual:docs-registry$/ }, () => ({ path: 'virtual:docs-registry', namespace }));
      api.onResolve({ filter: /^virtual:docs-props$/ }, () => ({ path: 'virtual:docs-props', namespace }));
      api.onResolve({ filter: /^virtual:docs-search$/ }, () => ({ path: 'virtual:docs-search', namespace }));
      api.onResolve({ filter: /^virtual:docs-example\/[a-z0-9-]+\/[a-z0-9-]+$/ }, (args) => ({ path: args.path, namespace }));
      api.onLoad({ filter: /.*/, namespace }, (args) => {
        if (args.path === 'virtual:docs-registry') return { contents: registry, loader: 'js', resolveDir: process.cwd() };
        if (args.path === 'virtual:docs-props') return { contents: `export default ${JSON.stringify(metadata)};\n`, loader: 'js', resolveDir: process.cwd() };
        if (args.path === 'virtual:docs-search') return { contents: search, loader: 'js', resolveDir: process.cwd() };
        const key = args.path.replace('virtual:docs-example/', '');
        const source = exampleSources.get(key);
        if (source == null) return { errors: [{ text: `contoh tidak dikenal: ${key}` }] };
        return {
          contents: `export { default } from './docs-site/examples/${key}.jsx';\nexport const source = ${JSON.stringify(source)};\n`,
          loader: 'js',
          resolveDir: process.cwd(),
        };
      });
    },
  };
}

function initialJsReport(metafile, pattern) {
  const outputs = metafile.outputs;
  const entry = Object.keys(outputs).find((file) => pattern.test(file));
  if (!entry) throw new Error('entry dokumentasi tidak ditemukan di metafile');
  const seen = new Set();
  const visit = (out) => {
    if (seen.has(out)) return;
    seen.add(out);
    for (const imported of outputs[out].imports || []) {
      if (imported.path in outputs && imported.kind !== 'dynamic-import') visit(imported.path);
    }
  };
  visit(entry);
  return [...seen].sort().map((out) => {
    const bytes = readFileSync(out);
    return { file: out, bytes: bytes.length, gzip: gzipSync(bytes).length };
  });
}

export async function buildDocsSite({ root, common, distResolver }) {
  const outDir = join(root, 'site/docs');
  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(join(outDir, 'js'), { recursive: true });

  const { pages: loaded, errors } = await loadDocPages(root);
  errors.push(...validateExampleLinks(root, loaded));
  if (errors.length) throw new Error(`dokumentasi tidak valid:\n${errors.join('\n')}`);
  const pages = sortDocPages(loaded);

  const publicSymbols = Object.values(MODULE_EXPORTS).flat();
  const typeNames = [...new Set(pages.flatMap((page) => page.types ?? []))];
  const metadata = extractDocsTypes(docsTypeFiles(root), publicSymbols, typeNames);

  const exampleSources = new Map();
  for (const page of pages) {
    for (const file of listExampleFiles(root, page.slug)) {
      exampleSources.set(`${page.slug}/${file}`, readFileSync(join(root, 'docs-site/examples', page.slug, `${file}.jsx`), 'utf8'));
    }
  }

  const registry = registrySource(pages);
  const plugin = docsVirtualPlugin(registry, searchSource(pages, metadata), exampleSources, metadata);
  const result = await build({
    ...common,
    entryPoints: [join(root, 'docs-site/main.jsx')],
    bundle: true,
    format: 'esm',
    splitting: true,
    outdir: join(outDir, 'js'),
    minify: true,
    chunkNames: 'chunk-[hash]',
    resolveExtensions: ['.jsx', '.js'],
    plugins: [distResolver, plugin],
    metafile: true,
    define: { 'process.env.NODE_ENV': '"production"' },
  });

  const npx = process.platform === 'win32' ? 'npx.cmd' : 'npx';
  execFileSync(npx, ['@tailwindcss/cli', '-i', join(root, 'docs-site/styles.css'), '-o', join(outDir, 'app.css'), '--minify'], { cwd: root, stdio: 'pipe' });
  copyFileSync(join(root, 'docs-site/index.html'), join(outDir, 'index.html'));

  const initial = initialJsReport(result.metafile, /site[\\/]docs[\\/]js[\\/]main\.js$/);
  const total = initial.reduce((sum, file) => sum + file.gzip, 0);
  return { initial, total, pageCount: pages.length, exampleCount: exampleSources.size };
}
