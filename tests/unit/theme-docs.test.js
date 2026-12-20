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
