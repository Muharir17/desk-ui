import { walk } from './utils.js';

export function withLoadedChildren(nodes, records) {
  const next = nodes.map((node) => {
    const children = node.items ?? records.get(node.id)?.items;
    if (!children) return node;
    const items = withLoadedChildren(children, records);
    return items === node.items ? node : { ...node, items };
  });
  return next.some((node, i) => node !== nodes[i]) ? next : nodes;
}

export function indexTree(nodes) {
  const index = new Map();
  walk(nodes, (node, _level, parent) => index.set(node.id, { node, parent }));
  return index;
}

export function acceptsChildren(items, index) {
  const ids = new Set(index.keys());
  function visit(nodes) {
    return Array.isArray(nodes) && nodes.every((node) => {
      const id = node?.id;
      if ((typeof id !== 'string' && typeof id !== 'number') || ids.has(id)) return false;
      ids.add(id);
      return node.items == null || visit(node.items);
    });
  }
  return visit(items);
}

function parentPath(parent, index) {
  const path = [];
  while (parent) {
    path.unshift(parent.id);
    parent = index.get(parent.id).parent;
  }
  return path;
}

function updateChildren(nodes, path, update) {
  if (!path.length) return update(nodes);
  const [parentId, ...rest] = path;
  return nodes.map((node) => node.id === parentId
    ? { ...node, items: updateChildren(node.items ?? [], rest, update) }
    : node);
}

export function describeTreeMove(nodes, index, sourceId, targetId, position, loadsChildren) {
  if (sourceId === targetId) return null;
  const source = index.get(sourceId), target = index.get(targetId);
  if (!source || !target) return null;

  const inside = position === 'inside';
  if (inside && loadsChildren && target.node.hasChildren && target.node.items == null) return null;
  const parent = inside ? target.node : target.parent;
  if (parentPath(parent, index).includes(sourceId)) return null;

  const siblings = parent ? (parent.items ?? []) : nodes;
  let indexInParent = inside ? siblings.length : siblings.indexOf(target.node) + Number(position === 'after');
  if (source.parent === parent) {
    const from = siblings.indexOf(source.node);
    if (from < indexInParent) indexInParent--;
    if (from === indexInParent) return null;
  }
  return { sourceId, targetId, position, parentId: parent?.id ?? null, index: indexInParent };
}

export function applyTreeMove(nodes, index, move) {
  const source = index.get(move.sourceId);
  const parent = index.get(move.parentId)?.node;
  const removed = updateChildren(nodes, parentPath(source.parent, index), (siblings) =>
    siblings.filter((node) => node !== source.node));
  return updateChildren(removed, parentPath(parent, index), (siblings) => [
    ...siblings.slice(0, move.index), source.node, ...siblings.slice(move.index),
  ]);
}
