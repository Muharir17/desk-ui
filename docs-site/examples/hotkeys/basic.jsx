import React, { useState } from 'react';
import { useHotkeys } from 'deskui/Hotkeys';
import { MenuBar } from 'deskui/Menu';

export default function HotkeysExample() {
  const [count, setCount] = useState(0);
  const rename = () => setCount((value) => value + 1);

  useHotkeys([
    { id: 'rename-item', keys: 'F2', handler: rename },
  ]);

  return (
    <div>
      <MenuBar
        items={[{
          id: 'edit', text: 'Edit', items: [
            { id: 'rename-item', text: 'Rename selected item' },
          ],
        }]}
        onSelect={(id) => id === 'rename-item' && rename()}
      />
      <p style={{ margin: '10px 0 0' }}>
        Press <kbd>F2</kbd> or choose the menu command. Rename ran <output aria-live="polite">{count}</output> times.
      </p>
    </div>
  );
}
