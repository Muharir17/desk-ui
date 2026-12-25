import React from 'react';
import { DeskUIProvider, useMessage } from 'deskui/Provider';
import { Button } from 'deskui/Button';

function MessageDemo() {
  const message = useMessage();
  return (
    <div style={{ padding: 14 }}>
      <Button variant="primary" onClick={() => message({ type: 'success', text: 'The provider is ready.' })}>
        Show message
      </Button>
    </div>
  );
}

export default function ProviderSetup() {
  return (
    <DeskUIProvider locale="en" theme="flat-dark" style={{ minHeight: 120 }}>
      <MessageDemo />
    </DeskUIProvider>
  );
}
