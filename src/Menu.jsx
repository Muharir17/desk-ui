import React, { useState, useRef, useCallback } from 'react';
import { Popup } from './Popup.jsx';
import { Icon } from './Icon.jsx';
import { cx } from './utils.js';

/**
 * Format item menu:
 * { id, text, icon, hotkey, disabled, checked, items: [...submenu], onClick }
 * atau '-' / { type: 'separator' } untuk garis pemisah.
 */
const isSep = (it) => it === '-' || (it && it.type === 'separator');

export function MenuList({ items, x, y, flipX, flipY, onSelect, onClose, ignoreRef, nested = false }) {
  const [sub, setSub] = useState(null);
  const timer = useRef();

  const enter = (it, i, e) => {
    const r = e.currentTarget.getBoundingClientRect();
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setSub(it.items && !it.disabled ? { i, r } : null), it.items ? 90 : 160);
  };
  const pick = (it, i, e) => {
    if (it.disabled) return;
    if (it.items) { setSub({ i, r: e.currentTarget.getBoundingClientRect() }); return; }
    if (it.onClick) it.onClick(it);
    if (onSelect) onSelect(it.id, it);
    if (onClose) onClose();
  };

  return (
    <Popup x={x} y={y} flipX={flipX} flipY={flipY} portal={!nested}
      onClose={nested ? null : onClose} ignoreRef={ignoreRef} className="dui-menu" >
      <div role="menu">
        {items.map((it, i) => isSep(it)
          ? <div key={'s' + i} className="dui-menu-sep" role="separator" />
          : (
            <div key={it.id ?? i} role="menuitem" aria-disabled={it.disabled || undefined}
              className={cx('dui-menu-item', it.disabled && 'is-disabled', sub && sub.i === i && 'is-open')}
              onMouseEnter={(e) => enter(it, i, e)} onClick={(e) => pick(it, i, e)}>
              <span className="dui-menu-ico">
                {it.checked ? <Icon name="check" /> : it.icon ? <Icon name={it.icon} /> : null}
              </span>
              <span className="dui-menu-text">{it.text}</span>
              <span className="dui-menu-key">{it.hotkey}</span>
              <span className="dui-menu-arrow">{it.items && <Icon name="chevron-right" size={14} />}</span>
            </div>
          ))}
      </div>
      {sub && items[sub.i] && items[sub.i].items && (
        <MenuList nested items={items[sub.i].items} x={sub.r.right - 2} y={sub.r.top - 4}
          flipX={sub.r.left + 2} flipY={sub.r.bottom + 4} onSelect={onSelect} onClose={onClose} />
      )}
    </Popup>
  );
}

/** Bilah menu aplikasi: Berkas, Edit, Tampilan, ... */
export function MenuBar({ items, onSelect, className, children }) {
  const [open, setOpen] = useState(null);
  const [rect, setRect] = useState(null);
  const bar = useRef(null);
  const openAt = (i, el) => { setOpen(i); setRect(el.getBoundingClientRect()); };
  const close = useCallback(() => setOpen(null), []);

  return (
    <div className={cx('dui-menubar', className)} ref={bar} role="menubar">
      {items.map((it, i) => (
        <div key={it.id ?? i} role="menuitem" tabIndex={0}
          className={cx('dui-menubar-item', open === i && 'is-open')}
          onClick={(e) => (open === i ? close() : openAt(i, e.currentTarget))}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === 'ArrowDown') openAt(i, e.currentTarget); }}
          onMouseEnter={(e) => { if (open !== null && open !== i) openAt(i, e.currentTarget); }}>
          {it.text}
        </div>
      ))}
      <div className="dui-spacer" />
      {children}
      {open !== null && rect && (
        <MenuList items={items[open].items} x={rect.left} y={rect.bottom} flipY={rect.top}
          onSelect={onSelect} onClose={close} ignoreRef={bar} />
      )}
    </div>
  );
}
