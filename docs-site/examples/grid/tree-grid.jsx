import React from 'react';
import { Grid } from 'deskui/Grid';

const columns = [
  { id: 'name', header: 'Name', width: 260 },
  { id: 'size', header: 'Size', type: 'number', width: 100, format: (v) => (v == null ? '' : `${v} KB`), summary: 'sum' },
  { id: 'modified', header: 'Modified', width: 120 },
];

const files = [
  {
    id: 'docs',
    name: 'Documents',
    open: true,
    modified: 'Dec 20',
    items: [
      { id: 'docs/spec', name: 'spec.md', size: 18, modified: 'Dec 18' },
      { id: 'docs/notes', name: 'notes.md', size: 6, modified: 'Dec 20' },
    ],
  },
  {
    id: 'src',
    name: 'Source',
    items: [
      {
        id: 'src/app',
        name: 'app',
        modified: 'Dec 22',
        items: [
          { id: 'src/app/main', name: 'main.jsx', size: 4, modified: 'Dec 22' },
          { id: 'src/app/grid', name: 'grid.jsx', size: 21, modified: 'Dec 21' },
        ],
      },
      { id: 'src/index', name: 'index.js', size: 2, modified: 'Dec 15' },
    ],
  },
  { id: 'readme', name: 'README.md', size: 9, modified: 'Dec 10' },
];

export default function TreeGrid() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 320 }}>
      <Grid columns={columns} data={files} treeColumn="name" />
    </div>
  );
}
