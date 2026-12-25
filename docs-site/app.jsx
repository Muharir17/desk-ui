import React, { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DeskUIProvider, useDeskUI } from 'deskui/Provider';
import { Sidebar } from 'deskui/Sidebar';
import { pageHash } from './route.js';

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

// Berkas halaman bisa gagal dimuat (jaringan putus, situs baru diperbarui).
// Tanpa batas ini galatnya mengosongkan seluruh situs.
class PageBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    pageComponents.delete(this.props.slug); // coba muat lagi saat halaman dibuka ulang
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="docs-not-found" role="alert">
        <h1>This page could not be loaded</h1>
        <p>Check your connection, then try again.</p>
        <button type="button" className="docs-small-button" onClick={() => window.location.reload()}>Try again</button>
      </div>
    );
  }
}

function lazyPage(entry) {
  if (!pageComponents.has(entry.slug)) {
    pageComponents.set(entry.slug, lazy(async () => {
      // Tampilan halaman dimuat bersama halaman pertama, bukan di JS awal.
      const [module, { DocsPage }] = await Promise.all([entry.load(), import('./page.jsx')]);
      return { default: (props) => <DocsPage {...props} page={{ ...module.default, slug: entry.slug }} entry={entry} /> };
    }));
  }
  return pageComponents.get(entry.slug);
}

function useSearchIndex(loadSearch) {
  const [index, setIndex] = useState(null);
  const load = useCallback(() => {
    searchRequest ??= Promise.all([loadSearch(), import('./search.jsx')]).then(([index, view]) => ({ rows: index.default, ...view }));
    searchRequest.then((value) => setIndex(value), () => { searchRequest = null; setIndex(false); });
  }, [loadSearch]);
  return [index, load];
}

function SearchBox({ loadSearch, onNavigate }) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const inputRef = useRef(null);
  const [index, loadIndex] = useSearchIndex(loadSearch);
  const results = useMemo(() => (index ? index.searchResults(index.rows, query) : []), [index, query]);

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
    <div className="docs-search" role="search" ref={rootRef}
      onBlur={({ relatedTarget }) => { if (relatedTarget && !rootRef.current.contains(relatedTarget)) setOpen(false); }}>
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
          {index
            ? <index.SearchResults results={results} choose={choose} move={move} dismiss={() => { inputRef.current.focus(); setOpen(false); }} />
            : <p role="status">{index === false ? 'Search could not be loaded. Type again to retry.' : 'Loading search index…'}</p>}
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
  const [collapsed, setCollapsed] = useState(false);
  const mainRef = useRef(null);
  const headerRef = useRef(null);
  const navRef = useRef(null);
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
    // Item aktif bisa berada di bawah lipatan daftar isi.
    const item = document.querySelector('.docs-sidebar [aria-current]');
    const list = item?.parentElement;
    if (list) list.scrollTop = item.offsetTop - list.offsetTop - list.clientHeight / 2;
  }, [current]);

  useEffect(() => {
    if (!route.slug || previousSlug.current === route.slug) return;
    const initial = !previousSlug.current;
    previousSlug.current = route.slug;
    if (initial) return; // biarkan Tab pertama menuju tautan lewati
    mainRef.current?.focus({ preventScroll: true });
    if (!route.section) window.scrollTo({ top: 0 });
  }, [route]);

  // Laci navigasi di layar sempit: isi di belakangnya tidak bisa difokus.
  useEffect(() => {
    if (!navOpen) return undefined;
    const behind = [headerRef.current, mainRef.current];
    const narrow = window.matchMedia('(max-width: 760px)');
    const close = () => setNavOpen(false);
    const onKey = (event) => { if (event.key === 'Escape') close(); };
    for (const el of behind) el.inert = true;
    navRef.current.querySelector('[aria-current]')?.focus();
    document.addEventListener('keydown', onKey);
    narrow.addEventListener('change', close);
    return () => {
      document.removeEventListener('keydown', onKey);
      narrow.removeEventListener('change', close);
      for (const el of behind) el.inert = false;
      headerRef.current.querySelector('button').focus();
    };
  }, [navOpen]);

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
      <header className="docs-header" ref={headerRef}>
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
        <div id="docs-navigation-wrap" ref={navRef} className={navOpen ? 'docs-nav-wrap is-open' : 'docs-nav-wrap'}>
          <Sidebar
            items={navItems}
            selected={current?.slug ?? null}
            onSelect={(slug) => { if (slug) navigate(slug); }}
            width={236}
            collapsed={collapsed && !navOpen}
            onCollapse={(next) => (navOpen ? setNavOpen(false) : setCollapsed(next))}
            className="docs-sidebar"
            header={<span className="docs-sidebar-title">Contents</span>}
          />
        </div>
        <main id="main-content" className="docs-main" tabIndex={-1} ref={mainRef}>
          <Suspense fallback={<div className="docs-loading docs-page-loading" role="status">Loading page…</div>}>
            {current
              ? <PageBoundary key={current.slug} slug={current.slug}><PageComponent section={route.section} loadProps={loadProps} /></PageBoundary>
              : <NotFound slug={route.slug} />}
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
