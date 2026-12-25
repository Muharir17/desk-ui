import React, { useState } from 'react';
import { Button } from 'deskui/Button';
import { Dialog } from 'deskui/Dialog';

export default function CustomDialogExample() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <div>
      <Button icon="edit" onClick={() => setOpen(true)}>Rename part</Button>
      <Dialog open={open} title="Rename part" icon="edit" width={380} onClose={close}
        footer={(
          <>
            <Button onClick={close}>Cancel</Button>
            <Button variant="primary" onClick={close}>Save</Button>
          </>
        )}>
        <label htmlFor="docs-part-name" style={{ display: 'grid', gap: 6 }}>
          Part name
          <input id="docs-part-name" className="dui-input" defaultValue="Copper bearing" />
        </label>
      </Dialog>
    </div>
  );
}
