import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync('src/styles/deskui.css', 'utf8');
const tokensOf = (selector) => {
  const start = css.indexOf(`\n${selector} {`);
  expect(start, selector).toBeGreaterThan(-1);
  const block = css.slice(start, css.indexOf('\n}', start));
  return Object.fromEntries([...block.matchAll(/(--dui-[\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
};
const luminance = (hex) => [1, 3, 5]
  .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const base = tokensOf('.dui');
const themes = ['flat', 'flat-dark', 'classic', 'mac', 'high-contrast'];
const palette = (theme) => (theme === 'flat' ? base : { ...base, ...tokensOf(`.dui-theme-${theme}`) });

describe('kontras teks tema (WCAG 2.2 AA, 4,5:1)', () => {
  it.each(themes)('%s: teks di atas aksen, hover aksen, seleksi, dan tombol bahaya', (theme) => {
    const t = palette(theme);
    const selectedText = t['--dui-selected-text'] === 'inherit' ? t['--dui-text'] : t['--dui-selected-text'];
    const pairs = [
      [t['--dui-on-accent'], t['--dui-accent']],
      [t['--dui-on-accent'], t['--dui-accent-2']],
      [selectedText, t['--dui-selected']],
      ['#ffffff', t['--dui-danger']],
      [t['--dui-danger-text'].startsWith('initial') ? t['--dui-danger'] : t['--dui-danger-text'], t['--dui-surface']],
      [t['--dui-text'], t['--dui-surface']],
      [t['--dui-muted'], t['--dui-surface']],
      [t['--dui-muted'], t['--dui-surface-2']],
      // Latar classic adalah warna desktop; teks sekunder selalu di atas permukaan.
      ...(theme === 'classic' ? [] : [[t['--dui-muted'], t['--dui-bg']], [t['--dui-text'], t['--dui-bg']]]),
    ];
    for (const [text, background] of pairs) {
      expect(contrast(text, background), `${text} di atas ${background}`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('gradasi tombol primary mac tetap terbaca di kedua ujungnya', () => {
    const [, from, to] = css.match(/\.dui-theme-mac \.dui-btn-primary \{ background: linear-gradient\((#\w{6}), (#\w{6})\)/);
    const { '--dui-on-accent': text } = palette('mac');
    expect(contrast(text, from)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(text, to)).toBeGreaterThanOrEqual(4.5);
  });
});
