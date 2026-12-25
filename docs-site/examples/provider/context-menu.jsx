import React, { useState } from 'react';
import { DeskUIProvider, useContextMenu } from 'deskui/Provider';

function ContextArea() {
  const menu = useContextMenu();
  const [last, setLast] = useState('Right-click the panel to open a context menu.');
  const open = (event) => menu(event, [
    { id: 'rename', text: 'Rename', icon: 'edit' },
    { id: 'duplicate', text: 'Duplicate', icon: 'copy' },
    '-',
    { id: 'delete', text: 'Delete', icon: 'trash' },
  ], (id) => setLast(`Selected: ${id}`));

  return (
    <div
      onContextMenu={open}
      style={{ margin: 14, padding: 22, border: '1px dashed var(--dui-border-strong)', borderRadius: 'var(--dui-radius)', background: 'var(--dui-surface-2)', userSelect: 'none' }}
    >
      {last}
    </div>
  );
}

export default function ContextMenuExample() {
  return (
    <DeskUIProvider locale="en" theme="flat" style={{ minHeight: 120 }}>
      <ContextArea />
    </DeskUIProvider>
  );
}
