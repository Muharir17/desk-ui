import React, { useState } from 'react';
import { Tree } from 'deskui/Tree';

const initial = [
  {
    id: 'active',
    text: 'Active sprints',
    open: true,
    items: [
      { id: 's1', text: 'Sprint 12', badge: 8 },
      { id: 's2', text: 'Sprint 13', badge: 5 },
    ],
  },
  {
    id: 'backlog',
    text: 'Backlog',
    open: true,
    items: [
      { id: 'b1', text: 'Ideas' },
      { id: 'b2', text: 'Bugs' },
      { id: 'b3', text: 'Tech debt' },
    ],
  },
  { id: 'done', text: 'Done' },
];

export default function DragTree() {
  const [data, setData] = useState(initial);
  return (
    <Tree data={data} onMove={setData} aria-label="Sprint planning" style={{ maxWidth: 320 }} />
  );
}
