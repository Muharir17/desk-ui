// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { renderTablePDF, gridToPDF } from '../../src/grid-pdf.js';

const PT_PER_MM = 72 / 25.4;

const CP1252 = {
  0x80: '€', 0x82: '‚', 0x83: 'ƒ', 0x84: '„', 0x85: '…', 0x86: '†', 0x87: '‡',
  0x88: 'ˆ', 0x89: '‰', 0x8a: 'Š', 0x8b: '‹', 0x8c: 'Œ', 0x8e: 'Ž',
  0x91: '‘', 0x92: '’', 0x93: '“', 0x94: '”', 0x95: '•', 0x96: '–', 0x97: '—',
  0x98: '˜', 0x99: '™', 0x9a: 'š', 0x9b: '›', 0x9c: 'œ', 0x9e: 'ž', 0x9f: 'Ÿ',
};

function decodeWinAnsi(bytes) {
  return bytes.map((byte) => CP1252[byte] || String.fromCharCode(byte)).join('');
}

function readPdfLiteral(source, start) {
  const bytes = [];
  let i = start + 1;
  while (i < source.length) {
    const code = source.charCodeAt(i);
    if (code === 0x29) return { bytes, end: i + 1 };
    if (code !== 0x5c) {
      bytes.push(code);
      i += 1;
      continue;
    }
    i += 1;
    const escaped = source[i];
    if (escaped >= '0' && escaped <= '7') {
      let octal = escaped;
      while (octal.length < 3 && source[i + 1] >= '0' && source[i + 1] <= '7') {
        i += 1;
        octal += source[i];
      }
      bytes.push(parseInt(octal, 8) & 0xff);
    } else if (escaped === 'n') bytes.push(10);
    else if (escaped === 'r') bytes.push(13);
    else if (escaped === 't') bytes.push(9);
    else if (escaped === 'b') bytes.push(8);
    else if (escaped === 'f') bytes.push(12);
    else if (escaped === '\n' || escaped === '\r') {
      if (escaped === '\r' && source[i + 1] === '\n') i += 1;
    } else bytes.push(escaped.charCodeAt(0));
    i += 1;
  }
  return { bytes, end: i };
}

function extractTextEntries(stream, page) {
  const entries = [];
  for (const match of stream.matchAll(/BT\r?\n([\s\S]*?)ET/g)) {
    const block = match[1];
    const font = /\/(F\d+)\s+([\d.]+)\s+Tf/.exec(block);
    const position = /(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)\s+Td/.exec(block);
    if (!position) continue;
    for (let i = 0; i < block.length; i += 1) {
      if (block[i] !== '(') continue;
      const literal = readPdfLiteral(block, i);
      let rest = block.slice(literal.end).trimStart();
      if (!rest.startsWith('Tj')) {
        i = literal.end;
        continue;
      }
      entries.push({
        page,
        text: decodeWinAnsi(literal.bytes),
        x: Number(position[1]),
        y: Number(position[2]),
        font: font ? font[1] : '',
        fontSize: font ? Number(font[2]) : 0,
      });
      i = literal.end;
    }
  }
  return entries;
}

async function parsePdf(blob) {
  const pdf = Buffer.from(await blob.arrayBuffer()).toString('latin1');
  const objects = new Map();
  for (const match of pdf.matchAll(/(\d+) 0 obj\s*([\s\S]*?)endobj/g)) {
    objects.set(Number(match[1]), match[2]);
  }
  const pages = [];
  const media = [];
  for (const [id, body] of objects) {
    if (!body.startsWith('<</Type /Page\n')) continue;
    const contents = /\/Contents (\d+) 0 R/.exec(body);
    const box = /\/MediaBox \[0 0 ([\d.]+) ([\d.]+)\]/.exec(body);
    const stream = contents && objects.get(Number(contents[1]));
    const streamBody = stream && /stream\r?\n([\s\S]*?)\r?\nendstream/.exec(stream);
    pages.push(extractTextEntries(streamBody ? streamBody[1] : '', pages.length + 1));
    media.push(box ? { width: Number(box[1]), height: Number(box[2]) } : null);
    void id;
  }
  return {
    pdf,
    pages,
    media,
    texts: pages.flat(),
    text() {
      return this.texts.map((entry) => entry.text).join('\n');
    },
  };
}

function countOccurrences(haystack, needle) {
  return haystack.split(needle).length - 1;
}

function columns(defs) {
  return defs.map((def, index) => ({
    id: def.id || `c${index}`,
    width: def.width || 120,
    align: def.align || 'left',
    type: def.type || 'text',
  }));
}

function row(values, extra = {}) {
  return { kind: 'row', level: 0, cells: values.map((value) => ({ value, text: String(value ?? '') })), ...extra };
}

function table(body, columnDefs = [{ id: 'name', width: 220 }, { id: 'amount', width: 120, align: 'right', type: 'number' }], header) {
  const cols = columns(columnDefs);
  return {
    header: header || cols.map((column) => column.id.toUpperCase()),
    columns: cols,
    body,
    locale: 'en',
  };
}

async function render(tableInput, options = {}) {
  return parsePdf(await renderTablePDF(tableInput, { _compress: false, ...options }));
}

describe('renderTablePDF', () => {
  it('renders a one-page PDF with title, header, cells, and page number', async () => {
    const result = await render(table([row(['Alpha', '123'])]), {
      title: 'Sales report',
      subtitle: 'Quarterly export',
    });
    expect(result.pages).toHaveLength(1);
    for (const text of ['Sales report', 'Quarterly export', 'NAME', 'AMOUNT', 'Alpha', '123', '1 / 1']) {
      expect(result.text()).toContain(text);
    }
    expect(result.pdf).toContain('/Producer (jsPDF');
  });

  it('repeats the header and writes every short cell exactly once across pages', async () => {
    const rows = Array.from({ length: 90 }, (_, i) => row([`Row ${String(i).padStart(2, '0')}`, `${1000 + i}`]));
    const result = await render(table(rows), { pageSize: 'a4', margin: 15 });
    expect(result.pages.length).toBeGreaterThan(1);
    for (const page of result.pages) {
      expect(page.filter((entry) => entry.text === 'NAME')).toHaveLength(1);
      expect(page.filter((entry) => entry.text === 'AMOUNT')).toHaveLength(1);
    }
    const all = result.text();
    rows.forEach((_, i) => {
      const label = `Row ${String(i).padStart(2, '0')}`;
      expect(countOccurrences(all, label)).toBe(1);
    });
    expect(result.texts.filter((entry) => /^\d+ \/ \d+$/.test(entry.text))).toHaveLength(result.pages.length);
  });

  it('keeps table text inside the printable area and neighboring columns apart', async () => {
    const result = await render(table([row(['left-column', 'right-column'])]), {
      pageNumbers: false,
      margin: 12,
    });
    const media = result.media[0];
    const entries = result.pages[0].filter((entry) => entry.text !== '1 / 1');
    for (const entry of entries) {
      expect(entry.x).toBeGreaterThanOrEqual(12 * PT_PER_MM - 0.5);
      expect(entry.x).toBeLessThanOrEqual(media.width - 12 * PT_PER_MM + 0.5);
      expect(entry.y).toBeGreaterThan(12 * PT_PER_MM);
      expect(entry.y).toBeLessThan(media.height - 12 * PT_PER_MM + 3);
    }
    const left = result.pages[0].find((entry) => entry.text === 'left-column');
    const right = result.pages[0].find((entry) => entry.text === 'right-column');
    const printable = media.width - 24 * PT_PER_MM;
    expect(left.x).toBeLessThan(12 * PT_PER_MM + printable * 0.45);
    expect(right.x).toBeGreaterThan(12 * PT_PER_MM + printable * 0.45);
  });

  it('scales column widths proportionally to their CSS pixel widths', async () => {
    const input = table([row(['left', 'right'])], [
      { id: 'wide', width: 200 },
      { id: 'narrow', width: 100 },
    ], ['Wide', 'Narrow']);
    const result = await render(input, { orientation: 'portrait', margin: 12, pageNumbers: false });
    const left = result.pages[0].find((entry) => entry.text === 'left');
    const right = result.pages[0].find((entry) => entry.text === 'right');
    const printableMm = 210 - 24;
    const expectedSecondColumnXMm = 12 + printableMm * (2 / 3) + 1.35;
    expect(right.x / PT_PER_MM).toBeCloseTo(expectedSecondColumnXMm, 0);
    expect(left.x / PT_PER_MM).toBeCloseTo(13.35, 1);
  });

  it('chooses landscape automatically for wide pixel tables and honors explicit portrait', async () => {
    const wide = columns(Array.from({ length: 8 }, (_, i) => ({ id: `c${i}`, width: 150 })));
    const input = { header: wide.map((c) => c.id), columns: wide, body: [row(wide.map((_, i) => `v${i}`))] };
    const auto = await render(input);
    expect(auto.media[0].width).toBeGreaterThan(auto.media[0].height);
    const portrait = await render(input, { orientation: 'portrait' });
    expect(portrait.media[0].height).toBeGreaterThan(portrait.media[0].width);
  });

  it('keeps every wrapped line exactly once across many small pages', async () => {
    let seed = 7;
    const random = () => ((seed = (seed * 1103515245 + 12345) >>> 0) / 2 ** 32);
    const tokens = [];
    const body = [];
    for (let rowIndex = 0; rowIndex < 160; rowIndex += 1) {
      const words = [];
      const wordCount = 1 + Math.floor(random() * 35);
      for (let wordIndex = 0; wordIndex < wordCount; wordIndex += 1) {
        const token = `t${rowIndex}_${wordIndex}`;
        words.push(token);
        tokens.push(token);
      }
      body.push({
        kind: rowIndex % 29 === 0 ? 'group' : 'row',
        level: rowIndex % 3,
        cells: [{ text: words.join(' ') }, { text: `n${rowIndex}` }],
      });
    }
    const input = table(body, [
      { id: 'words', width: 180 },
      { id: 'number', width: 70, align: 'right', type: 'number' },
    ], ['Words', 'Number']);
    const result = await render(input, { pageSize: [100, 120], margin: 8, pageNumbers: false });
    const shown = new Map();
    for (const page of result.pages) {
      for (const entry of page) {
        for (const token of entry.text.split(/\s+/).filter(Boolean)) {
          shown.set(token, (shown.get(token) || 0) + 1);
        }
      }
    }
    const missing = tokens.filter((token) => !shown.has(token));
    const duplicated = tokens.filter((token) => shown.get(token) > 1);
    expect(result.pages.length).toBeGreaterThan(10);
    expect({ missing, duplicated }).toEqual({ missing: [], duplicated: [] });
  });

  it('splits too many columns over consecutive pages and repeats the first column', async () => {
    const cols = columns(Array.from({ length: 24 }, (_, i) => ({ id: `c${i}`, width: 100 })));
    const input = {
      header: cols.map((c) => c.id.toUpperCase()),
      columns: cols,
      body: [row(cols.map((_, i) => `v${i}`))],
    };
    const result = await render(input, { orientation: 'landscape', pageNumbers: false });
    expect(result.pages).toHaveLength(2);
    expect(result.pages[0].some((entry) => entry.text === 'C0')).toBe(true);
    expect(result.pages[1].some((entry) => entry.text === 'C0')).toBe(true);
    expect(result.text()).toContain('C23');
    expect(countOccurrences(result.text(), 'v23')).toBe(1);
  });

  it('continues a row taller than one page without losing wrapped words', async () => {
    const words = Array.from({ length: 360 }, (_, i) => `w${String(i).padStart(3, '0')}`);
    const input = table([
      { kind: 'row', level: 0, cells: [{ text: words.join(' '), value: '' }] },
    ], [{ id: 'only', width: 100 }], ['ONLY']);
    const result = await render(input, { pageSize: [90, 110], margin: 8, pageNumbers: false });
    expect(result.pages.length).toBeGreaterThan(1);
    const all = result.text();
    for (const word of words) expect(countOccurrences(all, word)).toBe(1);
    for (const page of result.pages) expect(page.some((entry) => entry.text === 'ONLY')).toBe(true);
  });

  it('breaks a very long word instead of clipping or dropping it', async () => {
    const longWord = 'x'.repeat(160);
    const input = table([{ kind: 'row', level: 0, cells: [{ text: longWord }] }], [{ id: 'only', width: 80 }], ['H']);
    const result = await render(input, { pageSize: [80, 100], margin: 8, pageNumbers: false });
    expect(result.text()).not.toContain(longWord);
    const pieces = result.texts.filter((entry) => /^x+$/.test(entry.text));
    expect(pieces.length).toBeGreaterThan(1);
    expect(pieces.reduce((sum, entry) => sum + entry.text.length, 0)).toBe(160);
  });

  it('keeps tabs as spaces and honors explicit newlines while wrapping', async () => {
    const input = table([{ kind: 'row', level: 0, cells: [{ text: 'alpha\tbeta\nsecond line' }] }], [{ id: 'only', width: 400 }], ['H']);
    const result = await render(input, { pageNumbers: false });
    expect(result.text()).toContain('alpha    beta');
    expect(result.text()).toContain('second line');
    const first = result.texts.find((entry) => entry.text === 'alpha    beta');
    const second = result.texts.find((entry) => entry.text === 'second line');
    expect(second.y).toBeLessThan(first.y);
  });

  it('does not leave a group heading alone at the bottom of a page', async () => {
    const body = Array.from({ length: 12 }, (_, i) => ({ kind: 'row', level: 0, cells: [{ text: `filler ${i}` }] }));
    body.push(
      { kind: 'group', level: 0, cells: [{ text: 'orphan-sensitive group' }] },
      { kind: 'row', level: 0, cells: [{ text: 'first child after group' }] },
    );
    const input = table(body, [{ id: 'only', width: 100 }], ['H']);
    const result = await render(input, { pageSize: [80, 100], margin: 8, pageNumbers: false });
    const groupPage = result.pages.findIndex((page) => page.some((entry) => entry.text === 'orphan-sensitive group'));
    expect(groupPage).toBeGreaterThanOrEqual(0);
    expect(result.pages[groupPage].some((entry) => entry.text === 'first child after group')).toBe(true);
  });

  it('styles group and total rows boldly and indents tree rows by level', async () => {
    const input = table([
      { kind: 'group', level: 0, cells: [{ text: 'Group A' }, { text: '2' }] },
      { kind: 'row', level: 2, cells: [{ text: 'Child row' }, { text: '1' }] },
      { kind: 'total', level: 0, cells: [{ text: 'Total' }, { text: '2' }] },
    ]);
    const result = await render(input, { pageNumbers: false });
    const group = result.texts.find((entry) => entry.text === 'Group A');
    const total = result.texts.find((entry) => entry.text === 'Total');
    const child = result.texts.find((entry) => entry.text === 'Child row');
    expect(group.font).toBe('F2');
    expect(total.font).toBe('F2');
    expect(child.font).toBe('F1');
    expect(child.x).toBeGreaterThan(group.x + 6.5 * PT_PER_MM);
  });

  it('omits total rows when totals is false', async () => {
    const input = table([
      row(['A', '1']),
      { kind: 'total', level: 0, cells: [{ text: 'Total row' }, { text: '1' }] },
    ]);
    expect((await render(input)).text()).toContain('Total row');
    expect((await render(input, { totals: false })).text()).not.toContain('Total row');
  });

  it('prints only the header for an empty table', async () => {
    const result = await render(table([], undefined, ['Empty head', 'Amount head']));
    expect(result.pages).toHaveLength(1);
    expect(result.text()).toContain('Empty head');
    expect(result.text()).toContain('Amount head');
    expect(result.texts.filter((entry) => !['Empty head', 'Amount head', '1 / 1'].includes(entry.text))).toHaveLength(0);
  });

  it('supports F4 and custom millimetre page sizes', async () => {
    const input = table([row(['A', '1'])]);
    const f4 = await render(input, { pageSize: 'f4', orientation: 'portrait' });
    expect(f4.media[0].width).toBeCloseTo(215 * PT_PER_MM, 0);
    expect(f4.media[0].height).toBeCloseTo(330 * PT_PER_MM, 0);
    const custom = await render(input, { pageSize: [100, 150], orientation: 'portrait' });
    expect(custom.media[0].width).toBeCloseTo(100 * PT_PER_MM, 0);
    expect(custom.media[0].height).toBeCloseTo(150 * PT_PER_MM, 0);
  });

  it('keeps WinAnsi punctuation and replaces unsupported characters once per export', async () => {
    const nbsp = '\u00a0';
    const text = `€ “q” – Rp${nbsp}1.000,00 π中😀`;
    const input = table([
      { kind: 'row', level: 0, cells: [{ text }] },
      { kind: 'row', level: 0, cells: [{ text: '中文' }] },
      { kind: 'row', level: 0, cells: [{ text: '1\u202f234' }] },
    ], [{ id: 'only', width: 400 }], ['H']);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const result = await render(input, { pageNumbers: false });
    expect(warn).toHaveBeenCalledTimes(1);
    expect(result.text()).toContain(`€ “q” – Rp${nbsp}1.000,00 ???`);
    expect(result.text()).toContain('??');
    expect(result.text()).toContain(`1${nbsp}234`);
    expect(result.text()).not.toContain('π');
    expect(result.text()).not.toContain('😀');
  });

  it('honors a custom page number label function', async () => {
    const rows = Array.from({ length: 80 }, (_, i) => row([`R${i}`, `${i}`]));
    const result = await render(table(rows), { pageNumbers: (page, pages) => `Page ${page} of ${pages}` });
    expect(result.text()).toContain(`Page 1 of ${result.pages.length}`);
    expect(result.text()).toContain(`Page ${result.pages.length} of ${result.pages.length}`);
    expect(result.text()).not.toContain('1 / ');
  });

  it('exports 5000 rows by 8 columns in a few seconds', async () => {
    const cols = columns(Array.from({ length: 8 }, (_, i) => ({
      id: `c${i}`,
      width: i === 0 ? 180 : 110,
      align: i === 2 ? 'right' : 'left',
      type: i === 2 ? 'number' : 'text',
    })));
    const body = Array.from({ length: 5000 }, (_, r) => ({
      kind: 'row',
      level: 0,
      cells: cols.map((_, i) => ({ text: i === 0 ? `Row ${r} description` : i === 2 ? String(r * 17) : `Value ${r}-${i}` })),
    }));
    const started = performance.now();
    const blob = await renderTablePDF({ header: cols.map((c) => c.id), columns: cols, body }, { orientation: 'landscape' });
    const elapsed = performance.now() - started;
    expect(blob.size).toBeGreaterThan(100000);
    expect(elapsed).toBeLessThan(8000);
  });

  it('throws a clear install error when jspdf is missing', async () => {
    const missing = Object.assign(new Error("Cannot find module 'jspdf'"), { code: 'ERR_MODULE_NOT_FOUND' });
    await expect(renderTablePDF(table([]), {
      _loadJsPDF: async () => { throw missing; },
    })).rejects.toThrow('npm install jspdf');
  });

  it('can retry an export after a failed loader attempt', async () => {
    let calls = 0;
    const loader = async () => {
      calls += 1;
      if (calls === 1) throw Object.assign(new Error("Cannot find module 'jspdf'"), { code: 'ERR_MODULE_NOT_FOUND' });
      return import('jspdf');
    };
    await expect(renderTablePDF(table([]), { _loadJsPDF: loader })).rejects.toThrow('npm install jspdf');
    const blob = await renderTablePDF(table([]), { _loadJsPDF: loader });
    expect(blob.size).toBeGreaterThan(1000);
    expect(calls).toBe(2);
  });

  const fontPaths = [
    '/System/Library/Fonts/Supplemental/Arial.ttf',
    '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',
    '/usr/share/fonts/dejavu/DejaVuSans.ttf',
  ];
  const fontPath = fontPaths.find((path) => existsSync(path));
  it.skipIf(!fontPath)('embeds a custom Unicode TTF font when supplied', async () => {
    const data = readFileSync(fontPath);
    const result = await render(table([{ kind: 'row', level: 0, cells: [{ text: 'Unicode π text' }] }]), {
      font: { name: 'DeskUITestFont', data },
      pageNumbers: false,
    });
    expect(result.pdf).toContain('/BaseFont /DeskUITestFont');
    expect(result.pdf).toContain('/FontFile2');
  });
});

describe('gridToPDF', () => {
  it('delegates data conversion to buildExportTable and returns a Blob', async () => {
    const blob = await gridToPDF({
      columns: [{ id: 'name', header: 'Name', width: 180 }],
      rows: [{ name: 'Grid row' }],
    }, { _compress: false, pageNumbers: false });
    expect(blob).toBeInstanceOf(Blob);
    const result = await parsePdf(blob);
    expect(result.text()).toContain('Name');
    expect(result.text()).toContain('Grid row');
  });

  it('reports a failed chunk download as is, not as a missing package', async () => {
    const offline = new TypeError('Failed to fetch dynamically imported module: https://app/jspdf.js');
    await expect(renderTablePDF(table([]), { _loadJsPDF: async () => { throw offline; } })).rejects.toBe(offline);
  });

  it('keeps a custom landscape size and handles a huge unbroken word quickly', async () => {
    const started = performance.now();
    const blob = await gridToPDF({ columns: [{ id: 'a', header: 'A' }], rows: [{ a: 'x'.repeat(100000) }] }, { pageSize: [200, 100] });
    expect(blob.size).toBeGreaterThan(1000);
    expect(performance.now() - started).toBeLessThan(5000);
    const wide = await render(table([]), { pageSize: [200, 100] });
    expect(wide.media[0].width).toBeGreaterThan(wide.media[0].height);
  });

  it('measures text with the real Helvetica widths', async () => {
    // Lebar AFM: W 944, i 222, Œ 1000 per 1000 em.
    const text = 'WiŒ';
    const { texts } = await render(table([row([text, ''])], [{ id: 'a', align: 'right' }, { id: 'b' }]), { pageNumbers: false, margin: 10, orientation: 'portrait' });
    const right = (10 + 190 / 2 - 1.35) * PT_PER_MM;
    expect(texts.find((e) => e.text === text).x).toBeCloseTo(right - (2.166 * 9), 0);
  });

  it('keeps the page number clear of the table with a thin bottom margin', async () => {
    const rows = Array.from({ length: 120 }, (_, i) => row([`r${i}`, i]));
    const { pages } = await render(table(rows), { margin: 0, orientation: 'portrait' });
    const label = pages[0].at(-1);
    expect(label.text).toMatch(/^1 \/ /);
    expect(Math.min(...pages[0].slice(0, -1).map((e) => e.y)) - label.y).toBeGreaterThan(label.fontSize);
  });

  it.skipIf(!existsSync('/System/Library/Fonts/Supplemental/Arial.ttf'))('keeps digits in order next to Hebrew text', async () => {
    const data = readFileSync('/System/Library/Fonts/Supplemental/Arial.ttf');
    const draw = async (text) => (await render(table([row([text, ''])]), { font: { name: 'Arial', data }, pageNumbers: false })).pdf.match(/<([0-9a-f]+)> Tj/gi);
    const digits = (await draw('123')).find((x) => x.length === 17).slice(1, 13);
    expect((await draw('\u05e9\u05dc\u05d5\u05dd 123')).join('')).toContain(digits);
  });

  it('indents the tree column, not always the first one', async () => {
    const input = { ...table([row(['a0', 'b0']), row(['a1', 'b1'], { level: 2 })], [{ id: 'a' }, { id: 'b' }]), treeColumn: 'b' };
    const { texts } = await render(input);
    const x = (t) => texts.find((e) => e.text === t).x;
    expect(x('a1')).toBeCloseTo(x('a0'), 1);
    expect(x('b1')).toBeGreaterThan(x('b0') + 10);
  });
});
