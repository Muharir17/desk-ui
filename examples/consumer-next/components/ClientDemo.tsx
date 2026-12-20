'use client';

import { useRef } from 'react';
import { DeskUIProvider, Grid, type GridRow } from 'deskui';
import { Button } from 'deskui/Button';
import { Input } from 'deskui/Input';
import { Combo, DatePicker } from 'deskui/Form';
import { Panel } from 'deskui/Layout';

interface Row extends GridRow {
  id: number;
  name: string;
  qty: number;
}
const rows: Row[] = [{ id: 1, name: 'Server + client', qty: 7 }];
const columns = [
  { id: 'name', header: 'Nama' },
  { id: 'qty', header: 'Jumlah', type: 'number' as const },
];

export function ClientDemo() {
  const input = useRef<HTMLInputElement>(null);
  return (
    <DeskUIProvider theme="flat" locale="en">
      <Panel title="Fixture Next" padded>
        <Input ref={input} aria-label="Input Next" />
        <Combo options={['Satu', 'Dua']} defaultValue="Satu" />
        <DatePicker defaultValue="2026-12-20" />
        <Button variant="primary" onClick={() => input.current?.focus()}>Fokus input</Button>
        <div style={{ height: 160 }}>
          <Grid columns={columns} data={rows} rowNumbers />
        </div>
      </Panel>
    </DeskUIProvider>
  );
}
