import { useEffect, useMemo, useRef, useState } from 'react';
import { useBrowserLayoutEffect } from './useBrowserLayoutEffect.js';
import { acceptsChildren, indexTree, withLoadedChildren } from './treeData.js';

const EMPTY_INDEX = new Map();

export function useTreeData(data, expansion, loadChildren, movable) {
  const [records, setRecords] = useState(() => new Map());
  const pending = useRef(new Map());
  const latest = useRef({ data, loadChildren });
  const enabled = Boolean(loadChildren);
  const nodes = useMemo(() => records.size ? withLoadedChildren(data, records) : data, [data, records]);
  const index = useMemo(() => enabled || movable || records.size ? indexTree(nodes) : EMPTY_INDEX, [enabled, movable, nodes, records]);
  const rows = useMemo(() => {
    const flat = [];
    function visit(items, level, parent) {
      for (const node of items) {
        const lazy = Boolean(enabled && node.hasChildren && node.items == null);
        const expandable = Boolean(lazy || node.items?.length);
        const open = expandable && (expansion.get(node.id) ?? Boolean(node.open));
        flat.push({ node, level, parent, lazy, expandable, open });
        if (open && node.items) visit(node.items, level + 1, node);
      }
    }
    visit(nodes, 0, null);
    return flat;
  }, [nodes, expansion, enabled]);

  useBrowserLayoutEffect(() => {
    latest.current = { data, loadChildren };
  }, [data, loadChildren]);

  useEffect(() => {
    const requests = pending.current;
    return () => {
      for (const controller of requests.values()) controller.abort();
      requests.clear();
    };
  }, []);

  useEffect(() => {
    const requests = pending.current;
    for (const [id, controller] of requests) {
      const node = index.get(id)?.node;
      if (records.has(id)) requests.delete(id);
      else if (!enabled || !node?.hasChildren || node.items != null) {
        controller.abort();
        requests.delete(id);
      }
    }
    for (const { node, open, lazy } of rows) {
      if (!open || !lazy || records.has(node.id) || requests.has(node.id)) continue;
      const controller = new AbortController();
      const { signal } = controller;
      requests.set(node.id, controller);

      async function load() {
        // StrictMode can cancel its initial effect before the request starts.
        await Promise.resolve();
        if (signal.aborted || !latest.current.loadChildren) return;
        let items;
        try {
          items = await latest.current.loadChildren(node, signal);
        } catch {
          items = null;
        }
        if (signal.aborted) return;
        setRecords((previous) => {
          if (signal.aborted || !latest.current.loadChildren) return previous;
          const current = indexTree(withLoadedChildren(latest.current.data, previous));
          const branch = current.get(node.id)?.node;
          if (!branch?.hasChildren || branch.items != null) return previous;
          const record = acceptsChildren(items, current) ? { items } : { failed: true };
          return new Map(previous).set(node.id, record);
        });
      }
      load();
    }
  }, [enabled, index, rows, records]);

  function retry(id) {
    setRecords((previous) => {
      if (!previous.get(id)?.failed) return previous;
      const next = new Map(previous);
      next.delete(id);
      return next;
    });
  }

  return { nodes, index, rows, records, retry };
}
