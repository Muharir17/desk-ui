import React, { useState } from 'react';
import { Ribbon } from 'deskui/Ribbon';

export default function RibbonExample() {
  const [status, setStatus] = useState('Choose a command');
  const tabs = [
    {
      id: 'file', text: 'File', accent: true, groups: [
        { text: 'Project', items: [{ id: 'open', text: 'Open', icon: 'folder-open' }] },
      ],
    },
    {
      id: 'home', text: 'Home', groups: [
        {
          text: 'Clipboard', items: [
            { id: 'paste', text: 'Paste', icon: 'paste' },
            '-',
            { id: 'cut', text: 'Cut', icon: 'cut', size: 'small' },
            { id: 'copy', text: 'Copy', icon: 'copy', size: 'small' },
            { id: 'undo', text: 'Undo', icon: 'undo', size: 'small' },
          ],
        },
        {
          text: 'Export', items: [
            {
              id: 'export', text: 'Export', icon: 'download', items: [
                { id: 'export-csv', text: 'CSV file' },
                { id: 'export-xlsx', text: 'Excel workbook' },
              ],
            },
            {
              type: 'custom', render: () => (
                <input aria-label="Search commands" className="dui-input" placeholder="Search" style={{ width: 120 }} />
              ),
            },
          ],
        },
      ],
    },
  ];

  return (
    <div>
      <Ribbon tabs={tabs} defaultActive="home" onClick={(id) => id && setStatus(`Selected ${id}`)} />
      <output aria-live="polite" style={{ display: 'block', padding: '8px 2px 0' }}>{status}</output>
    </div>
  );
}
