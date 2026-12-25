import React from 'react';
import { Tree } from 'deskui/Tree';

const data = [
  {
    id: 'design',
    text: 'Design',
    open: true,
    items: [
      { id: 'design/mocks', text: 'Mockups' },
      { id: 'design/icons', text: 'Icons' },
      { id: 'design/fonts', text: 'Fonts' },
    ],
  },
  {
    id: 'dev',
    text: 'Development',
    open: true,
    items: [
      { id: 'dev/frontend', text: 'Frontend' },
      { id: 'dev/backend', text: 'Backend' },
    ],
  },
  { id: 'legal', text: 'Legal' },
];

export default function CheckboxTree() {
  return (
    <Tree
      data={data}
      checkboxes
      defaultChecked={['design/mocks']}
      aria-label="Project scope"
      style={{ maxWidth: 320 }}
    />
  );
}
