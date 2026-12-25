import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useDeskUI } from './providerContext.js';
import { useBrowserLayoutEffect } from './useBrowserLayoutEffect.js';
import { placeTooltip, setDescribedBy } from './tooltipLayer.js';

const CLOSE_DELAY = 120;
const QUICK_DELAY = 60;
const WARM_MS = 800;
let lastClose = 0;

const emptyText = (text) => text == null || text === false || text === '' ||
  (Array.isArray(text) && text.length === 0);
const words = (text) => String(text ?? '').replace(/\s+/g, ' ').trim();

/* =========================================================================
   Tooltip — bungkus elemen apa saja.
   ========================================================================= */
export function Tooltip({ text, children, placement = 'bottom', delay = 400, disabled = false }) {
  const ctx = useDeskUI();
  const id = useId();
  const anchor = useRef(null);
  const tip = useRef(null);
  const timer = useRef();
  const closeTimer = useRef();
  const described = useRef(null);
  const openRef = useRef(false);
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState({ x: 0, y: 0, placement, visibility: 'hidden' });
  const empty = emptyText(text);

  const clearDescription = useCallback(() => {
    if (described.current) setDescribedBy(described.current, id, false);
    described.current = null;
  }, [id]);

  const close = useCallback(() => {
    clearTimeout(timer.current);
    clearTimeout(closeTimer.current);
    const wasOpen = openRef.current;
    openRef.current = false;
    setOpen(false);
    clearDescription();
    if (wasOpen) lastClose = Date.now();
  }, [clearDescription]);

  const scheduleClose = useCallback(() => {
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(close, CLOSE_DELAY);
  }, [close]);

  const menuOpen = () => {
    const el = anchor.current;
    return Boolean(el?.matches('[aria-haspopup="menu"][aria-expanded="true"]') || el?.querySelector('[aria-haspopup="menu"][aria-expanded="true"]'));
  };

  const start = (event) => {
    if (disabled || empty) return;
    if (event.type === 'pointerenter' && event.pointerType === 'touch') return;
    if (event.type === 'focus') {
      try {
        if (!event.target.matches(':focus-visible')) return;
      } catch {
        return;
      }
    }
    clearTimeout(timer.current);
    clearTimeout(closeTimer.current);
    const quick = Date.now() < lastClose + WARM_MS;
    timer.current = setTimeout(() => {
      if (!anchor.current?.isConnected || menuOpen()) return;
      openRef.current = true;
      setOpen(true);
    }, quick ? Math.min(delay, QUICK_DELAY) : delay);
  };

  const leave = (event) => {
    if (event.relatedTarget?.nodeType && tip.current?.contains(event.relatedTarget)) return;
    scheduleClose();
  };

  useBrowserLayoutEffect(() => {
    if (!open) return;
    const el = anchor.current;
    const node = tip.current;
    if (!el?.isConnected || !node) return;
    const rect = el.getBoundingClientRect();
    const next = placeTooltip(rect, node.offsetWidth, node.offsetHeight, placement, {
      width: window.innerWidth,
      height: window.innerHeight,
    });
    setPos({ ...next, visibility: 'visible' });
  }, [open, placement, text]);

  useEffect(() => {
    if (disabled || empty) close();
  }, [disabled, empty, close]);

  useEffect(() => {
    if (!open) return undefined;
    const doc = anchor.current.ownerDocument;
    const key = (event) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      close();
    };
    // Isi tooltip kaya boleh berisi tombol; klik di dalamnya tidak menutup tooltip.
    const down = (event) => { if (!tip.current?.contains(event.target)) close(); };
    doc.addEventListener('scroll', close, true);
    doc.addEventListener('pointerdown', down, true);
    doc.addEventListener('keydown', key, true);
    window.addEventListener('resize', close);
    return () => {
      doc.removeEventListener('scroll', close, true);
      doc.removeEventListener('pointerdown', down, true);
      doc.removeEventListener('keydown', key, true);
      window.removeEventListener('resize', close);
    };
  }, [open, close]);

  useEffect(() => {
    const el = anchor.current;
    if (!open || !el || typeof MutationObserver === 'undefined') return undefined;
    const observer = new MutationObserver(() => {
      if (!el.isConnected || (children != null && el.childNodes.length === 0) || menuOpen()) close();
    });
    observer.observe(el.ownerDocument.documentElement, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['aria-expanded'],
    });
    return () => observer.disconnect();
  }, [open, children, close]);

  useEffect(() => {
    if (!open) return undefined;
    const host = anchor.current;
    const target = host?.childElementCount === 1 ? host.firstElementChild : host;
    const content = words(tip.current?.textContent);
    const labelled = (target.getAttribute('aria-labelledby') || '').split(/\s+/).filter(Boolean)
      .map((x) => target.ownerDocument.getElementById(x)?.textContent || '').join(' ');
    const name = words(target.getAttribute('aria-label') || labelled || target.textContent);
    if (content && content !== name) {
      described.current = target;
      setDescribedBy(target, id, true);
    }
    return clearDescription;
  }, [open, id, clearDescription]);

  useEffect(() => () => {
    clearTimeout(timer.current);
    clearTimeout(closeTimer.current);
    clearDescription();
  }, [clearDescription]);

  return (
    <span ref={anchor} className="dui-tip-anchor" data-off={disabled || empty || undefined}
      onPointerEnter={start} onPointerLeave={leave} onFocus={start} onBlur={leave}>
      {children}
      {open && !empty && ctx?.layer && createPortal(
        <div ref={tip} id={id} role="tooltip" className="dui-tooltip dui-tooltip-rich"
          data-placement={pos.placement} onPointerEnter={() => clearTimeout(closeTimer.current)} onPointerLeave={scheduleClose}
          style={{ position: 'fixed', left: pos.x, top: pos.y, visibility: pos.visibility }}>
          {text}
        </div>,
        ctx.layer,
      )}
    </span>
  );
}
