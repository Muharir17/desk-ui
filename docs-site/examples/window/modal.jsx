import React, { useRef, useState } from 'react';
import { Button } from 'deskui/Button';
import { Desktop, Window } from 'deskui/Window';

export default function ModalWindowExample() {
  const cancel = useRef(null);
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <div>
      <Button variant="danger" icon="trash" onClick={() => setOpen(true)}>Delete item</Button>
      <Desktop style={{ height: 245, marginTop: 12, border: '1px solid var(--dui-border)' }}>
        {open && (
          <Window modal title="Delete item" icon="warning" x={28} y={22} width={360} height={190}
            initialFocusRef={cancel} onClose={close} padded
            footer={(
              <>
                <Button ref={cancel} onClick={close}>Cancel</Button>
                <Button variant="danger" onClick={close}>Delete</Button>
              </>
            )}>
            This modal window keeps focus inside itself while it is open. Escape and Cancel both close the demonstration.
          </Window>
        )}
      </Desktop>
    </div>
  );
}
