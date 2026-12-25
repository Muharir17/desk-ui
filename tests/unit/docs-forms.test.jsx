import React from 'react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import ts from 'typescript';
import { describe, it, expect, vi } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { toHaveNoViolations } from 'vitest-axe/dist/matchers.js';
import {
  COMPONENT_EXPORTS,
  MODULE_EXPORTS,
  PUBLIC_SUBPATHS,
  UTILITY_EXPORTS,
} from '../../tools/build/public-api.mjs';
import * as DeskUISrc from '../../src/index.js';
import * as DeskUIUtils from '../../src/utils.js';

import formPage from '../../docs-site/pages/form.js';
import inputPage from '../../docs-site/pages/input.js';
import choicesPage from '../../docs-site/pages/choices.js';
import comboPage from '../../docs-site/pages/combo.js';
import dateTimePage from '../../docs-site/pages/date-time.js';
import maskedInputPage from '../../docs-site/pages/masked-input.js';
import sliderPage from '../../docs-site/pages/slider.js';
import colorPickerPage from '../../docs-site/pages/color-picker.js';
import fileUploadPage from '../../docs-site/pages/file-upload.js';
import avatarPage from '../../docs-site/pages/avatar.js';

const { DeskUIProvider } = DeskUISrc;

expect.extend({ toHaveNoViolations });

const auditAxe = (container) =>
  axe(container, { rules: { 'color-contrast': { enabled: false } } });

// Resolve `deskui` and `deskui/<subpath>` inside this test against `src/` using
// the exact export map in tools/build/public-api.mjs so tests work without
// modifying vitest.config.js and even before `npm run build` produces `dist/`.
const combinedPool = { ...DeskUIUtils, ...DeskUISrc };
const subpathCache = new Map();

function resolveSubpathModule(specifier) {
  if (specifier === 'react') return { __esModule: true, default: React, ...React };
  if (specifier === 'deskui') return DeskUISrc;
  if (!specifier.startsWith('deskui/')) {
    throw new Error(`Unexpected import "${specifier}" in docs example`);
  }
  if (subpathCache.has(specifier)) return subpathCache.get(specifier);

  const sub = specifier.slice('deskui/'.length);
  const symbols =
    MODULE_EXPORTS[sub] || COMPONENT_EXPORTS[sub] || UTILITY_EXPORTS[sub];
  if (!symbols) {
    throw new Error(`Unknown DeskUI public subpath "${specifier}"`);
  }
  const ns = { __esModule: true };
  for (const sym of symbols) {
    if (!(sym in combinedPool)) {
      throw new Error(`Symbol "${sym}" missing from src pool for "${specifier}"`);
    }
    ns[sym] = combinedPool[sym];
  }
  subpathCache.set(specifier, ns);
  return ns;
}

const exampleCache = new Map();

function loadExampleComponent(slug, file) {
  const key = `${slug}/${file}`;
  if (exampleCache.has(key)) return exampleCache.get(key);

  const absPath = resolve(
    process.cwd(),
    `docs-site/examples/${slug}/${file}.jsx`,
  );
  const source = readFileSync(absPath, 'utf8');
  const compiled = ts.transpileModule(source, {
    fileName: absPath,
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
      jsx: ts.JsxEmit.React,
      jsxFactory: 'React.createElement',
      jsxFragmentFactory: 'React.Fragment',
    },
  });

  const mod = { exports: {} };
  const fn = new Function('require', 'module', 'exports', compiled.outputText);
  fn(resolveSubpathModule, mod, mod.exports);
  const Component = mod.exports.default;
  exampleCache.set(key, Component);
  return Component;
}

const PAGES = [
  ['form', formPage],
  ['input', inputPage],
  ['choices', choicesPage],
  ['combo', comboPage],
  ['date-time', dateTimePage],
  ['masked-input', maskedInputPage],
  ['slider', sliderPage],
  ['color-picker', colorPickerPage],
  ['file-upload', fileUploadPage],
  ['avatar', avatarPage],
];

const VALID_GROUPS = new Set([
  'Guides',
  'Actions',
  'Layout & windows',
  'Navigation',
  'Data',
  'Forms',
  'Feedback',
  'Utilities',
]);

const ALL_PUBLIC_SYMBOLS = new Set(Object.values(MODULE_EXPORTS).flat());

describe('docs-site form and avatar pages contract', () => {
  it('defines valid metadata, unique public symbols, and pure data page files', () => {
    const seenSymbols = new Set();
    const seenSlugs = new Set();

    for (const [slug, page] of PAGES) {
      expect(seenSlugs.has(slug)).toBe(false);
      seenSlugs.add(slug);

      const pagePath = resolve(process.cwd(), `docs-site/pages/${slug}.js`);
      const rawSource = readFileSync(pagePath, 'utf8');
      expect(rawSource).not.toMatch(/^\s*import\s/m);

      expect(typeof page.title).toBe('string');
      expect(page.title.length).toBeGreaterThan(0);
      expect(VALID_GROUPS.has(page.group)).toBe(true);
      if (slug === 'avatar') {
        expect(page.group).toBe('Feedback');
      } else {
        expect(page.group).toBe('Forms');
      }
      expect(typeof page.order).toBe('number');
      expect(typeof page.summary).toBe('string');
      expect(page.summary.length).toBeGreaterThan(10);

      expect(Array.isArray(page.symbols)).toBe(true);
      expect(page.symbols.length).toBeGreaterThan(0);
      for (const sym of page.symbols) {
        expect(ALL_PUBLIC_SYMBOLS.has(sym)).toBe(true);
        expect(seenSymbols.has(sym)).toBe(false);
        seenSymbols.add(sym);
      }

      expect(Array.isArray(page.examples)).toBe(true);
      expect(page.examples.length).toBeGreaterThan(0);
      for (const ex of page.examples) {
        expect(typeof ex.file).toBe('string');
        expect(typeof ex.title).toBe('string');
        const exPath = resolve(
          process.cwd(),
          `docs-site/examples/${slug}/${ex.file}.jsx`,
        );
        const exSource = readFileSync(exPath, 'utf8');
        expect(exSource).toMatch(/import\s+React\b/);
        for (const match of exSource.matchAll(/from\s+['"]([^'"]+)['"]/g)) {
          const spec = match[1];
          if (spec !== 'react') {
            expect(spec.startsWith('deskui/')).toBe(true);
            expect(PUBLIC_SUBPATHS).toContain(spec.slice('deskui/'.length));
          }
        }
      }
    }

    expect(seenSymbols.size).toBe(25);
  });

  it('documents every prop of every interface used by the form and avatar pages in types/index.d.ts', () => {
    const requiredInterfaces = [
      'ChoiceOption',
      'ComboOption',
      'FormProps',
      'FieldControlProps',
      'FieldProps',
      'FieldSetProps',
      'FormRowProps',
      'InputProps',
      'TextAreaProps',
      'NumberInputProps',
      'CheckboxProps',
      'SwitchProps',
      'RadioGroupProps',
      'ComboProps',
      'CalendarProps',
      'DatePickerProps',
      'MaskedInputChangeMeta',
      'MaskedInputProps',
      'CurrencyInputProps',
      'SliderBaseProps',
      'SliderSingleProps',
      'SliderRangeProps',
      'TimePickerProps',
      'ColorPickerProps',
      'MultiComboProps',
      'CheckboxGroupProps',
      'ToggleGroupProps',
      'AvatarProps',
      'UploadedFile',
      'FileUploadProps',
    ];

    const dtsPath = resolve(process.cwd(), 'types/index.d.ts');
    const program = ts.createProgram([dtsPath], {
      strict: true,
      noEmit: true,
      target: ts.ScriptTarget.ES2020,
      module: ts.ModuleKind.ESNext,
      moduleResolution: ts.ModuleResolutionKind.Bundler,
      skipLibCheck: true,
    });
    const checker = program.getTypeChecker();
    const sf = program.getSourceFile(dtsPath);
    const found = new Map();

    sf.forEachChild((node) => {
      if (ts.isInterfaceDeclaration(node)) {
        found.set(node.name.text, node);
      }
    });

    for (const ifaceName of requiredInterfaces) {
      const iface = found.get(ifaceName);
      expect(iface, `Missing interface ${ifaceName}`).toBeDefined();
      for (const member of iface.members) {
        if (ts.isPropertySignature(member) && member.name) {
          const sym = checker.getSymbolAtLocation(member.name);
          const doc = ts
            .displayPartsToString(sym?.getDocumentationComment(checker) || [])
            .trim();
          expect(
            doc.length,
            `Missing JSDoc on ${ifaceName}.${member.name.getText(sf)}`,
          ).toBeGreaterThan(0);
        }
      }
    }
  });

  for (const [slug, page] of PAGES) {
    for (const ex of page.examples) {
      it(`renders ${slug}/${ex.file} in DeskUIProvider locale="en" with no console errors or axe violations`, async () => {
        const consoleMessages = [];
        const errSpy = vi
          .spyOn(console, 'error')
          .mockImplementation((...args) => {
            consoleMessages.push(`error: ${args.map(String).join(' ')}`);
          });
        const warnSpy = vi
          .spyOn(console, 'warn')
          .mockImplementation((...args) => {
            consoleMessages.push(`warn: ${args.map(String).join(' ')}`);
          });

        try {
          const Example = loadExampleComponent(slug, ex.file);
          expect(typeof Example).toBe('function');

          const { container } = render(
            <DeskUIProvider locale="en">
              <Example />
            </DeskUIProvider>,
          );

          expect(container.firstChild).not.toBeNull();
          expect(consoleMessages).toEqual([]);
          expect(await auditAxe(container)).toHaveNoViolations();
        } finally {
          errSpy.mockRestore();
          warnSpy.mockRestore();
        }
      });
    }
  }

  it('exercises interactive validation, external submit, masked FormData, and English locale in examples', async () => {
    const user = userEvent.setup();
    const consoleErrors = [];
    const errSpy = vi
      .spyOn(console, 'error')
      .mockImplementation((...args) => consoleErrors.push(args.join(' ')));

    try {
      const ValidationExample = loadExampleComponent('form', 'validation');
      const vView = render(
        <DeskUIProvider locale="en">
          <ValidationExample />
        </DeskUIProvider>,
      );
      await user.click(vView.getByRole('button', { name: 'Save booking' }));
      expect(vView.getByText('Enter the guest name.')).toBeVisible();
      expect(await auditAxe(vView.container)).toHaveNoViolations();
      vView.unmount();

      const ExternalExample = loadExampleComponent('form', 'external-submit');
      const eView = render(
        <DeskUIProvider locale="en">
          <ExternalExample />
        </DeskUIProvider>,
      );
      await user.click(eView.getByRole('button', { name: 'Apply' }));
      expect(eView.getByText('Applied: Northwind Sandbox')).toBeVisible();
      eView.unmount();

      const MaskedExample = loadExampleComponent(
        'masked-input',
        'presets-and-formdata',
      );
      const mView = render(
        <DeskUIProvider locale="en">
          <MaskedExample />
        </DeskUIProvider>,
      );
      expect(
        mView.getByRole('textbox', { name: /Requested amount/ }),
      ).toHaveValue('1,250,000');
      await user.click(mView.getByRole('button', { name: 'Inspect FormData' }));
      expect(mView.container.querySelector('pre').textContent).toContain(
        '"nik": "1111222233334444"',
      );
      expect(mView.container.querySelector('pre').textContent).toContain(
        '"amount": "1250000"',
      );
      mView.unmount();

      const CalendarExample = loadExampleComponent('date-time', 'calendar');
      const cView = render(
        <DeskUIProvider locale="en">
          <CalendarExample />
        </DeskUIProvider>,
      );
      expect(cView.container.textContent).toContain('December 2026');
      fireEvent.click(cView.getByRole('button', { name: 'Today' }));
      cView.unmount();

      expect(consoleErrors).toEqual([]);
    } finally {
      errSpy.mockRestore();
    }
  });
});
