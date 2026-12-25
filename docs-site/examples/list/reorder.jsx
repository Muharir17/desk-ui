import React, { useState } from 'react';
import { List } from 'deskui/List';

const initial = [
  { id: 'a', text: 'Write the release notes' },
  { id: 'b', text: 'Review open pull requests' },
  { id: 'c', text: 'Update the changelog' },
  { id: 'd', text: 'Tag version 0.4.0' },
  { id: 'e', text: 'Publish the announcement' },
];

export default function ReorderList() {
  const [items, setItems] = useState(initial);
  return (
    <List
      data={items}
      onReorder={setItems}
      aria-label="Release checklist"
      style={{ maxWidth: 320 }}
    />
  );
}
