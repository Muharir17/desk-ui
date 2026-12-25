import React, { useRef, useState } from 'react';
import { Button } from 'deskui/Button';
import { Popup } from 'deskui/Popup';

export default function PopupExample() {
  const trigger = useRef(null);
  const [position, setPosition] = useState(null);

  const open = () => {
    const rect = trigger.current.getBoundingClientRect();
    setPosition({ x: rect.left, y: rect.bottom + 6, flipY: rect.top - 6 });
  };
  const close = () => setPosition(null);

  return (
    <div>
      <Button ref={trigger} icon="filter" aria-expanded={Boolean(position)}
        onClick={() => (position ? close() : open())}>
        Quick filters
      </Button>
      {position && (
        <Popup x={position.x} y={position.y} flipY={position.flipY} minWidth={230}
          onClose={close} ignoreRef={trigger}>
          <div style={{ padding: 10, display: 'grid', gap: 8 }}>
            <strong>Quick filters</strong>
            <label style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              <input type="checkbox" defaultChecked /> In stock
            </label>
            <label style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              <input type="checkbox" /> Needs reorder
            </label>
            <div style={{ display: 'flex', justifyContent: 'end' }}>
              <Button size="sm" variant="primary" onClick={close}>Apply</Button>
            </div>
          </div>
        </Popup>
      )}
    </div>
  );
}
