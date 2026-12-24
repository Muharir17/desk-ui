import { useRef } from 'react';
import { DeskUIProvider, Button, Grid, type GridRow } from 'deskui';
import { Input } from 'deskui/Input';
import { Combo, DatePicker } from 'deskui/Form';
import { MenuBar } from 'deskui/Menu';
import { Panel } from 'deskui/Layout';
import { gridToCSV } from 'deskui/grid-utils';
import { cx } from 'deskui/utils';

interface Row extends GridRow {
  id: number;
  name: string;
  qty: number;
}

const rows: Row[] = [
  { id: 1, name: 'Kertas', qty: 12 },
  { id: 2, name: 'Tinta', qty: 3 },
];
const columns = [
  { id: 'name', header: 'Nama', filter: 'text' as const },
  { id: 'qty', header: 'Jumlah', type: 'number' as const, summary: 'sum' as const },
];

export function App() {
  const input = useRef<HTMLInputElement>(null);
  const csv = gridToCSV(columns, rows);
  return (
    <DeskUIProvider theme="high-contrast" locale="id" className={cx('consumer-vite', csv && 'ready', 'theme-high-contrast:font-semibold')}>
      <MenuBar items={[{ text: 'Berkas', items: [{ id: 'save', text: 'Simpan' }] }]} />
      <Panel title="Fixture Vite" padded>
        <Input ref={input} icon="search" placeholder="Cari" />
        <Combo options={['Semua', 'Aktif']} defaultValue="Semua" />
        <DatePicker defaultValue="2026-12-20" />
        <Button variant="primary" onClick={() => input.current?.focus()}>Fokus</Button>
        <div style={{ height: 180 }}>
          <Grid columns={columns} data={rows} rowNumbers footerSummary />
        </div>
      </Panel>
    </DeskUIProvider>
  );
}
