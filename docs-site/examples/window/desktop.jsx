import React, { useState } from 'react';
import { Button } from 'deskui/Button';
import { Desktop, Window } from 'deskui/Window';

export default function DesktopWindowExample() {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <Button icon="window" onClick={() => setOpen(true)} disabled={open}>Open editor window</Button>
      <Desktop style={{ height: 350, marginTop: 12, border: '1px solid var(--dui-border)' }}>
        {open && (
          <Window title="Inventory editor" icon="edit" x={24} y={22} width={360} height={235}
            minWidth={280} minHeight={180} onClose={() => setOpen(false)} padded
            footer="Drag the title bar, resize an edge, or minimize this window to the taskbar.">
            <p style={{ marginTop: 0 }}><strong>Copper bearing</strong></p>
            <p>Reorder point: 40 units. Preferred warehouse: North dock.</p>
          </Window>
        )}
      </Desktop>
    </div>
  );
}
