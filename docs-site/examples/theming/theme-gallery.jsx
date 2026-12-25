import React from 'react';
import { DeskUIProvider } from 'deskui/Provider';
import { Button, Progress, StatusBar, StatusItem } from 'deskui/Button';

const themes = ['flat', 'flat-dark', 'classic', 'mac', 'high-contrast'];

export default function ThemeGallery() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
      {themes.map((theme) => (
        <DeskUIProvider key={theme} locale="en" theme={theme} style={{ minHeight: 128, border: '1px solid var(--dui-border-strong)' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: 12, flex: 1 }}>
            <strong>{theme}</strong>
            <div><Button variant="primary">Primary</Button> <Button>Default</Button></div>
            <Progress value={64} />
            <StatusBar><StatusItem>Ready</StatusItem></StatusBar>
          </div>
        </DeskUIProvider>
      ))}
    </div>
  );
}
