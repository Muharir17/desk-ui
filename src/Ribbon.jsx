import React, { useCallback, useRef, useState } from 'react';
import { Icon } from './Icon.jsx';
import { MenuList } from './Menu.jsx';
import { useLocale } from './locale.js';
import { cx, useControlled } from './utils.js';

/* =========================================================================
   Ribbon — bilah perintah ala Office.
   tabs: [{ id, text, groups: [{ text, items: [
     { id, text, icon, size: 'large'|'small', items: [...menu], active, disabled }
     | '-' (pemisah) | { type: 'custom', render: () => <...> }
   ]}]}]
   ========================================================================= */
export function Ribbon({ tabs, active, defaultActive, onTabChange, onClick, extra, className, collapsible = true }) {
  const { t: tr } = useLocale();
  const [cur, setCur] = useControlled(active, defaultActive ?? (tabs[0] && tabs[0].id), onTabChange);
  const [mini, setMini] = useState(false);
  const tab = tabs.find((t) => t.id === cur) || tabs[0];
  const pinLabel = mini ? tr('ribbonExpand') : tr('ribbonCollapse');
  return (
    <div className={cx('dui-ribbon', mini && 'is-mini', className)}>
      <div className="dui-ribbon-tabs" role="tablist">
        {tabs.map((t) => (
          <div key={t.id} role="tab" tabIndex={0} aria-selected={t === tab}
            className={cx('dui-ribbon-tab', t === tab && 'is-active', t.accent && 'is-accent')}
            onClick={() => { if (t.onClick) return t.onClick(); setCur(t.id); }}
            onDoubleClick={() => collapsible && setMini(!mini)}
            onKeyDown={(e) => { if (e.key === 'Enter') setCur(t.id); }}>
            {t.text}
          </div>
        ))}
        <div className="dui-spacer" />
        {extra}
        {collapsible && (
          <button type="button" className="dui-ribbon-pin" onClick={() => setMini(!mini)} title={pinLabel} aria-label={pinLabel}>
            <Icon name={mini ? 'chevron-down' : 'chevron-up'} size={14} />
          </button>
        )}
      </div>
      {!mini && tab && (
        <div className="dui-ribbon-body" role="toolbar">
          {tab.groups.map((g, gi) => (
            <div key={gi} className="dui-ribbon-group">
              <div className="dui-ribbon-items">{renderRibbonItems(g.items, onClick)}</div>
              <div className="dui-ribbon-gtitle">{g.text}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function renderRibbonItems(items, onClick) {
  const out = [];
  let stack = [];
  const flush = (k) => { if (stack.length) { out.push(<div key={'s' + k} className="dui-ribbon-stack">{stack}</div>); stack = []; } };
  items.forEach((it, i) => {
    if (it === '-') { flush(i); out.push(<div key={'sep' + i} className="dui-ribbon-sep" />); return; }
    if (it.type === 'custom') { flush(i); out.push(<div key={'c' + i} className="dui-ribbon-custom">{it.render()}</div>); return; }
    const el = <RibbonButton key={it.id ?? i} item={it} onClick={onClick} />;
    if (it.size === 'small') { stack.push(el); if (stack.length === 3) flush(i); }
    else { flush(i); out.push(el); }
  });
  flush('end');
  return out;
}

function RibbonButton({ item, onClick }) {
  const [rect, setRect] = useState(null);
  const ref = useRef(null);
  const close = useCallback(() => setRect(null), []);
  const large = item.size !== 'small';
  const click = (e) => {
    if (item.items) { setRect(rect ? null : e.currentTarget.getBoundingClientRect()); return; }
    if (item.onClick) item.onClick(item);
    if (onClick) onClick(item.id, item);
  };
  return (
    <>
      <button type="button" ref={ref} disabled={item.disabled} title={item.tooltip || item.text}
        aria-pressed={item.active || undefined}
        className={cx('dui-ribbon-btn', large ? 'is-large' : 'is-small', (item.active || rect) && 'is-active')} onClick={click}>
        <Icon name={item.icon} size={large ? 26 : 16} />
        <span>{item.text}{item.items && <Icon name="chevron-down" size={10} className="dui-caret" />}</span>
      </button>
      {rect && <MenuList items={item.items} x={rect.left} y={rect.bottom} flipY={rect.top} onClose={close} ignoreRef={ref}
        onSelect={(id, it) => onClick && onClick(id, it)} />}
    </>
  );
}

