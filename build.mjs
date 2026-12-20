// Build: node build.mjs
//  dist/deskui.esm.js          paket ESM (tree-shakable; react = peer dependency)
//  dist/deskui.global(.min).js skrip global window.DeskUI (butuh React UMD)
//  dist/deskui.css             CSS tanpa Tailwind
//  site/                       demo: ESM + code splitting + minify, Tailwind v4 terkompilasi
import { build } from 'esbuild';
import { execSync } from 'node:child_process';
import { mkdirSync, copyFileSync, rmSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { join } from 'node:path';

const globals = { react: 'React', 'react-dom': 'ReactDOM', 'react-dom/client': 'ReactDOM' };
const globalPlugin = {
  name: 'globals',
  setup(b) {
    b.onResolve({ filter: /^(react|react-dom|react-dom\/client)$/ }, (a) => ({ path: a.path, namespace: 'g' }));
    b.onLoad({ filter: /.*/, namespace: 'g' }, (a) => ({ contents: `module.exports = window.${globals[a.path]};` }));
  },
};
const common = { bundle: true, jsx: 'transform', jsxFactory: 'React.createElement', jsxFragment: 'React.Fragment', target: 'es2020', legalComments: 'none', logLevel: 'warning' };

rmSync('site', { recursive: true, force: true });
mkdirSync('dist', { recursive: true });
mkdirSync('site', { recursive: true });

// Paket
await build({ ...common, entryPoints: ['src/index.js'], format: 'esm', outfile: 'dist/deskui.esm.js', external: ['react', 'react-dom'] });
await build({ ...common, entryPoints: ['src/index.js'], format: 'iife', globalName: 'DeskUI', outfile: 'dist/deskui.global.js', plugins: [globalPlugin] });
await build({ ...common, entryPoints: ['src/index.js'], format: 'iife', globalName: 'DeskUI', outfile: 'dist/deskui.global.min.js', minify: true, plugins: [globalPlugin] });
copyFileSync('src/styles/deskui.css', 'dist/deskui.css');

// Demo: setiap modul jadi chunk terpisah, library ikut di-tree-shake
await build({
  ...common, entryPoints: ['demo/main.jsx'], format: 'esm', splitting: true, outdir: 'site/js', minify: true,
  chunkNames: 'chunk-[hash]', alias: { deskui: './src' }, resolveExtensions: ['.jsx', '.js'], plugins: [globalPlugin],
});
execSync('npx @tailwindcss/cli -i demo/demo.css -o site/app.css --minify', { stdio: 'pipe' });
copyFileSync('demo/index.html', 'site/index.html');

// Laporan ukuran
const rows = [];
const walk = (d) => readdirSync(d).forEach((f) => { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else rows.push(p); });
walk('site'); ['dist/deskui.esm.js', 'dist/deskui.global.min.js', 'dist/deskui.css'].forEach((f) => rows.push(f));
console.log('\nBerkas                         mentah      gzip');
rows.filter((f) => /\.(js|css)$/.test(f)).forEach((f) => {
  const b = readFileSync(f);
  console.log(f.padEnd(30), (b.length / 1024).toFixed(1).padStart(7) + ' KB', (gzipSync(b).length / 1024).toFixed(1).padStart(7) + ' KB');
});
