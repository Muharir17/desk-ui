import React from 'react';
import { DeskUIProvider, useMessage } from 'deskui/Provider';
import { Button } from 'deskui/Button';

function MessageButtons() {
  const message = useMessage();
  return (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', padding: 14 }}>
      <Button onClick={() => message('Draft saved')}>Information</Button>
      <Button variant="primary" onClick={() => message({ type: 'success', title: 'Saved', text: 'All changes were saved.' })}>Success</Button>
      <Button variant="danger" onClick={() => message({ type: 'error', text: 'The server rejected the change.', expire: 6000 })}>Error</Button>
    </div>
  );
}

export default function Messages() {
  return (
    <DeskUIProvider locale="en" theme="flat" style={{ minHeight: 132 }}>
      <MessageButtons />
    </DeskUIProvider>
  );
}
