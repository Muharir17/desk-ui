import React from 'react';
import { MenuBar } from 'deskui/Menu';
import { StatusBar, StatusItem, ToolButton, ToolSeparator, Toolbar } from 'deskui/Button';
import { Grid } from 'deskui/Grid';

const columns = [
  { id: 'name', header: 'Product', filter: 'text' },
  { id: 'stock', header: 'Stock', align: 'right', type: 'number' },
  { id: 'status', header: 'Status', filter: 'select', filterOptions: ['Active', 'Paused'] },
];

const rows = [
  { id: 1, name: 'Wireless keyboard', stock: 42, status: 'Active' },
  { id: 2, name: 'USB-C hub', stock: 18, status: 'Active' },
  { id: 3, name: 'Monitor arm', stock: 7, status: 'Paused' },
];

export default function FirstScreen() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 260, border: '1px solid var(--dui-border)', background: 'var(--dui-surface)' }}>
      <MenuBar
        items={[
          { text: 'File', items: [{ id: 'new', text: 'New product', hotkey: 'Ctrl+N' }, { id: 'export', text: 'Export' }] },
          { text: 'View', items: [{ id: 'refresh', text: 'Refresh' }] },
        ]}
        onSelect={() => {}}
      />
      <Toolbar>
        <ToolButton icon="plus" text="New" />
        <ToolButton icon="edit" text="Edit" />
        <ToolSeparator />
        <ToolButton icon="refresh" text="Refresh" />
      </Toolbar>
      <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
        <Grid columns={columns} data={rows} rowNumbers selection="multi" />
      </div>
      <StatusBar>
        <StatusItem>3 products</StatusItem>
        <StatusItem grow>Ready</StatusItem>
        <StatusItem icon="check">Saved</StatusItem>
      </StatusBar>
    </div>
  );
}
