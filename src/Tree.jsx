import React, { useMemo, useState } from 'react';
import { Icon } from './Icon.jsx';
import { cx, useControlled, walk } from './utils.js';

/**
 * Tree view. data: [{ id, text, icon, open, items: [...] }]
 * checkboxes: tampilkan kotak centang tiga-status (anak ikut tercentang).
 */
export function Tree({
  data, selected, defaultSelected = null, onSelect, checkboxes = false, checked, defaultChecked = [],
  onCheck, onDoubleClick, onContextMenu, className, style, indent = 16,
}) {
  const [exp, setExp] = useState(() => { const s = new Set(); walk(data, (n) => n.open && s.add(n.id)); return s; });
  const [sel, setSel] = useControlled(selected, defaultSelected, onSelect);
  const [chk, setChk] = useControlled(checked, defaultChecked, onCheck);
  const chkSet = useMemo(() => new Set(chk), [chk]);

  const flat = useMemo(() => {
    const out = [];
    const go = (nodes, level, parent) => nodes.forEach((n) => {
      out.push({ n, level, parent });
      if (n.items && n.items.length && exp.has(n.id)) go(n.items, level + 1, n);
    });
    go(data, 0, null);
    return out;
  }, [data, exp]);

  const toggle = (id) => setExp((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });

  const leafState = (n) => {
    if (!n.items || !n.items.length) return chkSet.has(n.id) ? 'on' : 'off';
    const st = n.items.map(leafState);
    if (st.every((x) => x === 'on')) return 'on';
    if (st.every((x) => x === 'off')) return 'off';
    return 'some';
  };
  const setCheck = (n) => {
    const on = leafState(n) !== 'on';
    const ids = []; walk([n], (x) => ids.push(x.id));
    const s = new Set(chk);
    ids.forEach((id) => (on ? s.add(id) : s.delete(id)));
    setChk([...s]);
  };

  const onKey = (e) => {
    const i = flat.findIndex((f) => f.n.id === sel);
    const cur = flat[i];
    if (e.key === 'ArrowDown') setSel(flat[Math.min(flat.length - 1, i + 1)].n.id);
    else if (e.key === 'ArrowUp') setSel(flat[Math.max(0, i - 1)].n.id);
    else if (e.key === 'ArrowRight' && cur && cur.n.items) { if (!exp.has(cur.n.id)) toggle(cur.n.id); else if (flat[i + 1]) setSel(flat[i + 1].n.id); }
    else if (e.key === 'ArrowLeft' && cur) { if (exp.has(cur.n.id)) toggle(cur.n.id); else if (cur.parent) setSel(cur.parent.id); }
    else if (e.key === ' ' && cur && checkboxes) setCheck(cur.n);
    else if (e.key === 'Enter' && cur && onDoubleClick) onDoubleClick(cur.n);
    else return;
    e.preventDefault();
  };

  return (
    <div className={cx('dui-tree', className)} style={style} tabIndex={0} onKeyDown={onKey} role="tree">
      {flat.map(({ n, level }) => {
        const kids = n.items && n.items.length;
        const open = exp.has(n.id);
        const st = checkboxes ? leafState(n) : null;
        return (
          <div key={n.id} role="treeitem" aria-expanded={kids ? open : undefined} aria-selected={sel === n.id}
            className={cx('dui-tree-row', sel === n.id && 'is-selected')}
            style={{ paddingLeft: 4 + level * indent }}
            onClick={() => setSel(n.id)}
            onDoubleClick={() => { if (kids) toggle(n.id); if (onDoubleClick) onDoubleClick(n); }}
            onContextMenu={(e) => { setSel(n.id); if (onContextMenu) onContextMenu(e, n); }}>
            <span className="dui-tree-twisty" onClick={(e) => { e.stopPropagation(); if (kids) toggle(n.id); }}>
              {kids ? <Icon name={open ? 'chevron-down' : 'chevron-right'} size={14} /> : null}
            </span>
            {checkboxes && (
              <span className={cx('dui-check-box is-sm', st === 'on' && 'is-on', st === 'some' && 'is-some')}
                onClick={(e) => { e.stopPropagation(); setCheck(n); }} />
            )}
            <Icon name={n.icon || (kids ? (open ? 'folder-open' : 'folder') : 'file')} className="dui-tree-icon" />
            <span className="dui-tree-text">{n.text}</span>
            {n.badge != null && <span className="dui-badge">{n.badge}</span>}
          </div>
        );
      })}
    </div>
  );
}
