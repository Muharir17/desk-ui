import React, { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DeskUIProvider, useDeskUI } from 'deskui/Provider';
import { Sidebar } from 'deskui/Sidebar';

const GROUP_ICONS = {
  Guides: 'home',
  Actions: 'plus',
  'Layout & windows': 'window',
  Navigation: 'layers',
  Data: 'grid',
  Forms: 'edit',
  Feedback: 'info',
  Utilities: 'settings',
};
const THEME_KEY = 'deskui-docs:theme';
const pageComponents = new Map();
let propsRequest = null;
let searchRequest = null;

function readTheme() {
  try { return localStorage.getItem(THEME_KEY) || 'flat'; } catch { return 'flat'; }
}

function saveTheme(theme) {
  try { localStorage.setItem(THEME_KEY, theme); } catch { /* penyimpanan opsional */ }
}

function parseHash() {
  const raw = window.location.hash.replace(/^#\/?/, '');
  const [slug = '', section = ''] = raw.split('/').map((part) => {
    try { return decodeURIComponent(part); } catch { return part; }
  });
  return { slug, section };
}

function pageHash(slug, section = '') {
  return `#/${encodeURIComponent(slug)}${section ? `/${encodeURIComponent(section)}` : ''}`;
}

function slugify(text) {
  return String(text).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'section';
}

function lazyPage(entry) {
  if (!pageComponents.has(entry.slug)) {
    pageComponents.set(entry.slug, lazy(async () => {
      const module = await entry.load();
      return { default: (props) => <DocsPage {...props} page={{ ...module.default, slug: entry.slug }} entry={entry} /> };
    }));
  }
  return pageComponents.get(entry.slug);
}

function inlineText(text, prefix = 'inline') {
  return String(text).split(/(`[^`]+`)/g).filter(Boolean).map((part, index) => (
    part.startsWith('`') && part.endsWith('`')
      ? <code key={`${prefix}-${index}`}>{part.slice(1, -1)}</code>
      : <React.Fragment key={`${prefix}-${index}`}>{part}</React.Fragment>
  ));
}

function TextBody({ body }) {
  return String(body).split(/\n\s*\n/).map((paragraph, index) => (
    <p key={index}>{inlineText(paragraph, `p-${index}`)}</p>
  ));
}

function useExampleResource(loader) {
  const [state, setState] = useState({ status: 'loading' });
  useEffect(() => {
    let live = true;
    setState({ status: 'loading' });
    loader().then((module) => {
      if (live) setState({ status: 'ready', Component: module.default, source: module.source || '' });
    }, (error) => {
      if (live) setState({ status: 'error', error });
    });
    return () => { live = false; };
  }, [loader]);
  return state;
}

class ExampleBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  componentDidCatch() {}
  render() {
    if (this.state.error) {
      return (
        <div className="docs-example-error" role="alert">
          <strong>This example could not be rendered.</strong>
          <span>{this.state.error.message}</span>
        </div>
      );
    }
    return this.props.children;
  }
}

function ExampleBlock({ pageSlug, example, loader }) {
  const resource = useExampleResource(loader);
  const [copyState, setCopyState] = useState('Copy');
  useEffect(() => {
    if (copyState === 'Copy') return undefined;
    const timer = setTimeout(() => setCopyState('Copy'), 1800);
    return () => clearTimeout(timer);
  }, [copyState]);

  const copy = async () => {
    if (!resource.source) return;
    try {
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(resource.source);
      else {
        const area = document.createElement('textarea');
        area.value = resource.source;
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.append(area);
        area.select();
        document.execCommand('copy');
        area.remove();
      }
      setCopyState('Copied');
    } catch {
      setCopyState('Copy failed');
    }
  };

  return (
    <article className="docs-example" aria-labelledby={`example-${pageSlug}-${example.file}`}>
      <div className="docs-example-head">
        <div>
          <h3 id={`example-${pageSlug}-${example.file}`}>{example.title}</h3>
          {example.description && <p>{inlineText(example.description, `example-${example.file}`)}</p>}
        </div>
        <button type="button" className="docs-small-button" onClick={copy} disabled={!resource.source}>{copyState}</button>
      </div>
      <div className="docs-preview" style={example.height ? { height: example.height } : undefined}>
        {resource.status === 'loading' && <div className="docs-loading" role="status">Loading example…</div>}
        {resource.status === 'error' && (
          <div className="docs-example-error" role="alert">
            <strong>This example could not be loaded.</strong>
            <span>{resource.error?.message}</span>
          </div>
        )}
        {resource.status === 'ready' && (
          <ExampleBoundary key={`${pageSlug}:${example.file}`}>
            <resource.Component />
          </ExampleBoundary>
        )}
      </div>
      <details className="docs-source">
        <summary>Source</summary>
        <pre tabIndex={0}><code>{resource.source}</code></pre>
      </details>
    </article>
  );
}

function propsTable(rows, caption) {
  return (
    <div className="docs-table-wrap">
      <table>
        <caption className="docs-sr-only">{caption}</caption>
        <thead>
          <tr><th scope="col">Prop</th><th scope="col">Type</th><th scope="col">Default</th><th scope="col">Description</th></tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.name}>
              <th scope="row"><code>{row.name}</code>{row.required && <span className="docs-required">required</span>}</th>
              <td><code>{row.type}</code></td>
              <td>{row.default ? <code>{row.default}</code> : '—'}</td>
              <td>{row.description ? inlineText(row.description, `prop-${row.name}`) : '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function usePropsData(loadProps) {
  const [data, setData] = useState(null);
  useEffect(() => {
    let live = true;
    propsRequest ??= loadProps().then((module) => module.default);
    propsRequest.then((value) => { if (live) setData(value); }, () => {});
    return () => { live = false; };
  }, [loadProps]);
  return data;
}

function SymbolDoc({ meta }) {
  if (!meta || meta.missing) return <p className="docs-muted">Type information is not available for this export.</p>;
  return (
    <>
      {meta.description && <p>{inlineText(meta.description, `meta-${meta.name}`)}</p>}
      {meta.signatures.length > 0 && <pre className="docs-signature" tabIndex={0}><code>{meta.signatures.join('\n')}</code></pre>}
      {!meta.signatures.length && meta.type && <p className="docs-value-type">Type: <code>{meta.type}</code></p>}
      {meta.props.length > 0 && propsTable(meta.props, `${meta.name} props`)}
      {meta.acceptsNative && (
        <p className="docs-native-note">
          Native {meta.nativeElement ? <code>{meta.nativeElement}</code> : 'HTML'} attributes are accepted and forwarded as well.
        </p>
      )}
      {!meta.props.length && !meta.signatures.length && <p className="docs-muted">This export has no component props.</p>}
    </>
  );
}

function TypeDoc({ meta }) {
  if (!meta || meta.missing) return <p className="docs-muted">This type is not declared in <code>types/index.d.ts</code>.</p>;
  return (
    <>
      {meta.description && <p>{inlineText(meta.description, `type-${meta.name}`)}</p>}
      {meta.kind !== 'interface' && meta.type && <pre className="docs-signature" tabIndex={0}><code>{`type ${meta.name} = ${meta.type}`}</code></pre>}
      {meta.signatures?.length > 0 && <pre className="docs-signature" tabIndex={0}><code>{meta.signatures.join('\n')}</code></pre>}
      {meta.props.length > 0 && propsTable(meta.props, `${meta.name} properties`)}
    </>
  );
}

function noteSections(page) {
  const used = new Set();
  return (page.notes || []).map((note) => {
    const base = slugify(note.title);
    let id = base;
    let index = 2;
    while (used.has(id)) id = `${base}-${index++}`;
    used.add(id);
    return { ...note, id };
  });
}

function sectionsFor(page, notes) {
  const sections = [];
  if (page.examples.length) sections.push({ id: 'examples', text: 'Examples' });
  if (page.symbols.length) sections.push({ id: 'api', text: 'API' });
  if (page.types?.length) sections.push({ id: 'types', text: 'Types' });
  if (page.keyboard?.length) sections.push({ id: 'keyboard', text: 'Keyboard' });
  for (const note of notes) sections.push({ id: note.id, text: note.title });
  return sections;
}

function OnThisPage({ sections, slug }) {
  if (sections.length < 2) return null;
  return (
    <nav className="docs-toc" aria-label="On this page">
      <p>On this page</p>
      <ul>
        {sections.map((section) => <li key={section.id}><a href={pageHash(slug, section.id)}>{section.text}</a></li>)}
      </ul>
    </nav>
  );
}

function DocsPage({ page, entry, section, loadProps }) {
  const propsData = usePropsData(loadProps);
  const notes = useMemo(() => noteSections(page), [page]);
  const sections = useMemo(() => sectionsFor(page, notes), [page, notes]);
  useEffect(() => {
    if (!section) return undefined;
    const frame = requestAnimationFrame(() => {
      document.getElementById(section)?.scrollIntoView({ block: 'start' });
    });
    return () => cancelAnimationFrame(frame);
  }, [page.slug, section]);

  return (
    <div className="docs-page">
      <OnThisPage sections={sections} slug={page.slug} />
      <article className="docs-content" data-page-slug={page.slug}>
        <p className="docs-kicker">{page.group}</p>
        <h1>{page.title}</h1>
        <p className="docs-summary">{page.summary}</p>

        {page.examples.length > 0 && (
          <section id="examples" className="docs-section" aria-labelledby="examples-title">
            <h2 id="examples-title">Examples</h2>
            {page.examples.map((example) => (
              <ExampleBlock key={example.file} pageSlug={page.slug} example={example} loader={entry.examples[example.file]} />
            ))}
          </section>
        )}

        {page.symbols.length > 0 && (
          <section id="api" className="docs-section" aria-labelledby="api-title">
            <h2 id="api-title">API</h2>
            {!propsData && <p className="docs-loading" role="status">Loading API reference…</p>}
            {propsData && page.symbols.map((symbol) => (
              <section key={symbol} className="docs-symbol" aria-labelledby={`symbol-${slugify(symbol)}`}>
                <h3 id={`symbol-${slugify(symbol)}`}><code>{symbol}</code></h3>
                <SymbolDoc meta={propsData.symbols[symbol]} />
              </section>
            ))}
          </section>
        )}

        {page.types?.length > 0 && (
          <section id="types" className="docs-section" aria-labelledby="types-title">
            <h2 id="types-title">Types</h2>
            {!propsData && <p className="docs-loading" role="status">Loading type reference…</p>}
            {propsData && page.types.map((name) => (
              <section key={name} className="docs-symbol" aria-labelledby={`type-${slugify(name)}`}>
                <h3 id={`type-${slugify(name)}`}><code>{name}</code></h3>
                <TypeDoc meta={propsData.types[name]} />
              </section>
            ))}
          </section>
        )}

        {page.keyboard?.length > 0 && (
          <section id="keyboard" className="docs-section" aria-labelledby="keyboard-title">
            <h2 id="keyboard-title">Keyboard</h2>
            <div className="docs-table-wrap">
              <table>
                <thead><tr><th scope="col">Keys</th><th scope="col">Action</th></tr></thead>
                <tbody>
                  {page.keyboard.map((entry) => <tr key={entry.keys}><td><kbd>{entry.keys}</kbd></td><td>{entry.action}</td></tr>)}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {notes.map((note) => (
          <section key={note.id} id={note.id} className="docs-section" aria-labelledby={`${note.id}-title`}>
            <h2 id={`${note.id}-title`}>{note.title}</h2>
            <TextBody body={note.body} />
            {note.code && <pre className="docs-code" tabIndex={0}><code>{note.code}</code></pre>}
          </section>
        ))}
      </article>
    </div>
  );
}

function useSearchIndex(loadSearch) {
  const [index, setIndex] = useState(null);
  const load = useCallback(() => {
    searchRequest ??= loadSearch().then((module) => module.default);
    searchRequest.then((value) => setIndex(value), () => {});
  }, [loadSearch]);
  return [index, load];
}

function searchResults(pages, query) {
  const needle = query.trim().toLowerCase();
  if (!needle) return [];
  return pages.map((page) => {
    const title = page.title.toLowerCase();
    const symbol = page.symbols.find((name) => name.toLowerCase().includes(needle));
    const prop = page.propNames.find((name) => name.toLowerCase().includes(needle));
    const summary = page.summary.toLowerCase().includes(needle);
    let score = -1;
    let reason = '';
    if (title.includes(needle)) {
      score = title.startsWith(needle) ? 0 : 1;
      reason = 'Title';
    } else if (symbol) {
      score = symbol.toLowerCase().startsWith(needle) ? 2 : 3;
      reason = `Symbol: ${symbol}`;
    } else if (prop) {
      score = prop.toLowerCase().startsWith(needle) ? 4 : 5;
      reason = `Prop: ${prop}`;
    } else if (summary) {
      score = 6;
      reason = 'Summary';
    }
    return { page, score, reason };
  }).filter((result) => result.score >= 0)
    .sort((a, b) => a.score - b.score || a.page.title.localeCompare(b.page.title))
    .slice(0, 8);
}

function SearchBox({ loadSearch, onNavigate }) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const inputRef = useRef(null);
  const [index, loadIndex] = useSearchIndex(loadSearch);
  const results = useMemo(() => searchResults(index ?? [], query), [index, query]);

  useEffect(() => {
    const close = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, []);

  const choose = useCallback((page) => {
    onNavigate(page.slug);
    setQuery('');
    setOpen(false);
    inputRef.current?.blur();
  }, [onNavigate]);

  const move = (direction) => {
    const buttons = [...(rootRef.current?.querySelectorAll('.docs-search-result') ?? [])];
    if (!buttons.length) return;
    const index = buttons.indexOf(document.activeElement);
    const next = index < 0 ? 0 : (index + direction + buttons.length) % buttons.length;
    buttons[next]?.focus();
  };

  return (
    <div className="docs-search" role="search" ref={rootRef}>
      <input
        ref={inputRef}
        type="search"
        aria-label="Search documentation"
        placeholder="Search docs, symbols, props"
        value={query}
        onChange={(event) => { loadIndex(); setQuery(event.target.value); setOpen(true); }}
        onFocus={() => { loadIndex(); setOpen(true); }}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            setQuery('');
            setOpen(false);
          } else if (event.key === 'ArrowDown') {
            event.preventDefault();
            move(1);
          } else if (event.key === 'Enter' && results[0]) {
            event.preventDefault();
            choose(results[0].page);
          }
        }}
      />
      {open && query.trim() && (
        <div className="docs-search-popover">
          {!index ? <p role="status">Loading search index…</p> : results.length > 0 ? (
            <ul>
              {results.map(({ page, reason }) => (
                <li key={page.slug}>
                  <button
                    type="button"
                    className="docs-search-result"
                    onClick={() => choose(page)}
                    onKeyDown={(event) => {
                      if (event.key === 'ArrowDown') { event.preventDefault(); move(1); }
                      if (event.key === 'ArrowUp') { event.preventDefault(); move(-1); }
                      if (event.key === 'Escape') { setOpen(false); inputRef.current?.focus(); }
                    }}
                  >
                    <span>{page.title}</span>
                    <small>{page.group} · {reason}</small>
                  </button>
                </li>
              ))}
            </ul>
          ) : <p>No results found</p>}
        </div>
      )}
    </div>
  );
}

function navigationItems(pages) {
  const items = [];
  let lastGroup = '';
  for (const page of pages) {
    if (page.group !== lastGroup) {
      items.push({ type: 'title', text: page.group });
      lastGroup = page.group;
    }
    items.push({ id: page.slug, text: page.title, icon: GROUP_ICONS[page.group] || 'file' });
  }
  return items;
}

function NotFound({ slug }) {
  return (
    <div className="docs-not-found">
      <p className="docs-kicker">404</p>
      <h1>Page not found</h1>
      <p>{slug ? <>No documentation page exists for <code>{slug}</code>.</> : 'The requested documentation page does not exist.'}</p>
      <a href="#/getting-started">Go to Getting started</a>
    </div>
  );
}

function Shell({ pages, loadProps, loadSearch, theme, setTheme }) {
  const { themes } = useDeskUI();
  const [route, setRoute] = useState(parseHash);
  const [navOpen, setNavOpen] = useState(false);
  const mainRef = useRef(null);
  const previousSlug = useRef('');
  const current = pages.find((page) => page.slug === route.slug);
  const first = pages[0];

  useEffect(() => {
    const onHash = () => setRoute(parseHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    if (!route.slug && first) {
      window.history.replaceState(null, '', pageHash(first.slug));
      setRoute({ slug: first.slug, section: '' });
    }
  }, [route.slug, first]);

  useEffect(() => {
    document.title = current ? `${current.title} — DeskUI documentation` : 'Page not found — DeskUI documentation';
  }, [current]);

  useEffect(() => {
    if (!route.slug || previousSlug.current === route.slug) return;
    previousSlug.current = route.slug;
    mainRef.current?.focus({ preventScroll: true });
    if (!route.section) window.scrollTo({ top: 0 });
  }, [route]);

  const navigate = useCallback((slug) => {
    window.location.hash = pageHash(slug);
    setNavOpen(false);
  }, []);

  const navItems = useMemo(() => navigationItems(pages), [pages]);
  const PageComponent = current ? lazyPage(current) : null;

  return (
    <>
      <a
        className="docs-skip"
        href="#main-content"
        onClick={(event) => {
          event.preventDefault();
          mainRef.current?.focus();
          mainRef.current?.scrollIntoView({ block: 'start' });
        }}
      >Skip to content</a>
      <header className="docs-header">
        <button
          type="button"
          className="docs-nav-toggle"
          aria-expanded={navOpen}
          aria-controls="docs-navigation-wrap"
          onClick={() => setNavOpen((open) => !open)}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
          <span>Menu</span>
        </button>
        <a className="docs-brand" href="#/getting-started"><strong>DeskUI</strong><span>documentation</span></a>
        <SearchBox loadSearch={loadSearch} onNavigate={navigate} />
        <label className="docs-theme-picker">
          <span>Theme</span>
          <select value={theme} onChange={(event) => setTheme(event.target.value)}>
            {themes.map((item) => <option key={item.id} value={item.id}>{item.text}</option>)}
          </select>
        </label>
      </header>
      {navOpen && <button type="button" className="docs-nav-backdrop" aria-label="Close navigation" onClick={() => setNavOpen(false)} />}
      <div className="docs-body">
        <div id="docs-navigation-wrap" className={navOpen ? 'docs-nav-wrap is-open' : 'docs-nav-wrap'}>
          <Sidebar
            items={navItems}
            selected={current?.slug ?? null}
            onSelect={(slug) => { if (slug) navigate(slug); }}
            width={236}
            className="docs-sidebar"
            header={<span className="docs-sidebar-title">Contents</span>}
          />
        </div>
        <main id="main-content" className="docs-main" tabIndex={-1} ref={mainRef}>
          <Suspense fallback={<div className="docs-loading docs-page-loading" role="status">Loading page…</div>}>
            {current ? <PageComponent section={route.section} loadProps={loadProps} /> : <NotFound slug={route.slug} />}
          </Suspense>
        </main>
      </div>
    </>
  );
}

export default function DocsApp({ pages, loadProps, loadSearch }) {
  const [theme, setTheme] = useState(readTheme);
  useEffect(() => saveTheme(theme), [theme]);
  return (
    <DeskUIProvider locale="en" theme={theme} className="docs-root">
      <Shell pages={pages} loadProps={loadProps} loadSearch={loadSearch} theme={theme} setTheme={setTheme} />
    </DeskUIProvider>
  );
}
