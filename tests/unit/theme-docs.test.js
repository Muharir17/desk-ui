// @vitest-environment node
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

it('documents every DeskUI CSS token and every Tailwind theme variant', () => {
  const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
  const css = read('../../src/styles/deskui.css');
  const tailwind = read('../../src/styles/tailwind.css');
  const docs = read('../../docs/Tema.md');
  const declaredTokens = new Set(Array.from(css.matchAll(/(--dui-[a-z0-9-]+)\s*:/g), ([, token]) => token));
  const documentedTokens = new Set(Array.from(docs.matchAll(/--dui-[a-z0-9-]+/g), ([token]) => token));
  const variants = Array.from(tailwind.matchAll(/@custom-variant\s+(theme-[a-z-]+)/g), ([, variant]) => variant);

  expect([...declaredTokens].filter((token) => !documentedTokens.has(token))).toEqual([]);
  expect(variants.filter((variant) => !docs.includes(`${variant}:`))).toEqual([]);
});

function luminance(hex) {
  const rgb = hex.slice(1).match(/../g).map((channel) => {
    const value = parseInt(channel, 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}

it('keeps high-contrast text, control borders, selection and focus distinguishable', () => {
  const css = readFileSync(new URL('../../src/styles/deskui.css', import.meta.url), 'utf8');
  const palette = [...css.matchAll(/\.dui-theme-high-contrast\s*{([^}]+)}/g)].map(([, rules]) => rules).join('\n');
  const colors = Object.fromEntries(Array.from(palette.matchAll(/--dui-([a-z0-9-]+):\s*(#[0-9a-f]{6})\b/g), ([, token, color]) => [token, color]));
  const pairs = [
    ['text', 'bg', 7], ['text', 'surface', 7], ['muted', 'surface-2', 7],
    ['selected-text', 'selected', 7], ['on-accent', 'accent', 7],
    ['on-accent', 'accent-2', 7], ['danger', 'surface', 7], ['ok', 'surface', 7],
    ['border', 'bg', 3], ['input-border', 'input-bg', 3],
    ['focus', 'surface', 3], ['focus', 'selected', 3], ['accent', 'selected', 3],
  ];
  for (const [foreground, background, minimum] of pairs) {
    const light = luminance(colors[foreground]);
    const dark = luminance(colors[background]);
    const ratio = (Math.max(light, dark) + 0.05) / (Math.min(light, dark) + 0.05);
    expect(ratio, `${foreground} on ${background}`).toBeGreaterThanOrEqual(minimum);
  }
});
