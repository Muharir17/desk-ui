import React from 'react';
import { Tree } from 'deskui/Tree';

const CHILDREN = {
  inbox: [
    { id: 'inbox/today', text: 'Today' },
    { id: 'inbox/week', text: 'This week' },
  ],
  archive: [
    { id: 'archive/2024', text: '2024' },
    { id: 'archive/2023', text: '2023' },
  ],
};

const data = [
  { id: 'inbox', text: 'Inbox', hasChildren: true, open: true },
  { id: 'archive', text: 'Archive', hasChildren: true },
  { id: 'trash', text: 'Trash', items: [] },
];

// Simulates a slow endpoint returning the children of one folder.
function loadChildren(node, signal) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => resolve(CHILDREN[node.id] ?? []), 400);
    signal.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(new DOMException('Aborted', 'AbortError'));
    });
  });
}

export default function LazyTree() {
  return (
    <Tree data={data} loadChildren={loadChildren} aria-label="Mail folders" style={{ maxWidth: 320 }} />
  );
}
