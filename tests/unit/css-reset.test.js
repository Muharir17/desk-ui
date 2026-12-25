import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('reset kontrol di deskui.css', () => {
  it('berspesifisitas nol agar warna dan ukuran huruf dari kelas komponen tetap menang', () => {
    const css = readFileSync('src/styles/deskui.css', 'utf8');
    const resets = css.match(/^.*\{[^}]*font: inherit; color: inherit;[^}]*\}/gm);
    expect(resets).toEqual([
      ':where(.dui) :where(button, input, select, textarea) { font: inherit; color: inherit; }',
    ]);
  });
});
