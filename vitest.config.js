import { defineConfig } from 'vitest/config';

export default defineConfig({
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
