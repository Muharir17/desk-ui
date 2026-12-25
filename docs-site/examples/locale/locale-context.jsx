import React from 'react';
import { DeskUIProvider, useLocale } from 'deskui/Provider';
import { Button } from 'deskui/Button';

function LocalizedControls() {
  const { t, formatNumber } = useLocale();
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 14 }}>
      <Button>{t('cancel')}</Button>
      <span>{formatNumber(2450.5)}</span>
    </div>
  );
}

export default function LocaleContextExample() {
  return (
    <div style={{ display: 'grid', gap: 8, gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))' }}>
      <DeskUIProvider locale="en" theme="flat" style={{ border: '1px solid var(--dui-border)' }}><LocalizedControls /></DeskUIProvider>
      <DeskUIProvider locale="id" theme="flat" style={{ border: '1px solid var(--dui-border)' }}><LocalizedControls /></DeskUIProvider>
    </div>
  );
}
