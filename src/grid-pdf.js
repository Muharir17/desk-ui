import { buildExportTable } from './grid-export.js';

const PT_TO_MM = 25.4 / 72;
const PX_TO_MM = 25.4 / 96;
const DEFAULT_MARGIN = 12;
const DEFAULT_FONT_SIZE = 9;
const HEADER_FILL = [232, 235, 239];
const BAND_FILL = [246, 247, 249];
const BORDER_COLOR = 176;
const TEXT_COLOR = 35;
const MUTED_TEXT = 90;
const WIDTH_CACHE_LIMIT = 8000;
const WIDTH_CACHE_TEXT_LIMIT = 512;
const YIELD_INTERVAL = 120;

let jsPdfPromise;

function missingDependencyError(cause) {
  return new Error('PDF export requires the optional peer dependency "jspdf". Run `npm install jspdf`.', { cause });
}

function moduleLooksMissing(error) {
  const message = String(error && error.message ? error.message : error);
  // Gagal unduh chunk (jaringan putus, versi baru di-deploy) bukan berarti jspdf belum dipasang.
  return /Cannot find (?:module|package)|Failed to resolve module specifier/i.test(message) && message.includes('jspdf');
}

function normalizeJsPdfModule(mod) {
  const jsPDF = mod && (mod.jsPDF || (mod.default && mod.default.jsPDF) || mod.default);
  if (typeof jsPDF !== 'function') throw missingDependencyError();
  return jsPDF;
}

async function importJsPdf() {
  return normalizeJsPdfModule(await import('jspdf'));
}

function loadJsPDF(loader) {
  if (loader) {
    return Promise.resolve()
      .then(loader)
      .then(normalizeJsPdfModule, (error) => {
        throw moduleLooksMissing(error) ? missingDependencyError(error) : error;
      });
  }
  if (!jsPdfPromise) {
    jsPdfPromise = importJsPdf().catch((error) => {
      // Kegagalan tidak disimpan: pemasangan jspdf setelah itu harus bisa dicoba ulang.
      jsPdfPromise = null;
      throw moduleLooksMissing(error) ? missingDependencyError(error) : error;
    });
  }
  return jsPdfPromise;
}

const PAGE_SIZES = {
  a4: [210, 297],
  letter: [215.9, 279.4],
  legal: [215.9, 355.6],
  f4: [215, 330],
};

function positiveNumber(value, fallback, name) {
  const n = value == null ? fallback : Number(value);
  if (!Number.isFinite(n) || n <= 0) throw new Error(`${name} must be a positive number.`);
  return n;
}

function resolvePageSize(pageSize) {
  if (Array.isArray(pageSize)) {
    if (pageSize.length !== 2 || !pageSize.every((n) => Number.isFinite(Number(n)) && Number(n) > 0)) {
      throw new Error('pageSize must be a known paper name or [widthMm, heightMm].');
    }
    return [Number(pageSize[0]), Number(pageSize[1])];
  }
  const key = String(pageSize || 'a4').toLowerCase();
  const size = PAGE_SIZES[key];
  if (!size) throw new Error('pageSize must be "a4", "letter", "legal", "f4", or [widthMm, heightMm].');
  return [...size];
}

function resolveMargins(margin) {
  if (margin == null) {
    return { top: DEFAULT_MARGIN, right: DEFAULT_MARGIN, bottom: DEFAULT_MARGIN, left: DEFAULT_MARGIN };
  }
  const read = (value, name) => {
    const n = Number(value);
    if (!Number.isFinite(n) || n < 0) throw new Error(`margin.${name} must be a non-negative number.`);
    return n;
  };
  if (typeof margin === 'object') {
    const base = margin.all == null ? DEFAULT_MARGIN : read(margin.all, 'all');
    return {
      top: margin.top == null ? base : read(margin.top, 'top'),
      right: margin.right == null ? base : read(margin.right, 'right'),
      bottom: margin.bottom == null ? base : read(margin.bottom, 'bottom'),
      left: margin.left == null ? base : read(margin.left, 'left'),
    };
  }
  const all = read(margin, 'all');
  return { top: all, right: all, bottom: all, left: all };
}

// WinAnsi: Latin-1 ditambah tanda baca CP1252 pada rentang 0x80-0x9f.
const WINANSI_EXTRA = new Set([
  0x20ac, 0x201a, 0x0192, 0x201e, 0x2026, 0x2020, 0x2021, 0x02c6,
  0x2030, 0x0160, 0x2039, 0x0152, 0x017d, 0x2018, 0x2019, 0x201c,
  0x201d, 0x2022, 0x2013, 0x2014, 0x02dc, 0x2122, 0x0161, 0x203a,
  0x0153, 0x017e, 0x0178,
]);

function supportedWinAnsi(ch) {
  const cp = ch.codePointAt(0);
  return (cp >= 0x20 && cp <= 0x7e) || (cp >= 0xa0 && cp <= 0xff) || WINANSI_EXTRA.has(cp);
}

function makeTextSanitizer(useCustomFont) {
  let warned = false;
  let replaced = false;
  return function sanitize(value) {
    let text = String(value ?? '')
      .replace(/\r\n?/g, '\n')
      .replace(/\t/g, '    ')
      // Intl memakai narrow NBSP pada sebagian locale; NBSP biasa tetap WinAnsi.
      .replace(/\u202f/g, '\u00a0')
      .replace(/[\v\f]/g, '\n');
    if (useCustomFont) return text;
    let out = '';
    for (const ch of text) {
      if (ch === '\n' || supportedWinAnsi(ch)) out += ch;
      else {
        out += '?';
        replaced = true;
      }
    }
    if (replaced && !warned) {
      warned = true;
      console.warn('PDF export replaced characters unsupported by the built-in Helvetica font with "?". Pass the `font` option with a Unicode TTF to keep them.');
    }
    return out;
  };
}

function toBase64(data) {
  if (typeof data === 'string') {
    const comma = data.indexOf(',');
    const raw = data.startsWith('data:') && comma >= 0 ? data.slice(comma + 1) : data;
    return raw.replace(/\s+/g, '');
  }
  const bytes = data instanceof Uint8Array
    ? data
    : data instanceof ArrayBuffer
      ? new Uint8Array(data)
      : null;
  if (!bytes) throw new Error('font.data must be an ArrayBuffer, Uint8Array, or base64 string.');
  if (typeof Buffer !== 'undefined') return Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength).toString('base64');
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary);
}

function installFont(doc, fontOption) {
  if (!fontOption) {
    return { name: 'helvetica', bold: true, custom: false };
  }
  const name = typeof fontOption.name === 'string' && fontOption.name.trim();
  if (!name) throw new Error('font.name must be a non-empty string.');
  if (!fontOption.data) throw new Error('font.data is required when a custom font is used.');
  const safe = name.replace(/[^A-Za-z0-9_-]/g, '_');
  const normalFile = `${safe}-normal.ttf`;
  doc.addFileToVFS(normalFile, toBase64(fontOption.data));
  doc.addFont(normalFile, name, 'normal');
  let bold = false;
  if (fontOption.boldData) {
    const boldFile = `${safe}-bold.ttf`;
    doc.addFileToVFS(boldFile, toBase64(fontOption.boldData));
    doc.addFont(boldFile, name, 'bold');
    bold = true;
  }
  return { name, bold, custom: true };
}

function boundedSet(cache, key, value) {
  if (cache.has(key)) cache.delete(key);
  cache.set(key, value);
  if (cache.size > WIDTH_CACHE_LIMIT) {
    const remove = cache.size - WIDTH_CACHE_LIMIT;
    const it = cache.keys();
    for (let i = 0; i < remove; i += 1) cache.delete(it.next().value);
  }
}

// Lebar karakter Helvetica (per 1000 em) untuk WinAnsi; yang tidak tercantum 556.
// Tabel bawaan jsPDF dibulatkan dan tidak lengkap sehingga teks bisa terpotong di tepi sel.
const widthTable = (groups) => new Map(Object.entries(groups).flatMap(([width, chars]) => Array.from(chars, (ch) => [ch, Number(width)])));
const HELVETICA = widthTable({
  191: '\'',
  222: 'ijl‚‘’',
  260: '|¦',
  278: ' !,./:;I[\\]ft\u00a0·ÌÍÎÏìíîï',
  333: '()-`r¡¨\u00ad¯²³´¸¹„ˆ‹“”˜›',
  334: '{}',
  350: '•',
  355: '"',
  365: 'º',
  370: 'ª',
  389: '*',
  400: '°',
  469: '^',
  500: 'Jcksvxyzçýÿšž',
  537: '¶',
  584: '+<=>~¬±×÷',
  611: 'FTZ¿ßøŽ',
  667: '&ABEKPSVXYÀÁÂÃÄÅÈÉÊËÝÞŠŸ',
  722: 'CDHNRUwÇÐÑÙÚÛÜ',
  737: '©®',
  778: 'GOQÒÓÔÕÖØ',
  833: 'Mm',
  834: '¼½¾',
  889: '%æ',
  944: 'Wœ',
  1000: 'Æ…‰Œ—™',
  1015: '@',
});
const HELVETICA_BOLD = widthTable({
  238: '\'',
  278: ' ,./I\\ijl\u00a0·ÌÍÎÏìíîï‚‘’',
  280: '|¦',
  333: '!()-:;[]`ft¡¨\u00ad¯²³´¸¹ˆ‹˜›',
  350: '•',
  365: 'º',
  370: 'ª',
  389: '*r{}',
  400: '°',
  474: '"',
  500: 'z„“”ž',
  584: '+<=>^~¬±×÷',
  611: '?FLTZbdghnopquµ¿ßðñòóôõöøùúûüþŽ',
  667: 'EPSVXYÈÉÊËÝÞŠŸ',
  722: '&ABCDHKNRUÀÁÂÃÄÅÇÐÑÙÚÛÜ',
  737: '©®',
  778: 'GOQwÒÓÔÕÖØ',
  833: 'M',
  834: '¼½¾',
  889: '%mæ',
  944: 'Wœ',
  975: '@',
  1000: 'Æ…‰Œ—™',
});

function createMeasurer(doc, font) {
  const cache = new Map();
  const select = (bold, size) => {
    doc.setFont(font.name, bold && font.bold ? 'bold' : 'normal');
    doc.setFontSize(size);
  };
  return function measure(text, bold = false, size = DEFAULT_FONT_SIZE) {
    if (!text) return 0;
    if (!font.custom) {
      const table = bold ? HELVETICA_BOLD : HELVETICA;
      let units = 0;
      for (const ch of text) units += table.get(ch) ?? 556;
      return (units / 1000) * size * PT_TO_MM;
    }
    const cacheable = text.length <= WIDTH_CACHE_TEXT_LIMIT;
    const key = cacheable ? `${bold ? 1 : 0}:${size}:${text}` : '';
    if (cacheable && cache.has(key)) return cache.get(key);
    select(bold, size);
    const width = doc.getTextWidth(text);
    if (cacheable) boundedSet(cache, key, width);
    return width;
  };
}

function fitPrefix(word, maxWidth, measure, bold, fontSize) {
  const chars = Array.from(word);
  if (!chars.length) return 0;
  if (measure(word, bold, fontSize) <= maxWidth) return chars.length;
  let width = 0;
  let count = 0;
  for (const ch of chars) {
    const cw = measure(ch, bold, fontSize);
    if (count > 0 && width + cw > maxWidth) break;
    width += cw;
    count += 1;
    if (count === 1 && cw > maxWidth) break;
  }
  count = Math.max(1, count);
  // Tebakan per karakter mengabaikan kerning; koreksi pendek ini menjaga kata
  // tetap masuk sel tanpa mengukur ulang seluruh prefiks berulang kali.
  let fragment = chars.slice(0, count).join('');
  while (count > 1 && measure(fragment, bold, fontSize) > maxWidth) {
    count -= 1;
    fragment = chars.slice(0, count).join('');
  }
  return count;
}

function wrapParagraph(paragraph, maxWidth, measure, bold, fontSize) {
  if (!paragraph) return [''];
  const tokens = paragraph.match(/[^ ]{1,512}| +/g) || [];
  const lines = [];
  const safeWidth = Math.max(1, maxWidth - 0.08);
  const spaceWidth = measure(' ', bold, fontSize);
  let line = '';
  let lineWidth = 0;

  const pushLine = () => {
    lines.push(line.trimEnd());
    line = '';
    lineWidth = 0;
  };

  for (let word of tokens) {
    if (/^ +$/.test(word)) {
      const width = word.length === 1 ? spaceWidth : measure(word, bold, fontSize);
      if (lineWidth + width <= safeWidth) {
        line += word;
        lineWidth += width;
      } else if (line.trim()) {
        pushLine();
      }
      continue;
    }

    for (;;) {
      const wordWidth = measure(word, bold, fontSize);
      if (lineWidth + wordWidth <= safeWidth) {
        line += word;
        lineWidth += wordWidth;
        break;
      }
      if (line.trim()) {
        pushLine();
        continue;
      }

      const available = Math.max(1, safeWidth - lineWidth);
      const chars = Array.from(word);
      const count = fitPrefix(word, available, measure, bold, fontSize);
      line += chars.slice(0, count).join('');
      word = chars.slice(count).join('');
      pushLine();
      if (!word) break;
    }
  }
  if (line || !lines.length) pushLine();
  return lines.filter((item, index) => item || index === lines.length - 1);
}

function wrapText(text, maxWidth, measure, bold, fontSize) {
  const out = [];
  for (const paragraph of String(text).split('\n')) {
    out.push(...wrapParagraph(paragraph, maxWidth, measure, bold, fontSize));
  }
  return out.length ? out : [''];
}

function scaleWidths(columns, printableWidth, minimum) {
  if (columns.length === 1) return [printableWidth];
  const weights = columns.map((c) => {
    const width = Number(c.width);
    return Number.isFinite(width) && width > 0 ? width : 100;
  });
  const widths = new Array(columns.length).fill(0);
  let active = columns.map((_, i) => i);
  let remaining = printableWidth;
  let remainingWeight = weights.reduce((s, n) => s + n, 0);

  while (active.length) {
    const trial = new Map();
    const under = [];
    for (const i of active) {
      const width = remaining * (weights[i] / remainingWeight);
      trial.set(i, width);
      if (width < minimum - 0.001) under.push(i);
    }
    if (!under.length || under.length === active.length) {
      for (const i of active) widths[i] = trial.get(i);
      break;
    }
    for (const i of under) {
      widths[i] = minimum;
      remaining -= minimum;
      remainingWeight -= weights[i];
    }
    active = active.filter((i) => !under.includes(i));
  }

  const total = widths.reduce((s, n) => s + n, 0);
  widths[widths.length - 1] += printableWidth - total;
  return widths;
}

function splitColumnGroups(columns, printableWidth, minimum) {
  const indexed = columns.map((column, index) => ({ column, index }));
  const maxPerPage = Math.max(1, Math.floor((printableWidth + 0.001) / minimum));
  if (indexed.length <= maxPerPage) return [indexed];
  const groups = [indexed.slice(0, maxPerPage)];
  let next = maxPerPage;
  const capacity = Math.max(1, maxPerPage - 1);
  while (next < indexed.length) {
    const slice = indexed.slice(next, next + capacity);
    groups.push(maxPerPage > 1 ? [indexed[0], ...slice] : slice);
    next += slice.length;
  }
  return groups;
}

function cellText(cell) {
  if (cell == null) return '';
  if (cell.text != null) return String(cell.text);
  if (cell.value != null) return String(cell.value);
  return '';
}

function normalizeRows(table, totals) {
  const rows = Array.isArray(table.body) ? table.body : [];
  return rows.filter((row) => totals !== false || !row || row.kind !== 'total');
}

function yieldControl() {
  return new Promise((resolve) => {
    if (typeof setImmediate !== 'undefined') setImmediate(resolve);
    else setTimeout(resolve, 0);
  });
}

function resolveOrientation(option, pageSize, columns, portraitPrintableWidth, minimum) {
  if (option === 'portrait' || option === 'landscape') return option;
  if (option !== undefined && option !== 'auto') {
    throw new Error('orientation must be "portrait", "landscape", or "auto".');
  }
  // Ukuran kustom dipakai apa adanya, tidak diputar.
  if (Array.isArray(pageSize)) return Number(pageSize[0]) > Number(pageSize[1]) ? 'landscape' : 'portrait';
  const naturalWidth = columns.reduce((sum, column) => {
    const width = Number(column.width);
    return sum + (Number.isFinite(width) && width > 0 ? width : 100) * PX_TO_MM;
  }, 0);
  const readable = columns.length * minimum <= portraitPrintableWidth;
  return naturalWidth > portraitPrintableWidth || !readable ? 'landscape' : 'portrait';
}

function normalizeTable(table) {
  if (!table || !Array.isArray(table.columns) || !table.columns.length) {
    throw new Error('PDF export requires a table with at least one column.');
  }
  return table;
}

function titleHeight(lines, fontSize) {
  return lines.length ? lines.length * fontSize * PT_TO_MM * 1.22 + 1.2 : 0;
}

/**
 * Render tabel hasil buildExportTable() menjadi PDF.
 * Seluruh ukuran opsi memakai milimeter, kecuali fontSize yang memakai point.
 */
export async function renderTablePDF(inputTable, options = {}) {
  const table = normalizeTable(inputTable);
  const jsPDF = await loadJsPDF(options._loadJsPDF);
  const fontSize = positiveNumber(options.fontSize, DEFAULT_FONT_SIZE, 'fontSize');
  const margin = resolveMargins(options.margin);
  const baseSize = resolvePageSize(options.pageSize);
  const portraitPrintableWidth = baseSize[0] - margin.left - margin.right;
  if (portraitPrintableWidth <= 0 || baseSize[1] - margin.top - margin.bottom <= 0) {
    throw new Error('PDF margins leave no printable area.');
  }

  const fontSizeMm = fontSize * PT_TO_MM;
  const minimumColumnWidth = Math.max(10, fontSizeMm * 4.5);
  const orientation = resolveOrientation(options.orientation, options.pageSize, table.columns, portraitPrintableWidth, minimumColumnWidth);
  const compress = options._compress !== false;
  const doc = new jsPDF({ orientation, unit: 'mm', format: baseSize, compress, precision: 4 });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const printableWidth = pageWidth - margin.left - margin.right;
  const printableHeight = pageHeight - margin.top - margin.bottom;
  if (printableWidth <= 0 || printableHeight <= 0) throw new Error('PDF margins leave no printable area.');

  const font = installFont(doc, options.font);
  const sanitize = makeTextSanitizer(font.custom);
  const measure = createMeasurer(doc, font);
  const lineHeight = fontSizeMm * 1.24;
  const labelSize = Math.max(6, fontSize - 1);
  const labelOffset = Math.max(2.5, margin.bottom / 2);
  // Margin bawah yang tipis diperlebar supaya nomor halaman tidak menimpa tabel.
  const footer = options.pageNumbers === false ? margin.bottom : Math.max(margin.bottom, labelOffset + labelSize * PT_TO_MM);
  const paddingX = 1.35;
  const paddingY = 1.15;
  const ascent = fontSizeMm * 0.82;
  const indentColumn = Math.max(0, table.columns.findIndex((column) => column.id === table.treeColumn));
  const groups = splitColumnGroups(table.columns, printableWidth, minimumColumnWidth);
  const rows = normalizeRows(table, options.totals);

  if (lineHeight + paddingY * 2 >= printableHeight / 2) {
    throw new Error('PDF page is too small for the table layout.');
  }

  const headerCells = table.columns.map((column, i) => sanitize(
    Array.isArray(table.header) && table.header[i] != null ? table.header[i] : column.id ?? '',
  ));
  const titleLines = options.title ? wrapText(sanitize(options.title), printableWidth, measure, true, fontSize + 5) : [];
  const subtitleLines = options.subtitle ? wrapText(sanitize(options.subtitle), printableWidth, measure, false, fontSize + 1) : [];
  const firstTitleBlockHeight = titleHeight(titleLines, fontSize + 5) + titleHeight(subtitleLines, fontSize + 1);

  doc.setDocumentProperties({ title: options.title ? String(options.title) : 'Grid export' });
  doc.setLineWidth(0.18);
  doc.setDrawColor(BORDER_COLOR);

  const applyFont = (bold, size = fontSize, color = TEXT_COLOR) => {
    doc.setFont(font.name, bold && font.bold ? 'bold' : 'normal');
    doc.setFontSize(size);
    doc.setTextColor(color);
  };

  // Tanpa opsi ini jsPDF mencerminkan baris yang diawali huruf Ibrani, sehingga 123 menjadi 321.
  const drawText = (text, x, y) => {
    if (!/[\u0590-\u08ff\ufb1d-\ufefc]/.test(text)) return doc.text(text, x, y);
    const isInputRtl = /^[^A-Za-z\u00c0-\u024f]*[\u0590-\u08ff\ufb1d-\ufefc]/.test(text);
    return doc.text(text, x, y, { isInputVisual: false, isOutputVisual: true, isInputRtl, isOutputRtl: false, isSymmetricSwapping: true });
  };

  const fillRect = (x, y, w, h, rgb) => {
    doc.setFillColor(rgb[0], rgb[1], rgb[2]);
    doc.rect(x, y, w, h, 'FD');
  };

  let pageOrdinal = 0;

  function startPage() {
    if (pageOrdinal > 0) doc.addPage();
    pageOrdinal += 1;
    const firstEver = pageOrdinal === 1;
    let top = margin.top;
    if (firstEver && firstTitleBlockHeight) {
      let baseline = top;
      if (titleLines.length) {
        applyFont(true, fontSize + 5);
        const step = (fontSize + 5) * PT_TO_MM * 1.22;
        baseline += (fontSize + 5) * PT_TO_MM * 0.82;
        for (const line of titleLines) {
          drawText(line, margin.left, baseline);
          baseline += step;
        }
        top += titleHeight(titleLines, fontSize + 5);
      }
      if (subtitleLines.length) {
        applyFont(false, fontSize + 1, MUTED_TEXT);
        const step = (fontSize + 1) * PT_TO_MM * 1.22;
        baseline = top + (fontSize + 1) * PT_TO_MM * 0.82;
        for (const line of subtitleLines) {
          drawText(line, margin.left, baseline);
          baseline += step;
        }
        top += titleHeight(subtitleLines, fontSize + 1);
      }
    }
    return { top, bottom: pageHeight - footer, firstEver };
  }

  function rowXPositions(widths) {
    const xs = [];
    let x = margin.left;
    for (const width of widths) {
      xs.push(x);
      x += width;
    }
    return xs;
  }

  function drawHeader(group, widths, y) {
    const xs = rowXPositions(widths);
    const entries = [];
    let height = 0;
    for (let i = 0; i < group.length; i += 1) {
      const width = Math.max(1, widths[i] - paddingX * 2);
      const lines = wrapText(headerCells[group[i].index], width, measure, true, fontSize);
      const column = group[i].column;
      entries.push({
        lines,
        x: xs[i],
        width: widths[i],
        align: column.align || (column.type === 'number' ? 'right' : 'left'),
      });
      height = Math.max(height, lines.length * lineHeight + paddingY * 2);
    }
    for (const entry of entries) {
      fillRect(entry.x, y, entry.width, height, HEADER_FILL);
      applyFont(true);
      doc.saveGraphicsState();
      doc.rect(entry.x + 0.35, y + 0.25, Math.max(0.1, entry.width - 0.7), Math.max(0.1, height - 0.5), null).clip().discardPath();
      for (let lineIndex = 0; lineIndex < entry.lines.length; lineIndex += 1) {
        const baseline = y + paddingY + ascent + lineIndex * lineHeight;
        const line = entry.lines[lineIndex];
        let tx = entry.x + paddingX;
        if (entry.align === 'right') tx = Math.max(tx, entry.x + entry.width - paddingX - measure(line, true, fontSize));
        else if (entry.align === 'center') {
          const textWidth = measure(line, true, fontSize);
          tx = Math.max(tx, tx + Math.max(0, entry.width - paddingX * 2 - textWidth) / 2);
        }
        drawText(line, tx, baseline);
      }
      doc.restoreGraphicsState();
    }
    return height;
  }

  function prepareRows(group, widths) {
    const prepared = [];
    let operations = 0;
    return rows.reduce((chain, row, rowIndex) => chain.then(async () => {
      const level = Math.max(0, Number(row && row.level) || 0);
      const banded = row && (row.kind === 'group' || row.kind === 'total');
      const cells = [];
      let maxLines = 1;
      for (let i = 0; i < group.length; i += 1) {
        const columnInfo = group[i];
        const column = columnInfo.column;
        const sourceCells = row && Array.isArray(row.cells) ? row.cells : [];
        const text = sanitize(cellText(sourceCells[columnInfo.index]));
        const indent = columnInfo.index === indentColumn ? Math.min(level * 3.5, Math.max(0, widths[i] - paddingX * 2 - 4)) : 0;
        const textWidth = Math.max(1, widths[i] - paddingX * 2 - indent);
        const lines = wrapText(text, textWidth, measure, banded, fontSize);
        cells.push({
          lines,
          indent,
          align: column.align || (column.type === 'number' ? 'right' : 'left'),
        });
        maxLines = Math.max(maxLines, lines.length);
        operations += text.length + 1;
      }
      prepared.push({
        row,
        cells,
        maxLines,
        height: maxLines * lineHeight + paddingY * 2,
        banded,
        index: rowIndex,
      });
      if (rowIndex % YIELD_INTERVAL === YIELD_INTERVAL - 1 || operations > 6000) {
        operations = 0;
        await yieldControl();
      }
    }), Promise.resolve()).then(() => prepared);
  }

  function drawBodyRow(item, widths, group, y, lineStart, lineCount) {
    const xs = rowXPositions(widths);
    const height = lineCount * lineHeight + paddingY * 2;
    const textTop = y + paddingY + ascent;
    for (let i = 0; i < group.length; i += 1) {
      const cell = item.cells[i];
      const x = xs[i];
      const width = widths[i];
      if (item.banded) fillRect(x, y, width, height, BAND_FILL);
      else {
        doc.setFillColor(255, 255, 255);
        doc.rect(x, y, width, height, 'FD');
      }
      applyFont(item.banded);
      const innerX = x + 0.35;
      const innerWidth = Math.max(0.1, width - 0.7);
      doc.saveGraphicsState();
      doc.rect(innerX, y + 0.2, innerWidth, Math.max(0.1, height - 0.4), null).clip().discardPath();
      const end = Math.min(lineStart + lineCount, cell.lines.length);
      for (let lineIndex = lineStart; lineIndex < end; lineIndex += 1) {
        const text = cell.lines[lineIndex];
        if (!text) continue;
        const left = x + paddingX + cell.indent;
        const right = x + width - paddingX;
        let tx = left;
        if (cell.align === 'right') tx = Math.max(left, right - measure(text, item.banded, fontSize));
        else if (cell.align === 'center') {
          const textWidth = measure(text, item.banded, fontSize);
          tx = Math.max(left, left + Math.max(0, width - paddingX * 2 - cell.indent - textWidth) / 2);
        }
        const baseline = textTop + (lineIndex - lineStart) * lineHeight;
        drawText(text, tx, baseline);
      }
      doc.restoreGraphicsState();
    }
    return height;
  }

  for (let groupIndex = 0; groupIndex < groups.length; groupIndex += 1) {
    const group = groups[groupIndex];
    const widths = scaleWidths(group.map((entry) => entry.column), printableWidth, minimumColumnWidth);
    const prepared = await prepareRows(group, widths);
    const minimumNextHeight = lineHeight + paddingY * 2;
    let page = startPage();
    let headerHeight = drawHeader(group, widths, page.top);
    let bodyStart = page.top + headerHeight;
    let y = bodyStart;

    const newPage = () => {
      page = startPage();
      headerHeight = drawHeader(group, widths, page.top);
      bodyStart = page.top + headerHeight;
      y = bodyStart;
    };

    let drawnSegments = 0;
    for (let rowIndex = 0; rowIndex < prepared.length; rowIndex += 1) {
      const item = prepared[rowIndex];
      if (rowIndex && rowIndex % YIELD_INTERVAL === 0) await yieldControl();
      let lineStart = 0;
      while (lineStart < item.maxLines) {
        const remainingLines = item.maxLines - lineStart;
        const fullHeight = remainingLines * lineHeight + paddingY * 2;
        const available = page.bottom - y;
        const next = prepared[rowIndex + 1];
        const emptyCapacity = page.bottom - bodyStart;
        const nextVisibleHeight = next && next.height <= emptyCapacity ? next.height : minimumNextHeight;
        const orphanGroup = lineStart === 0
          && item.row && item.row.kind === 'group'
          && next && next.row && next.row.kind === 'row'
          && fullHeight + nextVisibleHeight > available
          && fullHeight + nextVisibleHeight <= emptyCapacity;

        if (orphanGroup && y === bodyStart && page.firstEver) {
          const plainCapacity = page.bottom - margin.top - headerHeight;
          if (plainCapacity > emptyCapacity && fullHeight + nextVisibleHeight <= plainCapacity) {
            newPage();
            continue;
          }
        }

        if (fullHeight <= available && (!orphanGroup || y === bodyStart)) {
          const drawn = drawBodyRow(item, widths, group, y, lineStart, remainingLines);
          y += drawn;
          lineStart = item.maxLines;
          break;
        }

        const fitsWholeOnEmptyPage = fullHeight <= emptyCapacity;
        if ((fullHeight > available || orphanGroup) && y > bodyStart && fitsWholeOnEmptyPage) {
          newPage();
          continue;
        }

        const fitLines = Math.floor((available - paddingY * 2) / lineHeight);
        if (fitLines < 1) {
          if (y > bodyStart) {
            newPage();
            continue;
          }
          throw new Error('PDF page is too small for the table layout.');
        }
        const count = Math.min(remainingLines, fitLines);
        const drawn = drawBodyRow(item, widths, group, y, lineStart, count);
        y += drawn;
        lineStart += count;
        drawnSegments += 1;
        if (drawnSegments % YIELD_INTERVAL === 0) await yieldControl();
        if (lineStart < item.maxLines) newPage();
      }
    }
  }

  const pageNumbers = options.pageNumbers !== false;
  if (pageNumbers) {
    const totalPages = doc.getNumberOfPages();
    const labeler = typeof options.pageNumbers === 'function'
      ? options.pageNumbers
      : (page, pages) => `${page} / ${pages}`;
    for (let page = 1; page <= totalPages; page += 1) {
      doc.setPage(page);
      applyFont(false, labelSize, MUTED_TEXT);
      const label = sanitize(labeler(page, totalPages));
      const width = measure(label, false, labelSize);
      const baseline = pageHeight - labelOffset;
      drawText(label, pageWidth - margin.right - width, baseline);
    }
  }

  return doc.output('blob');
}

/** Ekspor data Grid ke PDF; transformasi tabel dilakukan grid-export.js. */
export async function gridToPDF(data, options = {}) {
  return renderTablePDF(buildExportTable(data, options), options);
}
