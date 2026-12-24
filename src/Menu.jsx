import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Popup } from './Popup.jsx';
import { Icon } from './Icon.jsx';
import { directItems, navigationTarget } from './keyboardNavigation.js';
import { ariaShortcuts, hotkeyLabel, useHotkeyLabels } from './hotkeyStore.js';
import { useLocale } from './locale.js';
import { isActiveModal, nextTabStop } from './modalFocus.js';
import { cx } from './utils.js';

const isSep = (item) => item === '-' || item?.type === 'separator';

export function MenuList({
  items, x, y, flipX, flipY, onSelect, onClose, ignoreRef, nested = false,
  focus = 'first', labelledBy, triggerRef, onBack, onAdjacent, onTab, closeAll,
}) {
  const { t } = useLocale();
  const labels = useHotkeyLabels();
  // Menu konteks dirender Provider, jadi scope diambil dari modal aktif, bukan dari context.
  const hotkeys = [...labels].find(([scope]) => isActiveModal(scope, document))?.[1];
  const [sub, setSub] = useState(null);
  const timer = useRef();
  const opener = useRef(null);
  const baseId = useId();
  const setMenu = useCallback((node) => {
    if (!node || !focus) return;
    opener.current = triggerRef?.current ?? node.ownerDocument.activeElement;
    queueMicrotask(() => {
      if (!node.isConnected) return;
      const entries = directItems(node, 'menuitem');
      (entries[focus === 'last' ? entries.length - 1 : 0] ?? node).focus();
    });
  }, [focus, triggerRef]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const close = (restore) => {
    if (restore && opener.current?.isConnected) opener.current.focus();
    onClose?.();
  };
  const dismiss = closeAll ?? close;
  const leave = (event) => {
    const origin = opener.current;
    const target = origin?.isConnected ? nextTabStop(origin, event.shiftKey) : null;
    close(true);
    if (target) {
      event.preventDefault();
      target.focus();
    }
  };

  const openSub = (item, index, element, initialFocus) => {
    clearTimeout(timer.current);
    setSub(item.items?.length && !item.disabled
      ? { index, rect: element.getBoundingClientRect(), element, focus: initialFocus }
      : null);
  };
  const hover = (item, index, element) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => openSub(item, index, element, false), item.items ? 90 : 160);
  };
  const back = () => {
    sub?.element?.focus();
    setSub(null);
  };
  const pick = (item, index, element) => {
    if (item.disabled) return;
    if (item.items?.length) {
      openSub(item, index, element, 'first');
      return;
    }
    const active = element.ownerDocument.activeElement;
    item.onClick?.(item);
    onSelect?.(item.id, item);
    dismiss(element.ownerDocument.activeElement === active);
  };
  const onKeyDown = (event, item, index) => {
    const { key, currentTarget } = event;
    if (key === 'Tab') {
      (onTab ?? leave)(event);
      return;
    }
    if (key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      if (onBack) onBack();
      else close(true);
      return;
    }
    if (!item) return;
    if (key === 'Enter' || key === ' ') {
      event.preventDefault();
      pick(item, index, currentTarget);
    } else if (key === 'ArrowRight' && item.items?.length) {
      event.preventDefault();
      openSub(item, index, currentTarget, 'first');
    } else if (key === 'ArrowLeft' && onBack) {
      event.preventDefault();
      onBack();
    } else if ((key === 'ArrowLeft' || key === 'ArrowRight') && onAdjacent) {
      event.preventDefault();
      onAdjacent(key === 'ArrowRight' ? 1 : -1);
    } else {
      const target = navigationTarget(event, directItems(currentTarget.parentElement, 'menuitem'), 'ArrowUp', 'ArrowDown');
      if (!target) return;
      event.preventDefault();
      clearTimeout(timer.current);
      setSub(null);
      target.focus();
    }
  };

  return (
    <Popup x={x} y={y} flipX={flipX} flipY={flipY} portal={!nested}
      onClose={nested || !onClose ? undefined : () => close(false)} ignoreRef={ignoreRef} className="dui-menu">
      <div ref={setMenu} role="menu" tabIndex={-1}
        aria-labelledby={labelledBy} aria-label={labelledBy ? undefined : t('menuLabel')}
        onKeyDown={(e) => { if (e.target === e.currentTarget) onKeyDown(e); }}>
        {items.map((item, index) => {
          if (isSep(item)) return <div key={`separator-${index}`} className="dui-menu-sep" role="separator" />;
          const expanded = sub?.index === index;
          const id = `${baseId}-${index}`;
          const hasSubmenu = Boolean(item.items?.length);
          const combos = item.hotkey === undefined && !hasSubmenu ? hotkeys?.get(item.id) : undefined;
          return (
            <React.Fragment key={item.id ?? index}>
              <div id={id} role={item.checked === undefined ? 'menuitem' : 'menuitemcheckbox'} tabIndex={-1}
                aria-checked={item.checked} aria-disabled={item.disabled || undefined}
                aria-keyshortcuts={combos && ariaShortcuts(combos)}
                aria-haspopup={hasSubmenu ? 'menu' : undefined} aria-expanded={hasSubmenu ? expanded : undefined}
                className={cx('dui-menu-item', item.disabled && 'is-disabled', expanded && 'is-open')}
                onMouseEnter={(e) => hover(item, index, e.currentTarget)}
                onClick={(e) => pick(item, index, e.currentTarget)}
                onKeyDown={(e) => onKeyDown(e, item, index)}>
                <span className="dui-menu-ico">{item.checked ? <Icon name="check" /> : item.icon ? <Icon name={item.icon} /> : null}</span>
                <span className="dui-menu-text" data-dui-label>{item.text}</span>
                <span className="dui-menu-key" aria-hidden={combos ? true : undefined}>{combos ? hotkeyLabel(combos[0]) : item.hotkey}</span>
                <span className="dui-menu-arrow">{hasSubmenu && <Icon name="chevron-right" size={14} />}</span>
              </div>
              {expanded && hasSubmenu && (
                <MenuList nested items={item.items} x={sub.rect.right - 2} y={sub.rect.top - 4}
                  flipX={sub.rect.left + 2} flipY={sub.rect.bottom + 4} onSelect={onSelect}
                  focus={sub.focus} labelledBy={id} onBack={back} onAdjacent={onAdjacent}
                  onTab={onTab ?? leave} closeAll={dismiss} />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </Popup>
  );
}

export function MenuBar({ items, onSelect, className, children }) {
  const [open, setOpen] = useState(null);
  const [current, setCurrent] = useState(null);
  const bar = useRef(null);
  const trigger = useRef(null);
  const id = useId();
  const { t } = useLocale();
  const item = open == null ? null : items[open.index];
  const tabStop = items[current] ? current : Math.max(0, items.findIndex((entry) => !entry.disabled));
  const close = useCallback(() => setOpen(null), []);
  const openAt = (index, element, focus = 'first') => {
    const entry = items[index];
    if (!entry.items?.length || entry.disabled) { close(); return; }
    trigger.current = element;
    setOpen({ index, rect: element.getBoundingClientRect(), focus });
  };
  const pick = (index, element) => {
    const entry = items[index];
    if (entry.disabled) return;
    if (entry.items?.length) {
      if (open?.index === index) close();
      else openAt(index, element);
    } else {
      close();
      entry.onClick?.(entry);
      onSelect?.(entry.id, entry);
    }
  };
  const onKeyDown = (event, index) => {
    const { key, currentTarget } = event;
    if (key === 'Enter' || key === ' ') {
      event.preventDefault();
      pick(index, currentTarget);
    } else if (key === 'ArrowDown' || key === 'ArrowUp') {
      event.preventDefault();
      openAt(index, currentTarget, key === 'ArrowUp' ? 'last' : 'first');
    } else if (key === 'Tab') {
      close();
    } else {
      const entries = directItems(bar.current, 'menuitem');
      const target = navigationTarget(event, entries, 'ArrowLeft', 'ArrowRight');
      if (!target) return;
      event.preventDefault();
      target.focus();
      if (open) openAt(entries.indexOf(target), target);
    }
  };
  const adjacent = (direction) => {
    const entries = directItems(bar.current, 'menuitem');
    const index = (open.index + direction + entries.length) % entries.length;
    const target = entries[index];
    if (!target) return;
    target.focus();
    openAt(index, target);
  };

  return (
    <div className={cx('dui-menubar', className)}>
      <div className="dui-menubar-list" ref={bar} role="menubar" aria-label={t('menuBarLabel')}>
        {items.map((entry, index) => {
          const expanded = open?.index === index && Boolean(entry.items?.length);
          return (
            <div key={entry.id ?? index} id={`${id}-${index}`} role="menuitem"
              tabIndex={tabStop === index ? 0 : -1}
              aria-haspopup={entry.items?.length ? 'menu' : undefined}
              aria-expanded={entry.items?.length ? expanded : undefined} aria-disabled={entry.disabled || undefined}
              className={cx('dui-menubar-item', expanded && 'is-open')}
              onFocus={() => setCurrent(index)}
              onClick={(e) => pick(index, e.currentTarget)}
              onKeyDown={(e) => onKeyDown(e, index)}
              onMouseEnter={(e) => {
                if (open && !entry.disabled && entry.items?.length && open.index !== index) openAt(index, e.currentTarget);
              }}>
              {entry.text}
            </div>
          );
        })}
      </div>
      <div className="dui-spacer" />
      {children}
      {item?.items?.length > 0 && (
        <MenuList key={open.index} items={item.items} x={open.rect.left} y={open.rect.bottom} flipY={open.rect.top}
          focus={open.focus} labelledBy={`${id}-${open.index}`} triggerRef={trigger}
          onAdjacent={adjacent} onSelect={onSelect} onClose={close} ignoreRef={bar} />
      )}
    </div>
  );
}
