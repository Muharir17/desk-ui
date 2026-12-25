import React, { useState } from 'react';
import { DeskUIProvider, useDialog } from 'deskui/Provider';
import { Button } from 'deskui/Button';

function DialogButtons() {
  const dialog = useDialog();
  const [result, setResult] = useState('No dialog answer yet.');
  const confirm = async () => {
    const answer = await dialog.confirm('Delete the selected record?', { title: 'Delete record', type: 'warning' });
    setResult(answer ? 'Confirmed' : 'Cancelled');
  };
  const prompt = async () => {
    const answer = await dialog.prompt('Name the copy:', { value: 'Quarterly report copy' });
    setResult(answer == null ? 'Prompt cancelled' : `Entered: ${answer}`);
  };

  return (
    <div style={{ display: 'grid', gap: 10, padding: 14 }}>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <Button variant="danger" onClick={confirm}>Confirm delete</Button>
        <Button onClick={prompt}>Prompt for a name</Button>
      </div>
      <span role="status">{result}</span>
    </div>
  );
}

export default function Dialogs() {
  return (
    <DeskUIProvider locale="en" theme="flat" style={{ minHeight: 142 }}>
      <DialogButtons />
    </DeskUIProvider>
  );
}
