import React, { useState } from 'react';
import { Icon } from './Icon.jsx';
import { useLocale } from './locale.js';
import { cx, useControlled } from './utils.js';

/* =========================================================================
   Sidebar — navigasi vertikal yang bisa diciutkan menjadi ikon saja.
   items: [{ id, text, icon, badge, items: [...] }] | '-' | { type: 'title', text }
   ========================================================================= */
export function Sidebar({ items, selected, defaultSelected, onSelect, collapsed, defaultCollapsed = false, onCollapse, header, footer, width = 220, className }) {
  const { t } = useLocale();
  const [sel, setSel] = useControlled(selected, defaultSelected ?? null, onSelect);
  const [col, setCol] = useControlled(collapsed, defaultCollapsed, onCollapse);
  const [open, setOpen] = useState(() => new Set(items.filter((x) => x && x.items && x.open).map((x) => x.id)));
  const toggle = (id) => setOpen((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });

  const renderItem = (it, i, level = 0) => {
    if (it === '-') return <div key={'s' + i} className="dui-side-sep" />;
    if (it.type === 'title') return col ? <div key={'t' + i} className="dui-side-sep" /> : <div key={'t' + i} className="dui-side-title">{it.text}</div>;
    const kids = it.items && it.items.length;
    const isOpen = open.has(it.id);
    const active = sel === it.id || (kids && col && it.items.some((x) => x.id === sel));
    return (
      <React.Fragment key={it.id}>
        <div role="button" tabIndex={0} aria-label={col && typeof it.text === 'string' ? it.text : undefined}
          {...(col && typeof it.text === 'string' ? { 'data-dui-tip': it.text } : null)}
          className={cx('dui-side-item', active && 'is-active', level && 'is-sub')}
          style={!col && level ? { paddingLeft: 12 + level * 26 } : null}
          onClick={() => { if (kids && !col) toggle(it.id); else if (kids && col) { setCol(false); setOpen((s) => new Set(s).add(it.id)); } else setSel(it.id); }}
          aria-expanded={kids && !col ? isOpen : undefined} aria-current={sel === it.id ? 'page' : active ? 'true' : undefined}
          onKeyDown={(e) => {
            if (e.key !== 'Enter' && e.key !== ' ') return;
            e.preventDefault(); // Spasi menggulir halaman
            if (!e.repeat) e.currentTarget.click();
          }}>
          {it.icon ? <Icon name={it.icon} size={18} /> : <span className="dui-side-dot" />}
          {!col && <span className="dui-side-text">{it.text}</span>}
          {it.badge != null && <span className={cx('dui-side-badge', col && 'is-dot')}>{col ? '' : it.badge}</span>}
          {!col && kids ? <Icon name={isOpen ? 'chevron-down' : 'chevron-right'} size={14} className="dui-side-arrow" /> : null}
        </div>
        {!col && kids && isOpen && it.items.map((x, k) => renderItem(x, k, level + 1))}
      </React.Fragment>
    );
  };

  return (
    <nav className={cx('dui-sidebar', col && 'is-collapsed', className)} style={{ width: col ? 52 : width }}>
      <div className="dui-side-head">
        <button type="button" className="dui-side-toggle" onClick={() => setCol(!col)} aria-label={col ? t('sidebarExpand') : t('sidebarCollapse')}
          data-dui-tip={col ? t('sidebarExpand') : t('sidebarCollapse')}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
        </button>
        {!col && header}
      </div>
      <div className="dui-side-list">{items.map((it, i) => renderItem(it, i))}</div>
      {footer && <div className="dui-side-foot">{typeof footer === 'function' ? footer(col) : footer}</div>}
    </nav>
  );
}

