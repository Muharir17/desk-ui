import React, { useEffect, useRef, useState } from 'react';
import { useBrowserLayoutEffect } from './useBrowserLayoutEffect.js';
import { createPortal } from 'react-dom';
import { useDeskUI } from './providerContext.js';
import { isActiveModal, useModalPopup } from './modalFocus.js';
import { cx } from './utils.js';

/**
 * Lapisan melayang (dropdown, menu, daftar combo) dengan posisi tetap di layar.
 * x, y      : posisi kiri-atas yang diinginkan
 * flipX     : jika tidak muat di kanan, tepi kanan popup diletakkan di sini
 * flipY     : jika tidak muat di bawah, tepi bawah popup diletakkan di sini
 * ignoreRef : elemen yang klik-nya tidak menutup popup (mis. tombol pemicu)
 * portal    : false untuk popup bersarang (submenu) agar tetap di dalam induknya
 */
export function Popup({ x, y, flipX, flipY, minWidth, onClose, ignoreRef, portal = true, className, style, children, onKeyDown }) {
  const ctx = useDeskUI();
  const ref = useRef(null);
  const modal = useModalPopup(ref, portal && Boolean(ctx?.layer), Boolean(onClose));
  const [pos, setPos] = useState({ left: x, top: y, visibility: 'hidden' });

  useBrowserLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const w = el.offsetWidth, h = el.offsetHeight;
    const vw = window.innerWidth, vh = window.innerHeight;
    let left = x, top = y;
    if (left + w > vw - 4) left = flipX != null ? flipX - w : vw - w - 4;
    if (top + h > vh - 4) top = flipY != null ? flipY - h : vh - h - 4;
    setPos({ left: Math.max(4, left), top: Math.max(4, top) });
  }, [x, y, flipX, flipY]);

  useEffect(() => {
    if (!onClose) return;
    const down = (e) => {
      if (ref.current && ref.current.contains(e.target)) return;
      if (ignoreRef && ignoreRef.current && ignoreRef.current.contains(e.target)) return;
      onClose();
    };
    const key = (e) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return;
      if (modal) {
        if (!isActiveModal(modal, ref.current?.ownerDocument)) return;
        if (portal) e.preventDefault();
      }
      onClose();
    };
    document.addEventListener('pointerdown', down, true);
    document.addEventListener('keydown', key);
    return () => {
      document.removeEventListener('pointerdown', down, true);
      document.removeEventListener('keydown', key);
    };
  }, [onClose, ignoreRef, modal, portal]);

  const node = (
    <div ref={ref} className={cx('dui-popup', className)} onKeyDown={onKeyDown}
      style={{ position: 'fixed', minWidth, ...pos, ...style }}>
      {children}
    </div>
  );
  if (!portal) return node;
  return ctx && ctx.layer ? createPortal(node, ctx.layer) : null;
}
