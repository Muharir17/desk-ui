import React, { useMemo, useRef, useState } from 'react';
import { Icon } from './Icon.jsx';
import { useLocale } from './locale.js';
import { applyTreeMove, describeTreeMove } from './treeData.js';
import { useBrowserLayoutEffect } from './useBrowserLayoutEffect.js';
import { useTreeData } from './useTreeData.js';
import { cx, useControlled, walk } from './utils.js';

export function Tree({ loadKey, ...props }) {
  return <TreeView key={`${typeof loadKey}:${loadKey}`} {...props} />;
}

function checkStates(nodes, checked) {
  const states = new Map();
  function visit(node) {
    let state = checked.has(node.id) ? 'on' : 'off';
    if (node.items?.length) {
      const children = node.items.map(visit);
      state = children.every((value) => value === children[0]) ? children[0] : 'some';
    }
    states.set(node.id, state);
    return state;
  }
  nodes.forEach(visit);
  return states;
}

function TreeView({
  data, selected, defaultSelected = null, onSelect, checkboxes = false, checked, defaultChecked = [],
  onCheck, onDoubleClick, onContextMenu, className, style, indent = 16,
  loadChildren, onMove, 'aria-label': label, 'aria-labelledby': labelledBy,
}) {
  const { locale, t } = useLocale();
  const [expansion, setExpansion] = useState(() => new Map());
  const [sel, setSel] = useControlled(selected, defaultSelected, onSelect);
  const [chk, setChk] = useControlled(checked, defaultChecked, onCheck);
  const chkSet = useMemo(() => new Set(chk), [chk]);
  const movable = Boolean(onMove);
  const { nodes, index, rows, records, retry } = useTreeData(data, expansion, loadChildren, movable);
  const states = useMemo(() => checkboxes ? checkStates(nodes, chkSet) : null, [checkboxes, nodes, chkSet]);
  const processedChecks = useRef(new Set());
  const drag = useRef(null);
  const [over, setOver] = useState(null);

  useBrowserLayoutEffect(() => {
    if (!checkboxes || !records.size) return;
    const next = new Set(chkSet);
    for (const [id, record] of records) {
      if (!record.items || processedChecks.current.has(id)) continue;
      processedChecks.current.add(id);
      if (next.has(id)) walk(record.items, (child) => next.add(child.id));
    }
    if (next.size !== chkSet.size) setChk([...next]);
  }, [checkboxes, chkSet, records, setChk]);

  const expand = (id, open) => setExpansion((previous) => new Map(previous).set(id, open));

  function setCheck(node) {
    const on = states.get(node.id) !== 'on';
    const next = new Set(chkSet);
    walk([node], ({ id }) => { if (on) next.add(id); else next.delete(id); });
    setChk([...next]);
  }

  function onKey(e) {
    if (e.target !== e.currentTarget || !rows.length) return;
    const i = rows.findIndex(({ node }) => node.id === sel);
    const cur = rows[i];
    if (e.key === 'ArrowDown') setSel(rows[Math.min(rows.length - 1, i + 1)].node.id);
    else if (e.key === 'ArrowUp') setSel(rows[Math.max(0, i - 1)].node.id);
    else if (e.key === 'ArrowRight' && cur?.expandable) {
      if (!cur.open) expand(cur.node.id, true);
      else if (cur.lazy && records.get(cur.node.id)?.failed) retry(cur.node.id);
      else if (rows[i + 1]?.parent === cur.node) setSel(rows[i + 1].node.id);
    } else if (e.key === 'ArrowLeft' && cur) {
      if (cur.open) expand(cur.node.id, false);
      else if (cur.parent) setSel(cur.parent.id);
    } else if (e.key === ' ' && cur && checkboxes) setCheck(cur.node);
    else if (e.key === 'Enter' && cur && onDoubleClick) onDoubleClick(cur.node);
    else return;
    e.preventDefault();
  }

  function resetDrag() {
    drag.current = null;
    setOver(null);
  }

  function proposedMove(event, targetId) {
    if (!movable || drag.current == null) return null;
    const { top, height } = event.currentTarget.getBoundingClientRect();
    const fraction = (event.clientY - top) / height;
    const position = fraction < 0.25 ? 'before' : fraction > 0.75 ? 'after' : 'inside';
    return describeTreeMove(nodes, index, drag.current, targetId, position, Boolean(loadChildren));
  }

  return (
    <div className={cx('dui-tree', className)} style={style} tabIndex={0} onKeyDown={onKey} role="tree"
      aria-label={label ?? (labelledBy ? undefined : (locale === 'id' ? 'Pohon' : 'Tree'))} aria-labelledby={labelledBy}
      onDragLeave={movable ? (e) => { if (!e.relatedTarget || !e.currentTarget.contains(e.relatedTarget)) setOver(null); } : undefined}>
      {rows.map(({ node: n, level, open, expandable, lazy }) => {
        const st = states?.get(n.id);
        const failed = lazy && records.get(n.id)?.failed;
        const target = over?.targetId === n.id ? over.position : null;
        return (
          <div key={`${typeof n.id}:${n.id}`} role="treeitem" aria-level={level + 1} aria-expanded={expandable ? open : undefined}
            aria-checked={st === 'some' ? 'mixed' : st && st === 'on'} aria-selected={sel === n.id}
            className={cx('dui-tree-row', sel === n.id && 'is-selected', target && `is-drop-${target}`)}
            style={{ paddingLeft: 4 + level * indent }}
            onClick={() => setSel(n.id)}
            onDoubleClick={() => { if (expandable) expand(n.id, !open); onDoubleClick?.(n); }}
            draggable={movable}
            onDragStart={movable ? (e) => {
              drag.current = n.id;
              e.dataTransfer.effectAllowed = 'move';
              e.dataTransfer.setData('text/plain', String(n.id));
            } : undefined}
            onDragOver={movable ? (e) => {
              const move = proposedMove(e, n.id);
              if (move) { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; }
              setOver((previous) => previous?.targetId === move?.targetId && previous?.position === move?.position ? previous : move);
            } : undefined}
            onDragEnd={movable ? resetDrag : undefined}
            onDrop={movable ? (e) => {
              const move = proposedMove(e, n.id);
              resetDrag();
              if (!move) return;
              e.preventDefault();
              if (move.position === 'inside') expand(n.id, true);
              onMove(applyTreeMove(nodes, index, move), move);
            } : undefined}
            onContextMenu={(e) => { setSel(n.id); if (onContextMenu) onContextMenu(e, n); }}>
            <span className="dui-tree-twisty" onClick={(e) => { e.stopPropagation(); if (expandable) expand(n.id, !open); }}>
              {expandable ? <Icon name={open ? 'chevron-down' : 'chevron-right'} size={14} /> : null}
            </span>
            {checkboxes && (
              <span className={cx('dui-check-box is-sm', st === 'on' && 'is-on', st === 'some' && 'is-some')}
                onClick={(e) => { e.stopPropagation(); setCheck(n); }} />
            )}
            <Icon name={n.icon || (expandable ? (open ? 'folder-open' : 'folder') : 'file')} className="dui-tree-icon" />
            <span className="dui-tree-text">{n.text}</span>
            {n.badge != null && <span className="dui-badge">{n.badge}</span>}
            {open && lazy && (failed ? (
              <span className="dui-tree-load-error">
                <span role="alert">{locale === 'id' ? 'Gagal memuat anak.' : 'Could not load children.'}</span>
                <button type="button" className="dui-linkbtn" onClick={(e) => { e.stopPropagation(); retry(n.id); }}>
                  {locale === 'id' ? 'Coba lagi' : 'Retry'}
                </button>
              </span>
            ) : <span className="dui-tree-loading" role="status">{t('loading')}</span>)}
          </div>
        );
      })}
    </div>
  );
}
