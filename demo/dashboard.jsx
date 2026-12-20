import React, { useMemo, useState } from 'react';
import { Panel } from 'deskui/Layout';
import { Chart } from 'deskui/Chart';
import { List } from 'deskui/List';
import { DataView } from 'deskui/DataView';
import { Pagination } from 'deskui/Pagination';
import { Accordion } from 'deskui/Accordion';
import { Tooltip } from 'deskui/Tooltip';
import { ToggleGroup, CheckboxGroup } from 'deskui/ToggleGroup';
import { Slider } from 'deskui/Slider';
import { MultiCombo } from 'deskui/MultiCombo';
import { Avatar } from 'deskui/Avatar';
import { TimePicker } from 'deskui/TimePicker';
import { ColorPicker } from 'deskui/ColorPicker';
import { FileUpload } from 'deskui/FileUpload';
import { Icon } from 'deskui/Icon';
import { Button, ButtonGroup, Progress, Toolbar, ToolLabel, ToolSpacer, ToolSeparator } from 'deskui/Button';
import { Form, Field, FieldSet, Input, Combo, DatePicker, RadioGroup, Checkbox, Calendar, Switch } from 'deskui/Form';
import { Tree } from 'deskui/Tree';
import { useDialog, useMessage } from 'deskui/Provider';
import { CATEGORIES, WAREHOUSES, rupiah, num, dmy } from './data.js';

const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const CAT_ICON = { Elektronik: 'box', 'Alat tulis': 'edit', Furnitur: 'home', Perkakas: 'settings', Konsumsi: 'star' };

export default function Dashboard({ data, onOpenProduct }) {
  const stats = useMemo(() => {
    const perMonth = BULAN.map((b, i) => {
      const rows = data.filter((r) => Number(r.masuk.slice(5, 7)) === i + 1);
      const o = { bulan: b };
      WAREHOUSES.forEach((w) => { o[w] = rows.filter((r) => r.gudang === w).length; });
      o.nilai = rows.reduce((s, r) => s + r.stok * r.harga, 0);
      return o;
    });
    const perCat = CATEGORIES.map((c) => ({ kategori: c, nilai: data.filter((r) => r.kategori === c).reduce((s, r) => s + r.stok * r.harga, 0) }));
    const top = [...data].sort((a, b) => b.stok * b.harga - a.stok * a.harga).slice(0, 8).map((r) => ({ nama: r.nama, nilai: r.stok * r.harga }));
    const total = data.reduce((s, r) => s + r.stok * r.harga, 0);
    return { perMonth, perCat, top, total, low: data.filter((r) => r.stok < 20) };
  }, [data]);

  const [tasks, setTasks] = useState([
    { id: 1, text: 'Stok opname gudang Banjarbaru', who: 'Rahmat Hidayat', due: 'Hari ini', done: false },
    { id: 2, text: 'Verifikasi faktur pemasok ATK', who: 'Siti Aisyah', due: 'Besok', done: false },
    { id: 3, text: 'Perbarui harga kategori Elektronik', who: 'Dimas Pratama', due: 'Rabu', done: true },
    { id: 4, text: 'Laporan bulanan ke pimpinan', who: 'Nur Fadilah', due: 'Jumat', done: false },
    { id: 5, text: 'Cek barang rusak di Martapura', who: 'Ahmad Fauzi', due: 'Senin', done: false },
  ]);
  const kpis = [
    ['Total produk', num(data.length), 'box', 'Seluruh gudang'],
    ['Nilai stok', 'Rp ' + (stats.total / 1e9).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' M', 'chart', 'Harga × stok (miliar)'],
    ['Stok menipis', num(stats.low.length), 'warning', 'Stok di bawah 20'],
    ['Nonaktif', num(data.filter((r) => !r.aktif).length), 'lock', 'Tidak dijual'],
  ];

  return (
    <div className="p-3 overflow-auto flex-1 min-h-0">
      <div className="grid gap-3 grid-cols-[repeat(auto-fit,minmax(min(100%,190px),1fr))] mb-3">
        {kpis.map(([t, v, i, s], k) => (
          <div key={t} className="flex items-center gap-3 p-3 rounded-dui bg-dui-surface border border-dui-border theme-classic:shadow-[inset_-1px_-1px_#404040,inset_1px_1px_#fff] theme-classic:bg-dui-surface-2">
            <div className={`size-11 rounded-dui grid place-items-center text-white flex-none ${['bg-dui-accent', 'bg-[var(--dui-c3)]', 'bg-[var(--dui-c2)]', 'bg-[var(--dui-c4)]'][k]}`}><Icon name={i} size={22} /></div>
            <div className="min-w-0">
              <div className="text-dui-muted text-xs">{t}</div>
              <div className="text-xl font-bold tabular-nums leading-tight truncate">{v}</div>
              <div className="text-dui-muted text-[11px]">{s}</div>
            </div>
          </div>
        ))}
      </div>
      <div className="grid gap-3 grid-cols-[repeat(auto-fit,minmax(min(100%,420px),1fr))]">
        <Panel title="Produk masuk per bulan per gudang" icon="chart" padded>
          <Chart type="stacked" data={stats.perMonth} category="bulan" series={WAREHOUSES.map((w) => ({ value: w, text: w }))} height={230} axisFormat={(n) => String(Math.round(n))} format={(n) => num(n) + ' produk'} />
        </Panel>
        <Panel title="Nilai stok per kategori" icon="layers" padded>
          <Chart type="donut" data={stats.perCat} category="kategori" series={[{ value: 'nilai', text: 'Nilai stok' }]} height={230} format={rupiah} />
        </Panel>
        <Panel title="Nilai barang masuk per bulan" icon="chart" padded>
          <Chart type="area" data={stats.perMonth} category="bulan" series={[{ value: 'nilai', text: 'Nilai masuk' }]} height={220} format={rupiah} />
        </Panel>
        <Panel title="8 produk dengan nilai stok terbesar" icon="star" padded>
          <Chart type="barH" data={stats.top} category="nama" series={[{ value: 'nilai', text: 'Nilai stok', color: 'var(--dui-c5)' }]} height={220} legend={false} format={rupiah} />
        </Panel>
        <Panel title="Tugas tim (seret untuk mengurutkan)" icon="check" className="min-h-[300px]">
          <List data={tasks} onReorder={setTasks} template={(t) => (
            <>
              <span className={`dui-check-box is-sm ${t.done ? 'is-on' : ''}`} onClick={(e) => { e.stopPropagation(); setTasks((ts) => ts.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x))); }} />
              <Avatar name={t.who} size={30} />
              <div className="min-w-0 flex-1">
                <div className={`truncate ${t.done ? 'line-through opacity-60' : ''}`}>{t.text}</div>
                <div className="text-xs opacity-70">{t.who}</div>
              </div>
              <span className="text-xs opacity-70 whitespace-nowrap">{t.due}</span>
            </>
          )} />
        </Panel>
        <Panel title="Stok menipis" icon="warning" className="min-h-[300px]">
          <List data={stats.low.slice(0, 40)} onItemDoubleClick={(r) => onOpenProduct(r.id)} template={(r) => (
            <>
              <Icon name={CAT_ICON[r.kategori]} className="text-dui-accent" />
              <div className="min-w-0 flex-1"><div className="truncate">{r.nama}</div><div className="text-xs opacity-70">{r.kode} · {r.gudang}</div></div>
              <b className={`tabular-nums ${r.stok === 0 ? 'text-dui-danger' : ''}`}>{r.stok}</b>
            </>
          )} />
        </Panel>
      </div>
      <p className="text-xs text-dui-muted mt-3 mb-0">Data contoh. Klik ganda produk pada daftar "Stok menipis" untuk membukanya di Inventaris.</p>
    </div>
  );
}

