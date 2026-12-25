import React, { useState } from 'react';
import { Sidebar } from 'deskui/Sidebar';

const labels = {
  dashboard: 'Dashboard',
  stock: 'Stock levels',
  reorder: 'Reorder queue',
  purchasing: 'Purchasing',
  reports: 'Reports',
};

export default function SidebarExample() {
  const [selected, setSelected] = useState('dashboard');
  const items = [
    { id: 'dashboard', text: 'Dashboard', icon: 'home' },
    '-',
    { type: 'title', text: 'Operations' },
    {
      id: 'inventory', text: 'Inventory', icon: 'warehouse', badge: 3, open: true, items: [
        { id: 'stock', text: 'Stock levels' },
        { id: 'reorder', text: 'Reorder queue', badge: 12 },
      ],
    },
    { id: 'purchasing', text: 'Purchasing', icon: 'box' },
    { id: 'reports', text: 'Reports', icon: 'chart' },
  ];

  return (
    <div style={{ display: 'flex', height: 335, border: '1px solid var(--dui-border)' }}>
      <Sidebar items={items} selected={selected} onSelect={setSelected}
        header={<strong>Inventory</strong>} footer={(collapsed) => (collapsed ? null : 'North dock')} />
      <main style={{ padding: 16 }}>
        <h3 style={{ marginTop: 0 }}>{labels[selected] || 'Inventory'}</h3>
        <p>Select a leaf item, open a branch, or collapse the sidebar with its top button.</p>
      </main>
    </div>
  );
}
