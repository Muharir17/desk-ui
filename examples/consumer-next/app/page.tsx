import { cx, parseISODate } from 'deskui/utils';
import { gridToCSV } from 'deskui/grid-utils';
import { ClientDemo } from '../components/ClientDemo';

export default function Page() {
  const iso = parseISODate('2026-12-20')?.toISOString().slice(0, 10);
  const csv = gridToCSV([{ id: 'name', header: 'Nama' }], [{ id: 1, name: 'server' }]);
  return (
    <main className={cx('next-consumer', iso && 'ready')}>
      <h1>Fixture Next.js App Router</h1>
      <p data-testid="server-csv">{csv}</p>
      <ClientDemo />
    </main>
  );
}
