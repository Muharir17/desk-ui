import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';
import { COMPONENT_EXPORTS, MODULE_SOURCE, sourceModuleFor } from './tools/build/public-api.mjs';

// Contoh situs dokumentasi mengimpor 'deskui/<subpath>' seperti pemakai.
// Di tes, subpath diarahkan ke src/ sehingga tidak perlu build lebih dulu.
const deskuiSource = {
  name: 'deskui-source',
  enforce: 'pre',
  resolveId(id) {
    if (!id.startsWith('deskui/')) return null;
    const name = id.slice('deskui/'.length);
    if (name === 'utils') return fileURLToPath(new URL('./src/utils.js', import.meta.url));
    const mod = name === 'grid-utils' ? 'Grid' : COMPONENT_EXPORTS[name] ? sourceModuleFor(COMPONENT_EXPORTS[name][0]) : name;
    return MODULE_SOURCE[mod] ? fileURLToPath(new URL(`./src/${MODULE_SOURCE[mod]}`, import.meta.url)) : null;
  },
};

export default defineConfig({
  plugins: [deskuiSource],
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
