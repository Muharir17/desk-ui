// Pemeriksaan situs dokumentasi: kontrak halaman, cakupan API publik,
// deskripsi JSDoc, dan audit browser headless pada situs hasil build.
import { createReadStream, existsSync } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { availableParallelism } from 'node:os';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { MODULE_EXPORTS } from '../build/public-api.mjs';
import { loadDocPages, validateExampleLinks } from '../build/docs-data.mjs';
import { docsTypeFiles, extractDocsTypes } from '../build/docs-props.mjs';

const require = createRequire(import.meta.url);
const root = fileURLToPath(new URL('../..', import.meta.url));
const siteRoot = join(root, 'site');
const docsRoot = join(siteRoot, 'docs');
const failures = [];
// DOCS_THEMES=classic,mac,high-contrast mengaudit tema lain.
const auditThemes = (process.env.DOCS_THEMES || 'flat,flat-dark').split(',');

function fail(group, message) {
  failures.push({ group, message });
}

function checkPageData(pages, pageErrors) {
  for (const error of pageErrors) fail('page contract', error);
  for (const error of validateExampleLinks(root, pages)) fail('example links', error);
}

function checkSymbolCoverage(pages) {
  const publicSymbols = [...new Set(Object.values(MODULE_EXPORTS).flat())];
  const publicSet = new Set(publicSymbols);
  const placements = new Map(publicSymbols.map((symbol) => [symbol, []]));

  for (const page of pages) {
    for (const symbol of page.symbols) {
      if (!publicSet.has(symbol)) {
        fail('symbol coverage', `${page.slug}: ${symbol} is not listed in MODULE_EXPORTS`);
        continue;
      }
      placements.get(symbol).push(page.slug);
    }
  }

  for (const [symbol, slugs] of placements) {
    if (slugs.length === 0) fail('symbol coverage', `${symbol} is not documented on any page`);
    if (slugs.length > 1) fail('symbol coverage', `${symbol} is documented on several pages: ${slugs.join(', ')}`);
  }
  return publicSet;
}

function checkJSDocDescriptions(pages) {
  const symbols = [...new Set(pages.flatMap((page) => page.symbols))];
  const types = [...new Set(pages.flatMap((page) => page.types ?? []))];
  const extracted = extractDocsTypes(docsTypeFiles(root), symbols, types);

  const checkRows = (kind, name, meta) => {
    if (!meta || meta.missing) {
      fail('JSDoc descriptions', `${kind} ${name} could not be resolved in types/`);
      return;
    }
    for (const prop of meta.props ?? []) {
      if (!prop.description) fail('JSDoc descriptions', `${name}.${prop.name} has no JSDoc description`);
    }
  };

  for (const [name, meta] of Object.entries(extracted.symbols)) checkRows('symbol', name, meta);
  for (const [name, meta] of Object.entries(extracted.types)) checkRows('type', name, meta);
}

const mimeTypes = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
};

async function serveSite() {
  const server = createServer(async (request, response) => {
    try {
      const url = new URL(request.url ?? '/', 'http://127.0.0.1');
      let pathname = decodeURIComponent(url.pathname);
      if (pathname === '/') pathname = '/docs/';
      if (pathname.endsWith('/')) pathname += 'index.html';
      const file = normalize(join(siteRoot, pathname));
      if (file !== siteRoot && !file.startsWith(siteRoot + sep)) {
        response.writeHead(403).end('Forbidden');
        return;
      }
      const info = await stat(file);
      const target = info.isDirectory() ? join(file, 'index.html') : file;
      response.writeHead(200, { 'content-type': mimeTypes[extname(target)] ?? 'application/octet-stream' });
      createReadStream(target).pipe(response);
    } catch {
      response.writeHead(404).end('Not found');
    }
  });
  await new Promise((resolveListen, rejectListen) => {
    server.once('error', rejectListen);
    server.listen(0, '127.0.0.1', resolveListen);
  });
  return { server, origin: `http://127.0.0.1:${server.address().port}` };
}

function attachPageDiagnostics(page, browserProblems, state) {
  page.on('console', (message) => {
    if (message.type() === 'error') {
      browserProblems.push(`${state.theme}/${state.slug}: console error: ${message.text()}`);
    }
  });
  page.on('requestfailed', (request) => {
    browserProblems.push(`${state.theme}/${state.slug}: request failed: ${request.url()} (${request.failure()?.errorText ?? 'unknown'})`);
  });
  page.on('response', (response) => {
    if (response.status() >= 400) {
      browserProblems.push(`${state.theme}/${state.slug}: HTTP ${response.status()}: ${response.url()}`);
    }
  });
}

async function checkBuiltSite(pages) {
  if (!existsSync(join(docsRoot, 'index.html'))) {
    fail('built site', 'site/docs/index.html is missing; run npm run build before npm run test:docs');
    return;
  }

  const { server, origin } = await serveSite();
  let browser;
  try {
    browser = await chromium.launch({ headless: true });
    const axeSource = await readFile(require.resolve('axe-core/axe.min.js'), 'utf8');

    // Halaman dibagi ke beberapa konteks yang berjalan bersamaan; tiap halaman tetap diaudit di setiap tema.
    const workers = Math.max(1, Math.min(4, Math.floor(availableParallelism() / 4)));
    const jobs = auditThemes.flatMap((theme) => Array.from({ length: workers }, (_, i) => ({
      theme, pages: pages.filter((_page, index) => index % workers === i),
    })));
    await Promise.all(jobs.map(async ({ theme, pages: assigned }) => {
      const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
      await context.addInitScript((value) => window.localStorage.setItem('deskui-docs:theme', value), theme);
      const page = await context.newPage();
      const browserProblems = [];
      const state = { theme, slug: '(initial)' };
      attachPageDiagnostics(page, browserProblems, state);
      let axeReady = false;

      for (const docsPage of assigned) {
        state.slug = docsPage.slug;
        await page.goto(`${origin}/docs/#/${docsPage.slug}`, { waitUntil: 'domcontentloaded' });
        await page.waitForFunction(
          (expected) => document.querySelector('[data-page-slug]')?.getAttribute('data-page-slug') === expected,
          docsPage.slug,
          { timeout: 10000 },
        );
        // Contoh dan tabel API dimuat belakangan; audit harus melihat isi akhirnya.
        await page.waitForFunction(() => !document.querySelector('.docs-loading'), null, { timeout: 15000 })
          .catch(() => browserProblems.push(`${theme}/${docsPage.slug}: content is still loading after 15 seconds`));
        await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});
        if (!axeReady) {
          await page.addScriptTag({ content: axeSource });
          axeReady = true;
        }

        // Pastikan audit benar-benar berjalan pada tema yang dimaksud.
        if (!(await page.locator(`.docs-root.dui-theme-${theme}`).count())) browserProblems.push(`${theme}/${docsPage.slug}: theme is not applied`);

        const audit = await page.evaluate(async () => {
          const result = await window.axe.run(document, { resultTypes: ['violations'] });
          return {
            exampleErrors: [...document.querySelectorAll('.docs-example-error')].map((el) => el.textContent),
            nodeCount: document.querySelectorAll('*').length,
            h1Count: document.querySelectorAll('h1').length,
            violations: result.violations
              .filter((violation) => violation.impact === 'serious' || violation.impact === 'critical')
              .map((violation) => ({
                id: violation.id,
                impact: violation.impact,
                help: violation.help,
                targets: violation.nodes.slice(0, 5).flatMap((node) => node.target),
              })),
          };
        });

        if (audit.h1Count !== 1) browserProblems.push(`${theme}/${docsPage.slug}: expected one h1, found ${audit.h1Count}`);
        for (const text of audit.exampleErrors) browserProblems.push(`${theme}/${docsPage.slug}: ${text}`);
        // Grid tanpa tinggi terbatas merender semua baris.
        if (audit.nodeCount > 15000) browserProblems.push(`${theme}/${docsPage.slug}: ${audit.nodeCount} DOM nodes; a virtualized example may be unbounded`);
        for (const violation of audit.violations) {
          browserProblems.push(`${theme}/${docsPage.slug}: axe ${violation.impact} ${violation.id}: ${violation.help} at ${violation.targets.join(', ')}`);
        }
      }

      for (const problem of browserProblems) fail('built site browser', problem);
      await context.close();
    }));
  } catch (error) {
    fail('built site browser', error instanceof Error ? error.message : String(error));
  } finally {
    if (browser) await browser.close();
    await new Promise((resolveClose) => server.close(resolveClose));
  }
}

const { pages, errors: pageErrors } = await loadDocPages(root);
checkPageData(pages, pageErrors);
checkSymbolCoverage(pages);
checkJSDocDescriptions(pages);
await checkBuiltSite(pages);

if (failures.length > 0) {
  console.error(`docs checks failed (${failures.length}):`);
  for (const failure of failures) console.error(`- [${failure.group}] ${failure.message}`);
  process.exitCode = 1;
} else {
  console.log(`docs checks passed: ${pages.length} pages, browser audit in ${auditThemes.join(', ')}`);
}
