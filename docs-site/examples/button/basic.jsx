import React from 'react';
import { Button, ButtonGroup } from 'deskui/Button';

export default function BasicButtons() {
  return (
    <div style={{ display: 'grid', gap: 14, maxWidth: 560 }}>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <Button>Default</Button>
        <Button variant="primary">Primary</Button>
        <Button variant="danger">Danger</Button>
        <Button variant="flat">Flat</Button>
        <Button disabled>Disabled</Button>
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <Button icon="save">Save</Button>
        <Button icon="download" size="sm">Small</Button>
        <Button icon="print" size="lg">Large</Button>
        <Button icon="trash" title="Delete selection" aria-label="Delete selection" />
      </div>
      <ButtonGroup>
        <Button icon="undo" title="Undo" aria-label="Undo" />
        <Button icon="redo" title="Redo" aria-label="Redo" />
        <Button icon="copy" title="Copy" aria-label="Copy" />
      </ButtonGroup>
      <div style={{ maxWidth: 280 }}><Button block variant="primary">Full width action</Button></div>
    </div>
  );
}
