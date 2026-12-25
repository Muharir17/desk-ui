import React, { useRef, useState } from 'react';
import { Button } from 'deskui/Button';
import { MenuList } from 'deskui/Menu';

export default function StandaloneMenuExample() {
  const trigger = useRef(null);
  const [position, setPosition] = useState(null);
  const [status, setStatus] = useState('No action selected');

  const open = () => {
    const rect = trigger.current.getBoundingClientRect();
    setPosition({ x: rect.left, y: rect.bottom + 4, flipY: rect.top - 4 });
  };
  const close = () => setPosition(null);
  const select = (id) => {
    setStatus(`Selected ${id}`);
    close();
  };

  return (
    <div>
      <Button ref={trigger} icon="more" aria-haspopup="menu" aria-expanded={Boolean(position)}
        onClick={() => (position ? close() : open())}>
        Item actions
      </Button>
      <span aria-live="polite" style={{ marginLeft: 12, fontSize: 12 }}>{status}</span>
      {position && (
        <MenuList
          items={[
            { id: 'duplicate', text: 'Duplicate', icon: 'copy' },
            { id: 'move', text: 'Move to warehouse', icon: 'warehouse' },
            '-',
            { id: 'archive', text: 'Archive', icon: 'box' },
          ]}
          x={position.x} y={position.y} flipY={position.flipY}
          onSelect={select} onClose={close} ignoreRef={trigger} triggerRef={trigger}
        />
      )}
    </div>
  );
}
