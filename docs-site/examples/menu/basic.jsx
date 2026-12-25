import React, { useState } from 'react';
import { MenuBar } from 'deskui/Menu';

export default function MenuBarExample() {
  const [gridVisible, setGridVisible] = useState(true);
  const [status, setStatus] = useState('Choose a command');

  const items = [
    {
      id: 'file', text: 'File', items: [
        { id: 'new', text: 'New item', icon: 'plus' },
        { id: 'open', text: 'Open…', icon: 'folder-open' },
        '-',
        {
          id: 'import', text: 'Import', items: [
            { id: 'import-csv', text: 'From CSV' },
            { id: 'import-xlsx', text: 'From Excel' },
          ],
        },
        { id: 'delete', text: 'Delete', icon: 'trash', disabled: true },
      ],
    },
    {
      id: 'edit', text: 'Edit', items: [
        { id: 'undo', text: 'Undo', icon: 'undo' },
        { id: 'redo', text: 'Redo', icon: 'redo' },
      ],
    },
    {
      id: 'view', text: 'View', items: [
        { id: 'grid', text: 'Show grid lines', checked: gridVisible },
      ],
    },
  ];

  const select = (id) => {
    if (id === 'grid') {
      setGridVisible((visible) => !visible);
      setStatus(`Grid lines ${gridVisible ? 'hidden' : 'shown'}`);
    } else {
      setStatus(`Selected ${id}`);
    }
  };

  return (
    <MenuBar items={items} onSelect={select}>
      <span aria-live="polite" style={{ alignSelf: 'center', paddingInline: 8, fontSize: 12 }}>{status}</span>
    </MenuBar>
  );
}
