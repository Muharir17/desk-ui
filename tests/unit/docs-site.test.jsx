import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import React from 'react';
import { render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DeskUIProvider } from '../../src/Provider.jsx';
import { loadDocPages, validateExampleLinks } from '../../tools/build/docs-data.mjs';

const root = dirname(dirname(dirname(fileURLToPath(import.meta.url))));

afterEach(() => vi.restoreAllMocks());
const exampleModules = import.meta.glob('../../docs-site/examples/**/*.jsx');
const { pages, errors: pageErrors } = await loadDocPages(root);
const linkErrors = validateExampleLinks(root, pages);

describe('documentation pages', () => {
  it('follow the page data contract', () => {
    expect(pageErrors).toEqual([]);
    expect(pages.length).toBeGreaterThan(0);
  });

  it('match example files and page references both ways', () => {
    expect(linkErrors).toEqual([]);
    expect(Object.keys(exampleModules).length).toBeGreaterThan(0);
  });
});

describe('documentation examples', () => {
  for (const [path, load] of Object.entries(exampleModules)) {
    it(`renders ${path.replace('../../docs-site/examples/', '')} without console errors`, async () => {
      const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
      const module = await load();
      const Example = module.default;
      expect(typeof Example).toBe('function');
      const { container, unmount } = render(
        <DeskUIProvider locale="en">
          <Example />
        </DeskUIProvider>,
      );
      await new Promise((resolve) => setTimeout(resolve, 0));
      expect(container.firstChild).not.toBeNull();
      expect(consoleError).not.toHaveBeenCalled();
      unmount();
    });
  }
});
