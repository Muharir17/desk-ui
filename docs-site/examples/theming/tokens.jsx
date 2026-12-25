import React from 'react';
import { Button } from 'deskui/Button';

export default function Tokens() {
  return (
    <div style={{ display: 'grid', gap: 10, maxWidth: 460 }}>
      <div style={{
        padding: 14,
        border: '1px solid var(--dui-border)',
        borderRadius: 'var(--dui-radius-win)',
        background: 'var(--dui-surface-2)',
        boxShadow: 'var(--dui-shadow)',
      }}>
        <div style={{ color: 'color-mix(in srgb, var(--dui-muted) 82%, var(--dui-text))', fontSize: 12, marginBottom: 6 }}>Surface token card</div>
        <div style={{ fontWeight: 650 }}>Uses --dui-surface-2, --dui-border, and --dui-shadow</div>
      </div>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <Button variant="primary">Accent token</Button>
        <span aria-hidden="true" style={{ width: 18, height: 18, borderRadius: 4, background: 'var(--dui-muted)', flex: 'none' }} />
        <span>Swatch uses --dui-muted</span>
      </div>
    </div>
  );
}
