import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';
import { COMPONENT_EXPORTS, MODULE_EXPORTS, MODULE_SOURCE, componentSource, sourceModuleFor } from './tools/build/public-api.mjs';

const root = dirname(fileURLToPath(import.meta.url));

function deskuiSourceResolver() {
  return {
    name: 'deskui-source-resolver',
    enforce: 'pre',
    resolveId(source) {
      if (source === 'deskui') return resolve(root, 'src/index.js');
      if (!source.startsWith('deskui/')) return null;
      const subpath = source.slice('deskui/'.length);
      let file = null;
      if (subpath === 'utils') file = 'utils.js';
      else if (subpath === 'grid-utils') file = 'Grid.jsx';
      else if (MODULE_EXPORTS[subpath]) {
        const module = sourceModuleFor(MODULE_EXPORTS[subpath][0]);
        file = MODULE_SOURCE[module];
      } else if (COMPONENT_EXPORTS[subpath]) {
        file = MODULE_SOURCE[componentSource(subpath)];
      } else {
        file = `${subpath}.jsx`;
      }
      for (const candidate of [file, file.replace(/\.jsx$/, '.js')]) {
        const path = resolve(root, 'src', candidate);
        if (existsSync(path)) return path;
      }
      return null;
    },
  };
}

export default defineConfig({
  plugins: [deskuiSourceResolver()],
  test: {
    environment: 'jsdom',
    setupFiles: ['tests/setup.js'],
    include: ['tests/**/*.test.{js,jsx,ts,tsx}'],
    css: false,
    testTimeout: 10000,
    coverage: {
      provider: 'v8',
      // Semua berkas library dihitung, termasuk yang belum diimpor tes (0%).
      // Pola mencakup .ts/.tsx untuk modul yang dimigrasikan ke TypeScript.
      include: ['src/**/*.{js,jsx,ts,tsx}'],
      reporter: ['text', 'json-summary'],
      thresholds: {
        // Gerbang 0.3: cakupan baris global >= 50%.
        lines: 50,
      },
    },
  },
});
