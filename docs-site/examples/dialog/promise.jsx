import React, { useState } from 'react';
import { Button } from 'deskui/Button';
import { useDialog } from 'deskui/Provider';

export default function PromiseDialogExample() {
  const dialog = useDialog();
  const [result, setResult] = useState('Choose a dialog');

  const alert = async () => {
    await dialog.alert('The inventory snapshot is ready.');
    setResult('Alert acknowledged');
  };
  const confirm = async () => {
    setResult((await dialog.confirm('Publish the inventory snapshot?')) ? 'Confirmed' : 'Cancelled');
  };
  const prompt = async () => {
    const value = await dialog.prompt('Which warehouse should receive the snapshot?', { value: 'North dock' });
    setResult(value == null ? 'Prompt cancelled' : `Warehouse: ${value}`);
  };

  return (
    <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
      <Button onClick={alert}>Alert</Button>
      <Button onClick={confirm}>Confirm</Button>
      <Button onClick={prompt}>Prompt</Button>
      <output aria-live="polite">{result}</output>
    </div>
  );
}
