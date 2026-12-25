import React, { useEffect, useMemo, useRef, useState } from 'react';
import { pageHash } from './route.js';

let propsRequest = null;

function slugify(text) {
  return String(text).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'section';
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
    propsRequest.then((value) => { if (live) setData(value); }, () => { propsRequest = null; if (live) setData(false); });
    return () => { live = false; };
  }, [loadProps]);
  return data;
}

function PropsStatus({ data }) {
  return data === false
    ? <p role="alert">The API reference could not be loaded. Reload the page to try again.</p>
    : <p className="docs-loading" role="status">Loading API reference…</p>;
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

function scrollToSection(id) {
  document.getElementById(id)?.scrollIntoView({ block: 'start' });
}

function OnThisPage({ sections, slug }) {
  if (sections.length < 2) return null;
  return (
    <nav className="docs-toc" aria-label="On this page">
      <p>On this page</p>
      <ul>
        {sections.map((section) => <li key={section.id}><a href={pageHash(slug, section.id)} onClick={() => scrollToSection(section.id)}>{section.text}</a></li>)}
      </ul>
    </nav>
  );
}

export function DocsPage({ page, entry, section, loadProps }) {
  const contentRef = useRef(null);
  const propsData = usePropsData(loadProps);
  const notes = useMemo(() => noteSections(page), [page]);
  const sections = useMemo(() => sectionsFor(page, notes), [page, notes]);
  useEffect(() => {
    if (!section) return undefined;
    // Contoh dan tabel API datang belakangan dan menggeser bagian di bawahnya;
    // jaga posisi sampai isi selesai dimuat atau pembaca mulai bergerak sendiri.
    const observer = new ResizeObserver(() => scrollToSection(section));
    const stop = () => observer.disconnect();
    const events = ['wheel', 'touchmove', 'pointerdown', 'keydown'];
    observer.observe(contentRef.current);
    for (const name of events) window.addEventListener(name, stop, { passive: true });
    return () => {
      stop();
      for (const name of events) window.removeEventListener(name, stop);
    };
  }, [page.slug, section]);

  return (
    <div className="docs-page">
      <OnThisPage sections={sections} slug={page.slug} />
      <article className="docs-content" ref={contentRef} data-page-slug={page.slug}>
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
            {!propsData && <PropsStatus data={propsData} />}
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
            {!propsData && <PropsStatus data={propsData} />}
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
