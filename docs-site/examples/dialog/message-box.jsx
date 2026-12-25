import React, { useState } from 'react';
import { Button } from 'deskui/Button';
import { MessageBox } from 'deskui/Dialog';

export default function MessageBoxExample() {
  const [open, setOpen] = useState(false);
  const [result, setResult] = useState('No choice yet');
  const done = (value) => {
    setOpen(false);
    setResult(value === 'discard' ? 'Draft discarded' : 'Draft kept');
  };

  return (
    <div>
      <Button icon="warning" onClick={() => setOpen(true)}>Review draft</Button>
      <span aria-live="polite" style={{ marginLeft: 12 }}>{result}</span>
      {open && (
        <MessageBox
          type="warning" title="Discard draft?" text="The draft contains unsaved price changes."
          buttons={[
            { text: 'Discard', value: 'discard', primary: true },
            { text: 'Keep editing', value: 'keep' },
          ]}
          onDone={done}
        />
      )}
    </div>
  );
}
