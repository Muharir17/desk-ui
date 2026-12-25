import React, { useCallback, useId, useRef, useState } from 'react';
import { Icon } from './Icon.jsx';
import { navigationTarget, useTabNavigation } from './keyboardNavigation.js';
import { MenuList } from './Menu.jsx';
import { useLocale } from './locale.js';
import { ariaShortcuts, hotkeyLabel, useHotkeyLabels } from './hotkeyStore.js';
import { isActiveModal } from './modalFocus.js';
import { cx, useControlled, hasText } from './utils.js';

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
  const id = useId();
  const navigation = useTabNavigation(tab, tabs, (entry) => {
    if (entry.onClick) entry.onClick();
    else setCur(entry.id);
  });
  const pinLabel = mini ? tr('ribbonExpand') : tr('ribbonCollapse');
  return (
    <div className={cx('dui-ribbon', mini && 'is-mini', className)}>
      <div className="dui-ribbon-tabs">
        <div className="dui-ribbon-tab-list" role="tablist" aria-label={tr('ribbonTabLabel')} onBlur={navigation.onBlur}>
          {tabs.map((t, index) => (
            <div key={t.id} id={`${id}-tab-${index}`} role="tab" aria-selected={t === tab}
              aria-controls={`${id}-panel-${index}`}
              {...navigation.tab(t)}
              className={cx('dui-ribbon-tab', t === tab && 'is-active', t.accent && 'is-accent')}
              onDoubleClick={() => collapsible && setMini(!mini)}>
              {t.text}
            </div>
          ))}
        </div>
        <div className="dui-spacer" />
        {extra}
        {collapsible && (
          <button type="button" className="dui-ribbon-pin" onClick={() => setMini(!mini)}
            aria-label={pinLabel} aria-expanded={!mini} aria-controls={tab && `${id}-panel-${tabs.indexOf(tab)}`}
            data-dui-tip={pinLabel}>
            <Icon name={mini ? 'chevron-down' : 'chevron-up'} size={14} />
          </button>
        )}
      </div>
      {tabs.map((entry, index) => (
        <div key={entry.id} id={`${id}-panel-${index}`} role="tabpanel"
          aria-labelledby={`${id}-tab-${index}`} hidden={mini || entry !== tab}>
          {!mini && entry === tab && <RibbonToolbar tab={entry} labelledBy={`${id}-tab-${index}`} onClick={onClick} />}
        </div>
      ))}
    </div>
  );
}

function RibbonToolbar({ tab, labelledBy, onClick }) {
  const [focused, setFocused] = useState(null);
  const enabled = tab.groups.flatMap((group, groupIndex) => group.items.flatMap((item, index) =>
    item !== '-' && item.type !== 'custom' && !item.disabled ? [`${groupIndex}-${index}`] : [],
  ));
  const current = enabled.includes(focused) ? focused : enabled[0];
  return (
    <div className="dui-ribbon-body" role="toolbar" aria-labelledby={labelledBy}>
      {tab.groups.map((group, index) => (
        <div key={index} className="dui-ribbon-group">
          <div className="dui-ribbon-items">{renderRibbonItems(group.items, index, current, setFocused, onClick)}</div>
          <div className="dui-ribbon-gtitle">{group.text}</div>
        </div>
      ))}
    </div>
  );
}

function renderRibbonItems(items, groupIndex, current, setFocused, onClick) {
  const out = [];
  let stack = [];
  const flush = (k) => { if (stack.length) { out.push(<div key={'s' + k} className="dui-ribbon-stack">{stack}</div>); stack = []; } };
  items.forEach((it, i) => {
    if (it === '-') { flush(i); out.push(<div key={'sep' + i} className="dui-ribbon-sep" />); return; }
    if (it.type === 'custom') { flush(i); out.push(<div key={'c' + i} className="dui-ribbon-custom">{it.render()}</div>); return; }
    const focusKey = `${groupIndex}-${i}`;
    const el = <RibbonButton key={it.id ?? i} item={it} onClick={onClick}
      tabIndex={focusKey === current ? 0 : -1} onFocus={() => setFocused(focusKey)} />;
    if (it.size === 'small') { stack.push(el); if (stack.length === 3) flush(i); }
    else { flush(i); out.push(el); }
  });
  flush('end');
  return out;
}

function RibbonButton({ item, onClick, tabIndex, onFocus }) {
  const [menu, setMenu] = useState(null);
  const ref = useRef(null);
  const id = useId();
  const labels = useHotkeyLabels();
  const hotkeys = typeof document === 'undefined' ? undefined : [...labels].find(([scope]) => isActiveModal(scope, document))?.[1];
  const combos = item.hotkey === undefined && !item.items?.length ? hotkeys?.get(item.id) : undefined;
  const keyLabel = combos ? hotkeyLabel(combos[0]) : item.hotkey;
  const tip = [item.tooltip, item.text].find((text) => typeof text === 'string' && text);
  const close = useCallback(() => setMenu(null), []);
  const open = (element, focus = 'first') => setMenu({ rect: element.getBoundingClientRect(), focus });
  const large = item.size !== 'small';
  const click = (e) => {
    if (item.items?.length) { if (menu) close(); else open(e.currentTarget); return; }
    if (item.onClick) item.onClick(item);
    if (onClick) onClick(item.id, item);
  };
  const onKeyDown = (event) => {
    const { key, currentTarget } = event;
    if (item.items?.length && (key === 'ArrowDown' || key === 'ArrowUp')) {
      event.preventDefault();
      open(currentTarget, key === 'ArrowUp' ? 'last' : 'first');
      return;
    }
    const toolbar = currentTarget.closest('[role="toolbar"]');
    const entries = [...toolbar.querySelectorAll('.dui-ribbon-btn:not(:disabled)')];
    const target = navigationTarget(event, entries, 'ArrowLeft', 'ArrowRight');
    if (target) {
      event.preventDefault();
      target.focus();
    }
  };
  return (
    <>
      <button type="button" id={id} ref={ref} disabled={item.disabled}
        tabIndex={tabIndex} onFocus={onFocus} onKeyDown={onKeyDown}
        aria-haspopup={item.items?.length ? 'menu' : undefined} aria-expanded={item.items?.length ? Boolean(menu) : undefined}
        aria-pressed={item.active || undefined} aria-keyshortcuts={combos && ariaShortcuts(combos)}
        aria-label={hasText(item.text) ? undefined : tip}
        {...(tip ? { 'data-dui-tip': tip } : null)} {...(typeof keyLabel === 'string' || typeof keyLabel === 'number' ? { 'data-dui-tip-key': String(keyLabel) } : null)}
        className={cx('dui-ribbon-btn', large ? 'is-large' : 'is-small', (item.active || menu) && 'is-active')} onClick={click}>
        <Icon name={item.icon} size={large ? 26 : 16} />
        <span>{item.text}{item.items && <Icon name="chevron-down" size={10} className="dui-caret" />}</span>
      </button>
      {menu && <MenuList items={item.items} x={menu.rect.left} y={menu.rect.bottom} flipY={menu.rect.top} onClose={close} ignoreRef={ref}
        focus={menu.focus} labelledBy={id} triggerRef={ref}
        onSelect={(id, it) => onClick && onClick(id, it)} />}
    </>
  );
}

