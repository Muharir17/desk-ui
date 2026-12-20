// Data contoh untuk demo (dibuat acak dengan seed tetap)
let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const pick = (a) => a[Math.floor(rnd() * a.length)];

export const CATEGORIES = ['Elektronik', 'Alat tulis', 'Furnitur', 'Perkakas', 'Konsumsi'];
export const WAREHOUSES = ['Banjarmasin', 'Banjarbaru', 'Martapura'];

const NAMES = {
  Elektronik: ['Monitor 24"', 'Keyboard mekanik', 'Mouse nirkabel', 'Printer laser', 'UPS 1200VA', 'Router Wi-Fi', 'Webcam HD', 'Proyektor'],
  'Alat tulis': ['Kertas A4 80g', 'Map plastik', 'Pulpen gel', 'Stapler besar', 'Spidol papan', 'Amplop cokelat', 'Buku agenda', 'Tinta printer'],
  Furnitur: ['Kursi kerja', 'Meja lipat', 'Lemari arsip', 'Rak besi', 'Meja rapat', 'Kursi tamu', 'Papan tulis', 'Loker'],
  Perkakas: ['Bor listrik', 'Kunci pas set', 'Tangga aluminium', 'Obeng set', 'Gerinda', 'Kabel roll 10m', 'Lampu kerja', 'Gergaji'],
  Konsumsi: ['Air mineral galon', 'Kopi bubuk', 'Gula pasir', 'Teh celup', 'Tisu kotak', 'Sabun cuci', 'Gelas plastik', 'Biskuit'],
};
const PRICE = { Elektronik: [150, 4500], 'Alat tulis': [3, 80], Furnitur: [250, 3500], Perkakas: [40, 1500], Konsumsi: [5, 60] };

export function makeProducts(n = 1200) {
  const out = [];
  for (let i = 1; i <= n; i++) {
    const kategori = pick(CATEGORIES);
    const [a, b] = PRICE[kategori];
    const d = new Date(2026, 0, 1 + Math.floor(rnd() * 350));
    out.push({
      id: i,
      kode: 'PRD-' + String(i).padStart(5, '0'),
      nama: pick(NAMES[kategori]) + ' ' + pick(['A', 'B', 'C', 'Pro', 'Lite', 'XL', '']).trim(),
      kategori,
      gudang: pick(WAREHOUSES),
      stok: Math.floor(rnd() * 400),
      harga: Math.round((a + rnd() * (b - a))) * 1000,
      masuk: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`,
      aktif: rnd() > 0.12,
      catatan: '',
    });
  }
  return out;
}

const rp = new Intl.NumberFormat('id-ID');
export const rupiah = (v) => 'Rp ' + rp.format(v || 0);
export const num = (v) => rp.format(v || 0);
export const dmy = (iso) => (iso ? iso.split('-').reverse().join('/') : '');
