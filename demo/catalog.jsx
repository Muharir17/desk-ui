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

export default function Catalog({ data, onOpenProduct }) {
  const [cats, setCats] = useState([]);
  const [price, setPrice] = useState([0, 5000000]);
  const [order, setOrder] = useState('nama');
  const [size, setSize] = useState(24);
  const [page, setPage] = useState(0);
  const rows = useMemo(() => {
    let r = data.filter((x) => x.harga >= price[0] && x.harga <= price[1]);
    if (cats.length) r = r.filter((x) => cats.includes(x.kategori));
    const key = { nama: (x) => x.nama, harga: (x) => -x.harga, stok: (x) => x.stok }[order];
    return [...r].sort((a, b) => { const x = key(a), y = key(b); return typeof x === 'number' ? x - y : x.localeCompare(y); });
  }, [data, cats, price, order]);
  const pages = Math.max(1, Math.ceil(rows.length / size));
  const cur = Math.min(page, pages - 1);
  const shown = rows.slice(cur * size, cur * size + size);

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <Toolbar className="flex-wrap gap-y-1 h-auto">
        <ToolLabel>Kategori</ToolLabel>
        <MultiCombo options={CATEGORIES} value={cats} onChange={(v) => { setCats(v); setPage(0); }} placeholder="Semua kategori" className="w-64" />
        <ToolSeparator />
        <ToolLabel>Harga</ToolLabel>
        <div className="w-56 -mt-3"><Slider range min={0} max={5000000} step={50000} value={price} onChange={(v) => { setPrice(v); setPage(0); }} format={(v) => (v >= 1e6 ? (v / 1e6).toFixed(1) + ' jt' : Math.round(v / 1000) + ' rb')} label="Rentang harga" /></div>
        <ToolSpacer />
        <ToolLabel>Urutkan</ToolLabel>
        <ToggleGroup size="sm" value={order} onChange={setOrder} options={[{ value: 'nama', text: 'Nama' }, { value: 'harga', text: 'Termahal' }, { value: 'stok', text: 'Stok' }]} />
      </Toolbar>
      <DataView data={shown} minItemWidth={210} onItemDoubleClick={(r) => onOpenProduct(r.id)} template={(r) => (
        <div className="flex flex-col gap-2">
          <div className="flex items-start gap-2">
            <div className="size-10 rounded-dui grid place-items-center bg-dui-surface-2 text-dui-accent flex-none border border-dui-border"><Icon name={CAT_ICON[r.kategori]} size={20} /></div>
            <div className="min-w-0">
              <div className="font-semibold truncate" title={r.nama}>{r.nama}</div>
              <div className="text-xs text-dui-muted">{r.kode} · {r.kategori}</div>
            </div>
          </div>
          <div className="flex items-end justify-between gap-2">
            <div className="text-lg font-bold tabular-nums text-dui-accent">{rupiah(r.harga)}</div>
            <span className={`text-[11px] px-1.5 py-0.5 rounded-full border ${r.stok < 20 ? 'border-dui-danger text-dui-danger' : 'border-dui-border text-dui-muted'}`}>stok {r.stok}</span>
          </div>
          <div className="text-xs text-dui-muted flex items-center gap-1"><Icon name="warehouse" size={12} />{r.gudang} · masuk {dmy(r.masuk)}</div>
        </div>
      )} emptyText="Tidak ada produk pada rentang ini." />
      <Pagination total={rows.length} pageSize={size} page={cur} onChange={setPage} onPageSizeChange={setSize} pageSizes={[12, 24, 48, 96]} />
    </div>
  );
}

