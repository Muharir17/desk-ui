import React, { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { SkeletonList, SkeletonCards } from './Skeleton.jsx';
import { Icon } from './Icon.jsx';
import { MenuList } from './Menu.jsx';
import { Popup } from './Popup.jsx';
import { cx, useControlled } from './utils.js';

/* =========================================================================
   Accordion — sel bertumpuk yang bisa dibuka/tutup (seperti Layout DHTMLX).
   items: [{ id, title, icon, content, open }]; multi: boleh membuka banyak sel.
   ========================================================================= */
export function Accordion({ items, multi = false, className, style }) {
  const [open, setOpen] = useState(() => new Set(items.filter((x) => x.open).map((x) => x.id).slice(0, multi ? undefined : 1)));
  const toggle = (id) => setOpen((s) => {
    const n = new Set(multi ? s : []);
    if (s.has(id)) n.delete(id); else n.add(id);
    return n;
  });
  return (
    <div className={cx('dui-accordion', className)} style={style}>
      {items.map((it) => {
        const o = open.has(it.id);
        return (
          <section key={it.id} className={cx('dui-acc-cell', o && 'is-open')}>
            <button type="button" className="dui-acc-head" aria-expanded={o} onClick={() => toggle(it.id)}>
              {it.icon && <Icon name={it.icon} />}
              <span>{it.title}</span>
              <Icon name={o ? 'chevron-up' : 'chevron-down'} size={14} className="dui-acc-arrow" />
            </button>
            {o && <div className="dui-acc-body">{it.content}</div>}
          </section>
        );
      })}
    </div>
  );
}

