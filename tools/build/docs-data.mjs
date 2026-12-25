import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { pathToFileURL } from 'node:url';

export const PAGE_GROUPS = ['Guides', 'Actions', 'Layout & windows', 'Navigation', 'Data', 'Forms', 'Feedback', 'Utilities'];
const DATA_KEYS = new Set(['title', 'group', 'order', 'summary', 'symbols', 'types', 'examples', 'keyboard', 'notes']);
const EXAMPLE_KEYS = new Set(['file', 'title', 'description', 'height']);
const KEYBOARD_KEYS = new Set(['keys', 'action']);
const NOTE_KEYS = new Set(['title', 'body', 'code']);
const FILE_NAME = /^[a-z0-9][a-z0-9-]*$/;

function maskStringsAndComments(source) {
  const chars = [...source];
  let state = null;
  for (let i = 0; i < chars.length; i += 1) {
    const ch = chars[i];
    const next = chars[i + 1];
    if (!state) {
      if (ch === "'" || ch === '"' || ch === '`') state = ch;
      else if (ch === '/' && next === '/') state = 'line';
      else if (ch === '/' && next === '*') state = 'block';
      else continue;
      if (state === 'line' || state === 'block') chars[i] = ' ';
      else chars[i] = ' ';
    } else if (state === 'line') {
      if (ch === '\n') state = null;
      else chars[i] = ' ';
    } else if (state === 'block') {
      if (ch !== '\n') chars[i] = ' ';
      if (ch === '*' && next === '/') {
        chars[i + 1] = ' ';
        i += 1;
        state = null;
      }
    } else {
      if (ch !== '\n') chars[i] = ' ';
      if (ch === '\\') {
        if (next !== '\n') chars[i + 1] = ' ';
        i += 1;
      } else if (ch === state) {
        state = null;
      }
    }
  }
  return chars.join('');
}

function typeOf(value) {
  return Array.isArray(value) ? 'array' : typeof value;
}

function fail(errors, file, message) {
  errors.push(`${file}: ${message}`);
}

function checkNoExtraKeys(errors, file, object, allowed, label) {
  for (const key of Object.keys(object)) {
    if (!allowed.has(key)) fail(errors, file, `${label} memakai kunci tidak dikenal "${key}"`);
  }
}

export function validatePageData(page, slug, source = '') {
  const file = `docs-site/pages/${slug}.js`;
  const errors = [];
  if (!page || typeOf(page) !== 'object') {
    return [`${file}: default export harus berupa objek data`];
  }
  checkNoExtraKeys(errors, file, page, DATA_KEYS, 'halaman');
  if (typeof page.title !== 'string' || !page.title.trim()) fail(errors, file, 'title wajib berupa string tidak kosong');
  if (!PAGE_GROUPS.includes(page.group)) fail(errors, file, `group harus salah satu dari: ${PAGE_GROUPS.join(', ')}`);
  if (!Number.isFinite(page.order)) fail(errors, file, 'order wajib berupa angka');
  if (typeof page.summary !== 'string' || !page.summary.trim()) fail(errors, file, 'summary wajib berupa string tidak kosong');
  if (!Array.isArray(page.symbols) || page.symbols.some((x) => typeof x !== 'string' || !x.trim())) {
    fail(errors, file, 'symbols wajib berupa array string');
  } else if (new Set(page.symbols).size !== page.symbols.length) {
    fail(errors, file, 'symbols tidak boleh berisi duplikat');
  }
  if (page.types !== undefined && (!Array.isArray(page.types) || page.types.some((x) => typeof x !== 'string' || !x.trim()))) {
    fail(errors, file, 'types wajib berupa array string');
  }
  if (!Array.isArray(page.examples)) {
    fail(errors, file, 'examples wajib berupa array');
  } else {
    const seen = new Set();
    page.examples.forEach((example, index) => {
      const label = `examples[${index}]`;
      if (!example || typeOf(example) !== 'object') {
        fail(errors, file, `${label} harus berupa objek`);
        return;
      }
      checkNoExtraKeys(errors, file, example, EXAMPLE_KEYS, label);
      if (typeof example.file !== 'string' || !FILE_NAME.test(example.file)) fail(errors, file, `${label}.file wajib slug huruf kecil`);
      if (seen.has(example.file)) fail(errors, file, `${label}.file duplikat "${example.file}"`);
      seen.add(example.file);
      if (typeof example.title !== 'string' || !example.title.trim()) fail(errors, file, `${label}.title wajib berupa string tidak kosong`);
      if (example.description !== undefined && typeof example.description !== 'string') fail(errors, file, `${label}.description harus string`);
      if (example.height !== undefined && (!Number.isFinite(example.height) || example.height <= 0)) fail(errors, file, `${label}.height harus angka positif`);
    });
  }
  if (page.keyboard !== undefined) {
    if (!Array.isArray(page.keyboard)) fail(errors, file, 'keyboard harus array');
    else page.keyboard.forEach((entry, index) => {
      const label = `keyboard[${index}]`;
      if (!entry || typeOf(entry) !== 'object') {
        fail(errors, file, `${label} harus objek`);
        return;
      }
      checkNoExtraKeys(errors, file, entry, KEYBOARD_KEYS, label);
      if (typeof entry.keys !== 'string' || !entry.keys.trim()) fail(errors, file, `${label}.keys wajib string`);
      if (typeof entry.action !== 'string' || !entry.action.trim()) fail(errors, file, `${label}.action wajib string`);
    });
  }
  if (page.notes !== undefined) {
    if (!Array.isArray(page.notes)) fail(errors, file, 'notes harus array');
    else page.notes.forEach((entry, index) => {
      const label = `notes[${index}]`;
      if (!entry || typeOf(entry) !== 'object') {
        fail(errors, file, `${label} harus objek`);
        return;
      }
      checkNoExtraKeys(errors, file, entry, NOTE_KEYS, label);
      if (typeof entry.title !== 'string' || !entry.title.trim()) fail(errors, file, `${label}.title wajib string`);
      if (typeof entry.body !== 'string' || !entry.body.trim()) fail(errors, file, `${label}.body wajib string`);
      if (entry.code !== undefined && typeof entry.code !== 'string') fail(errors, file, `${label}.code harus string`);
    });
  }
  const code = maskStringsAndComments(source);
  if (/^\s*import\s/m.test(code)) fail(errors, file, 'berkas halaman tidak boleh memakai import');
  if (/^\s*export\s+\{[^}]+\}\s*;?\s*$/m.test(code)) fail(errors, file, 'berkas halaman hanya boleh memakai default export');
  if (/=>\s*\(?\s*<|return\s*\(?\s*</.test(code)) fail(errors, file, 'berkas halaman tidak boleh memuat JSX');
  return errors;
}

export function listPageFiles(pagesDir) {
  if (!existsSync(pagesDir)) return [];
  return readdirSync(pagesDir).filter((file) => file.endsWith('.js')).sort();
}

export async function loadDocPages(root) {
  const pagesDir = join(root, 'docs-site/pages');
  const pages = [];
  const errors = [];
  const seen = new Set();
  for (const file of listPageFiles(pagesDir)) {
    const slug = basename(file, '.js');
    const path = join(pagesDir, file);
    const source = readFileSync(path, 'utf8');
    if (!FILE_NAME.test(slug)) errors.push(`${path}: nama berkas harus slug huruf kecil`);
    if (seen.has(slug)) errors.push(`${path}: slug duplikat`);
    seen.add(slug);
    try {
      const module = await import(pathToFileURL(path).href);
      errors.push(...validatePageData(module.default, slug, source).map((x) => x.replace(`docs-site/pages/${slug}.js`, path)));
      pages.push({ ...module.default, slug });
    } catch (error) {
      errors.push(`${path}: gagal dimuat: ${error.message}`);
    }
  }
  return { pages, errors };
}

export function listExampleFiles(root, slug) {
  const dir = join(root, 'docs-site/examples', slug);
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((file) => file.endsWith('.jsx')).map((file) => basename(file, '.jsx')).sort();
}

export function validateExampleLinks(root, pages) {
  const errors = [];
  const bySlug = new Map(pages.map((page) => [page.slug, page]));
  for (const page of pages) {
    const disk = new Set(listExampleFiles(root, page.slug));
    const refs = new Set(page.examples.map((example) => example.file));
    for (const file of refs) {
      if (!disk.has(file)) errors.push(`docs-site/pages/${page.slug}.js: contoh "${file}" tidak mempunyai docs-site/examples/${page.slug}/${file}.jsx`);
    }
    for (const file of disk) {
      if (!refs.has(file)) errors.push(`docs-site/examples/${page.slug}/${file}.jsx: tidak dirujuk oleh docs-site/pages/${page.slug}.js`);
    }
  }
  const examplesRoot = join(root, 'docs-site/examples');
  if (existsSync(examplesRoot)) {
    for (const slug of readdirSync(examplesRoot)) {
      if (!bySlug.has(slug)) errors.push(`docs-site/examples/${slug}: tidak ada halaman dengan slug yang sama`);
    }
  }
  return errors;
}

export function sortDocPages(pages) {
  return [...pages].sort((a, b) => {
    const group = PAGE_GROUPS.indexOf(a.group) - PAGE_GROUPS.indexOf(b.group);
    return group || a.order - b.order || a.title.localeCompare(b.title);
  });
}
