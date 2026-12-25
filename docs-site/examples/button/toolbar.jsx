import React, { useState } from 'react';
import { ToolButton, ToolLabel, ToolMenuButton, ToolSeparator, ToolSpacer, Toolbar } from 'deskui/Button';

export default function ToolbarExample() {
  const [lastAction, setLastAction] = useState('Ready');
  const choose = (id) => setLastAction(`Selected: ${id}`);

  return (
    <div>
      <Toolbar>
        <ToolButton icon="plus" text="New" onClick={() => choose('new')} />
        <ToolMenuButton
          icon="file"
          text="File"
          items={[
            { id: 'open', text: 'Open…' },
            { id: 'save', text: 'Save', hotkey: 'Ctrl+S' },
            '-',
            { id: 'print', text: 'Print…' },
          ]}
          onSelect={choose}
        />
        <ToolSeparator />
        <ToolButton icon="edit" showText={false} text="Edit" tooltip="Edit" onClick={() => choose('edit')} />
        <ToolSpacer />
        <ToolLabel>Inventory</ToolLabel>
      </Toolbar>
      <p role="status" style={{ marginBottom: 0 }}>{lastAction}</p>
    </div>
  );
}
