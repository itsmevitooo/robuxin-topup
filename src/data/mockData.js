export const STORE_STATS = {
  totalOrders: '18.420+',
  avgProcessTime: '5–15 Menit',
  rating: '4.9/5.0',
  stockAvailable: 425000,
  queueCount: 3,
};

export const ROBUX_PACKAGES = [
  { id: 'rbx-100', amount: 100, price: 14500, popular: false, tag: 'Hemat' },
  { id: 'rbx-250', amount: 250, price: 35500, popular: false, tag: null },
  { id: 'rbx-500', amount: 500, price: 69000, popular: true, tag: 'Terlaris' },
  { id: 'rbx-1000', amount: 1000, price: 135000, popular: true, tag: 'Best Value' },
  { id: 'rbx-2500', amount: 2500, price: 332000, popular: false, tag: null },
  { id: 'rbx-5000', amount: 5000, price: 655000, popular: false, tag: 'Sultan' },
];

export const DELIVERY_METHODS = [
  {
    id: 'username',
    name: 'Via Username (Group Payout)',
    badge: 'Instan Masuk',
    feeNote: 'Tanpa potongan pajak tambahan (0%)',
    taxRate: 0,
    eta: '5–15 Menit (Syarat: Gabung Group > 14 Hari)',
    stockStatus: 'Stok Tersedia',
    shortDesc:
      'Cukup masukkan Username Roblox Anda. Robux langsung masuk ke saldo tanpa masa pending.',
    requiresGamepass: false,
    requiresLogin: false,
  },
  {
    id: 'gamepass',
    name: 'Via Gamepass',
    badge: 'Paling Populer',
    feeNote: 'Pajak Roblox 30% (atur harga sesuai panduan)',
    taxRate: 0.3,
    eta: '5–7 Hari Pending Roblox',
    stockStatus: 'Tersedia Banyak',
    shortDesc:
      'Buat Gamepass di game/place Anda, lalu kirimkan tautannya. Aman tanpa perlu login akun.',
    requiresGamepass: true,
    requiresLogin: false,
  },
  {
    id: 'login',
    name: 'Via Login Akun',
    badge: 'Proses Cepat',
    feeNote: 'Tanpa potongan pajak (0%)',
    taxRate: 0,
    eta: '10–20 Menit Diproses Admin',
    stockStatus: 'Tersedia',
    shortDesc:
      'Admin membantu proses top up langsung ke akun Anda dengan aman dan terjaga kerahasiaannya.',
    requiresGamepass: false,
    requiresLogin: true,
  },
];

export const PAYMENT_METHODS = [
  { id: 'qris', name: 'QRIS (Semua E-Wallet & M-Banking)', fee: 1000, code: 'QRIS' },
  { id: 'va_bca', name: 'BCA Virtual Account', fee: 2500, code: 'BCA VA' },
  { id: 'va_mandiri', name: 'Mandiri Virtual Account', fee: 2500, code: 'Mandiri VA' },
  { id: 'ewallet_dana', name: 'DANA / OVO / GoPay', fee: 1500, code: 'E-Wallet' },
];

export const PROMO_CODES = {
  RBXBARU: { discount: 5000, label: 'Diskon Pengguna Baru (Rp 5.000)' },
  HEMAT10: { discount: 10000, label: 'Promo Spesial (Rp 10.000)' },
};

export const TESTIMONIALS = [
  {
    id: 1,
    name: 'Raka Pratama',
    username: '@rakaplays_id',
    amount: '1.000 Robux',
    method: 'Gamepass',
    rating: 5,
    date: '2 jam lalu',
    comment:
      'Tampilan webnya bersih banget dan gampang dipahami. Baru pertama kali beli via Gamepass, panduannya jelas jadi langsung berhasil!',
  },
  {
    id: 2,
    name: 'Nadia Putri',
    username: '@nadiacraft',
    amount: '500 Robux',
    method: 'Group Payout',
    rating: 5,
    date: '5 jam lalu',
    comment:
      'Prosesnya cepat banget, kurang dari 10 menit Robux sudah masuk. CS juga ramah pas ditanya soal status pesanan.',
  },
  {
    id: 3,
    name: 'Dimas Arya',
    username: '@dimas_blox99',
    amount: '2.500 Robux',
    method: 'Gamepass',
    rating: 5,
    date: '1 hari lalu',
    comment:
      'Sudah langganan di sini 4 kali. Harga transparan, tidak ada biaya tersembunyi, dan fitur lacak invoice-nya sangat membantu.',
  },
];

export const INITIAL_ORDERS = [
  {
    id: 'INV-20261207-001',
    createdAt: '2026-12-07T08:30:00+07:00',
    username: 'rakaplays_id',
    methodId: 'gamepass',
    methodName: 'Gamepass (Via Link)',
    gamepassUrl: 'https://www.roblox.com/game-pass/84729103/Donate-1000',
    robuxAmount: 1000,
    subtotal: 135000,
    gatewayFee: 1000,
    discount: 5000,
    total: 131000,
    paymentMethod: 'QRIS (Semua E-Wallet & M-Banking)',
    contact: '081234567890',
    status: 'completed', // waiting_payment | payment_received | processing | completed
    expiresAt: '2026-12-07T09:30:00+07:00',
  },
  {
    id: 'INV-20261207-002',
    createdAt: '2026-12-07T09:45:00+07:00',
    username: 'nadiacraft',
    methodId: 'group_payout',
    methodName: 'Group Payout',
    gamepassUrl: '',
    robuxAmount: 500,
    subtotal: 69000,
    gatewayFee: 2500,
    discount: 0,
    total: 71500,
    paymentMethod: 'BCA Virtual Account',
    contact: '089876543210',
    status: 'processing',
    expiresAt: '2026-12-07T10:45:00+07:00',
  },
  {
    id: 'INV-20261207-003',
    createdAt: '2026-12-07T10:15:00+07:00',
    username: 'raka_alt2026',
    methodId: 'username',
    methodName: 'Via Username (Group Payout)',
    gamepassUrl: '',
    robuxAmount: 250,
    subtotal: 35500,
    gatewayFee: 1000,
    discount: 0,
    total: 36500,
    paymentMethod: 'QRIS (Semua E-Wallet & M-Banking)',
    contact: '6281234567890',
    status: 'waiting_payment',
    expiresAt: '2026-12-07T11:15:00+07:00',
  },
];

export const INITIAL_SAVED_USERNAMES = [
  { id: 'u1', username: 'rakaplays_id', note: 'Akun Utama' },
  { id: 'u2', username: 'raka_alt2026', note: 'Akun Kedua' },
];

export const FAQ_ITEMS = [
  {
    q: 'Berapa lama Robux masuk setelah pembayaran berhasil?',
    a: 'Untuk metode Group Payout, Robux masuk dalam 5–15 menit setelah pembayaran diverifikasi. Untuk metode Gamepass, kami memproses pembelian Gamepass Anda dalam 5–15 menit, lalu Robux akan masuk ke saldo Anda setelah masa pending resmi dari sistem Roblox selesai (sekitar 5–7 hari).',
  },
  {
    q: 'Apakah aman membeli Robux di sini? Apakah butuh password akun?',
    a: '100% aman. Kami TIDAK PERNAH meminta password, PIN, atau cookie akun Roblox Anda. Semua pengiriman dilakukan melalui tautan Gamepass atau sistem Group Payout resmi.',
  },
  {
    q: 'Bagaimana jika saya salah memasukkan Username Roblox atau link Gamepass?',
    a: 'Segera hubungi Customer Service kami melalui WhatsApp dengan menyertakan Nomor Invoice sebelum status berubah menjadi "Sedang Diproses". Jika pesanan sudah diproses ke username yang salah, dana tidak dapat dikembalikan.',
  },
  {
    q: 'Mengapa harga Gamepass yang harus dibuat lebih tinggi dari jumlah Robux yang dibeli?',
    a: 'Roblox memotong pajak sebesar 30% untuk setiap transaksi Gamepass. Jangan khawatir, panduan kami akan menghitungkan otomatis nominal harga Gamepass yang harus Anda atur agar Robux bersih yang Anda terima tetap sesuai pesanan.',
  },
  {
    q: 'Bagaimana cara mengajukan komplain jika ada kendala?',
    a: 'Anda dapat menghubungi tim CS kami di halaman Kontak & Bantuan dengan menyertakan Nomor Invoice dan bukti transfer. Tim kami aktif setiap hari pukul 08.00 – 23.00 WIB.',
  },
];

export function formatIDR(amount) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(amount);
}
