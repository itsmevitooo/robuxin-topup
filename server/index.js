import express from 'express';
import http from 'http';
import path from 'path';
import fs from 'fs';
import cors from 'cors';
import dotenv from 'dotenv';
import multer from 'multer';
import { Server } from 'socket.io';
import { pool } from './db.js';

dotenv.config();

const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173,http://localhost:4173')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

const corsOptions = {
  origin: allowedOrigins,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-admin-role'],
};

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: corsOptions,
});

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));
app.use(express.json());

const qrUploadDir = path.resolve('uploads/qr');
fs.mkdirSync(qrUploadDir, { recursive: true });
app.use('/uploads', express.static(path.resolve('uploads')));

const qrStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, qrUploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname) || '.png';
    cb(null, `${req.params.id}-${Date.now()}${ext}`);
  },
});
const uploadQr = multer({ storage: qrStorage });

function requireAdminRole(req, res, next) {
  const role = req.headers['x-admin-role'];
  if (role !== 'Owner' && role !== 'Admin') {
    return res.status(403).json({ message: 'Akses ditolak. Memerlukan role Owner atau Admin.' });
  }
  req.adminRole = role;
  next();
}

async function broadcastPublicReviews() {
  const [rows] = await pool.query(
    `SELECT r.id, r.invoice_code, r.rating, r.comment, r.masked_name, r.created_at, o.robux_amount, o.method_name
     FROM reviews r
     JOIN orders o ON o.invoice_code = r.invoice_code
     WHERE r.moderation_status = 'published'
     ORDER BY r.created_at DESC`
  );
  const count = rows.length;
  const avgRating = count
    ? Number((rows.reduce((s, r) => s + Number(r.rating), 0) / count).toFixed(1))
    : 0;
  io.emit('reviews:updated', { reviews: rows, avgRating, totalReviews: count });
}

// 1. Public reviews + summary
app.get('/api/reviews/public', async (_req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT r.id, r.invoice_code, r.rating, r.comment, r.masked_name, r.created_at, o.robux_amount, o.method_name
       FROM reviews r
       JOIN orders o ON o.invoice_code = r.invoice_code
       WHERE r.moderation_status = 'published'
       ORDER BY r.created_at DESC`
    );
    const totalReviews = rows.length;
    const avgRating = totalReviews
      ? Number((rows.reduce((s, r) => s + Number(r.rating), 0) / totalReviews).toFixed(1))
      : 0;
    res.json({ reviews: rows, avgRating, totalReviews });
  } catch (err) {
    res.status(500).json({ message: 'Gagal mengambil review publik', error: err.message });
  }
});

// 2. Submit new review (validated against orders & prevent duplicate per invoice)
app.post('/api/reviews', async (req, res) => {
  const { invoice_code, rating, comment, masked_name } = req.body;
  const numRating = Number(rating);
  if (!invoice_code || !comment || !Number.isInteger(numRating) || numRating < 1 || numRating > 5) {
    return res.status(400).json({ message: 'Kode invoice, rating (1-5), dan komentar wajib diisi.' });
  }

  try {
    const [orders] = await pool.query(
      'SELECT invoice_code, roblox_username, status FROM orders WHERE invoice_code = ?',
      [invoice_code.trim()]
    );
    if (orders.length === 0) {
      return res.status(404).json({ message: 'Kode invoice tidak ditemukan dalam data pesanan.' });
    }
    if (orders[0].status !== 'completed') {
      return res.status(400).json({
        message: 'Ulasan hanya dapat diberikan setelah pesanan selesai diproses.',
      });
    }

    const [existing] = await pool.query(
      'SELECT id FROM reviews WHERE invoice_code = ?',
      [invoice_code.trim()]
    );
    if (existing.length > 0) {
      return res.status(409).json({ message: 'Invoice ini sudah pernah memberikan ulasan.' });
    }

    const rawUser = orders[0].roblox_username;
    const autoMasked =
      masked_name?.trim() ||
      (rawUser.length > 3 ? `${rawUser.slice(0, 2)}***${rawUser.slice(-1)}` : `${rawUser[0]}***`);

    const [result] = await pool.query(
      `INSERT INTO reviews (invoice_code, rating, comment, masked_name, moderation_status)
       VALUES (?, ?, ?, ?, 'published')`,
      [invoice_code.trim(), Number(rating), comment.trim(), autoMasked]
    );

    await broadcastPublicReviews();
    res.status(201).json({ id: result.insertId, message: 'Ulasan berhasil dikirim!' });
  } catch (err) {
    res.status(500).json({ message: 'Gagal menyimpan ulasan', error: err.message });
  }
});

// 3. Admin: list all reviews
app.get('/api/admin/reviews', requireAdminRole, async (_req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT r.*, o.roblox_username, o.robux_amount, o.method_name
       FROM reviews r
       JOIN orders o ON o.invoice_code = r.invoice_code
       ORDER BY r.created_at DESC`
    );
    res.json({ reviews: rows });
  } catch (err) {
    res.status(500).json({ message: 'Gagal mengambil daftar review', error: err.message });
  }
});

// 4. Admin: moderate review (published | hidden | flagged)
app.patch('/api/admin/reviews/:id', requireAdminRole, async (req, res) => {
  const { moderation_status } = req.body;
  if (!['published', 'hidden', 'flagged'].includes(moderation_status)) {
    return res.status(400).json({ message: 'Status moderasi tidak valid.' });
  }
  try {
    await pool.query('UPDATE reviews SET moderation_status = ? WHERE id = ?', [
      moderation_status,
      req.params.id,
    ]);
    await broadcastPublicReviews();
    res.json({ message: 'Status moderasi diperbarui.' });
  } catch (err) {
    res.status(500).json({ message: 'Gagal memperbarui moderasi', error: err.message });
  }
});

// 5. Admin: delete review
app.delete('/api/admin/reviews/:id', requireAdminRole, async (req, res) => {
  try {
    await pool.query('DELETE FROM reviews WHERE id = ?', [req.params.id]);
    await broadcastPublicReviews();
    res.json({ message: 'Review berhasil dihapus.' });
  } catch (err) {
    res.status(500).json({ message: 'Gagal menghapus review', error: err.message });
  }
});

// 6. Payment Methods (Public & Admin)
app.get('/api/payment-methods', async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM payment_methods WHERE active = TRUE');
    res.json({ paymentMethods: rows });
  } catch (err) {
    res.status(500).json({ message: 'Gagal mengambil metode pembayaran', error: err.message });
  }
});

app.get('/api/admin/payment-methods', requireAdminRole, async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM payment_methods');
    res.json({ paymentMethods: rows });
  } catch (err) {
    res.status(500).json({ message: 'Gagal mengambil metode pembayaran', error: err.message });
  }
});

app.patch('/api/admin/payment-methods/:id', requireAdminRole, async (req, res) => {
  const { active, fee_type, fee_value, instruction, account_number, account_holder } = req.body;
  try {
    await pool.query(
      `UPDATE payment_methods
       SET active = COALESCE(?, active),
           fee_type = COALESCE(?, fee_type),
           fee_value = COALESCE(?, fee_value),
           instruction = COALESCE(?, instruction),
           account_number = COALESCE(?, account_number),
           account_holder = COALESCE(?, account_holder)
       WHERE id = ?`,
      [active, fee_type, fee_value, instruction, account_number, account_holder, req.params.id]
    );
    res.json({ message: 'Metode pembayaran diperbarui.' });
  } catch (err) {
    res.status(500).json({ message: 'Gagal memperbarui metode pembayaran', error: err.message });
  }
});

app.post(
  '/api/admin/payment-methods/:id/qr',
  requireAdminRole,
  uploadQr.single('qr_image'),
  async (req, res) => {
    if (!req.file) {
      return res.status(400).json({ message: 'File gambar QR wajib diunggah.' });
    }
    const qrUrl = `/uploads/qr/${req.file.filename}`;
    try {
      await pool.query('UPDATE payment_methods SET qr_image_url = ? WHERE id = ?', [
        qrUrl,
        req.params.id,
      ]);
      res.json({ qr_image_url: qrUrl, message: 'Gambar QR berhasil diunggah.' });
    } catch (err) {
      res.status(500).json({ message: 'Gagal menyimpan path QR', error: err.message });
    }
  }
);

// 7. Checkout (Manual Transfer / E-Wallet / QR without Midtrans VA dependency)
app.post('/api/checkout', async (req, res) => {
  const { invoice_code, roblox_username, whatsapp_number, method_name, robux_amount, subtotal, payment_method_id } =
    req.body;
  if (
    !invoice_code ||
    !roblox_username ||
    !method_name ||
    !payment_method_id ||
    Number(robux_amount) <= 0 ||
    Number(subtotal) <= 0
  ) {
    return res.status(400).json({ message: 'Data checkout tidak lengkap atau nominal tidak valid.' });
  }
  try {
    const [pmRows] = await pool.query('SELECT * FROM payment_methods WHERE id = ?', [
      payment_method_id,
    ]);
    const pm = pmRows[0];
    if (!pm) return res.status(404).json({ message: 'Metode pembayaran tidak ditemukan.' });

    const adminFee =
      pm.fee_type === 'percent'
        ? Math.round((Number(subtotal) * Number(pm.fee_value)) / 100)
        : Math.round(Number(pm.fee_value));
    const totalIdr = Math.round(Number(subtotal) + adminFee);

    await pool.query(
      `INSERT INTO orders (invoice_code, roblox_username, whatsapp_number, method_name, robux_amount, total_idr, status)
       VALUES (?, ?, ?, ?, ?, ?, 'waiting_payment')`,
      [
        invoice_code.trim(),
        roblox_username.trim(),
        whatsapp_number ? String(whatsapp_number).trim() : '',
        method_name,
        Number(robux_amount),
        totalIdr,
      ]
    );

    res.status(201).json({
      invoice_code: invoice_code.trim(),
      admin_fee: adminFee,
      total_idr: totalIdr,
      account_number: pm.account_number || '',
      account_holder: pm.account_holder || '',
      qr_image_url: pm.qr_image_url || '',
      instruction: pm.instruction || '',
    });
  } catch (err) {
    console.error('[Checkout Error]', err.code, err.message);
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        message: 'Kode invoice sudah digunakan. Silakan coba lagi.',
        code: err.code,
      });
    }
    res.status(500).json({
      message: err.message || 'Gagal membuat transaksi checkout',
      code: err.code || 'INTERNAL_ERROR',
    });
  }
});

// 8. Buyer confirms manual payment ("Saya Sudah Bayar") -> waiting_verification
app.post('/api/orders/:id/confirm-payment', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT status FROM orders WHERE invoice_code = ?', [
      req.params.id,
    ]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Invoice tidak ditemukan.' });
    }
    if (rows[0].status !== 'waiting_payment') {
      return res.status(400).json({ message: 'Pesanan tidak dalam status menunggu pembayaran.' });
    }
    await pool.query(
      "UPDATE orders SET status = 'waiting_verification', buyer_confirmed_at = NOW() WHERE invoice_code = ?",
      [req.params.id]
    );
    io.emit('orders:updated', { invoice_code: req.params.id, status: 'waiting_verification' });
    res.json({ message: 'Konfirmasi pembayaran dikirim. Menunggu verifikasi Admin.', status: 'waiting_verification' });
  } catch (err) {
    res.status(500).json({ message: 'Gagal mengirim konfirmasi pembayaran', error: err.message });
  }
});

// 8. Midtrans Webhook
app.post('/api/midtrans/webhook', async (req, res) => {
  const { order_id, transaction_status } = req.body;
  if (!order_id) return res.status(400).json({ message: 'order_id wajib ada.' });

  let newStatus = 'waiting_payment';
  if (transaction_status === 'settlement' || transaction_status === 'capture') {
    newStatus = 'payment_received';
  } else if (transaction_status === 'expire' || transaction_status === 'cancel' || transaction_status === 'deny') {
    newStatus = 'failed_refund';
  }

  try {
    await pool.query('UPDATE orders SET status = ? WHERE invoice_code = ?', [newStatus, order_id]);
    io.emit('orders:updated', { invoice_code: order_id, status: newStatus });
    res.json({ message: 'Webhook diproses', status: newStatus });
  } catch (err) {
    res.status(500).json({ message: 'Gagal memproses webhook', error: err.message });
  }
});

// 8b. Get order/invoice detail
app.get('/api/orders/:id', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM orders WHERE invoice_code = ?', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Invoice tidak ditemukan.' });
    }
    res.json({ order: rows[0] });
  } catch (err) {
    res.status(500).json({ message: 'Gagal mengambil detail invoice', error: err.message });
  }
});

// 9. Admin: update order payment/process status & broadcast real-time
app.patch('/api/admin/orders/:id/status', requireAdminRole, async (req, res) => {
  const { status } = req.body;
  const allowed = ['waiting_payment', 'waiting_verification', 'payment_received', 'processing', 'completed', 'failed_refund'];
  if (!allowed.includes(status)) {
    return res.status(400).json({ message: 'Status pesanan tidak valid.' });
  }
  try {
    await pool.query('UPDATE orders SET status = ? WHERE invoice_code = ?', [status, req.params.id]);
    io.emit('orders:updated', { invoice_code: req.params.id, status });
    res.json({ message: 'Status pesanan diperbarui.', status });
  } catch (err) {
    res.status(500).json({ message: 'Gagal memperbarui status pesanan', error: err.message });
  }
});

// 10. Robux Packages (Public & Admin with Real-Time Socket.IO)
async function broadcastPackages() {
  const [rows] = await pool.query('SELECT * FROM robux_packages ORDER BY amount ASC');
  io.emit('packages:updated', { packages: rows });
}

app.get('/api/packages', async (_req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, amount, price, discount_percent, active FROM robux_packages WHERE active = TRUE ORDER BY amount ASC'
    );
    res.json({ packages: rows });
  } catch (err) {
    res.status(500).json({ message: 'Gagal mengambil paket Robux', error: err.message });
  }
});

app.get('/api/admin/packages', requireAdminRole, async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM robux_packages ORDER BY amount ASC');
    res.json({ packages: rows });
  } catch (err) {
    res.status(500).json({ message: 'Gagal mengambil paket Robux', error: err.message });
  }
});

app.post('/api/admin/packages', requireAdminRole, async (req, res) => {
  if (req.adminRole !== 'Owner') {
    return res.status(403).json({ message: 'Hanya Owner yang dapat menambah paket.' });
  }
  const { amount, price, cost_price, discount_percent = 0 } = req.body;
  try {
    const [result] = await pool.query(
      'INSERT INTO robux_packages (amount, price, cost_price, discount_percent, active) VALUES (?, ?, ?, ?, TRUE)',
      [Number(amount), Number(price), Number(cost_price || 0), Number(discount_percent)]
    );
    await broadcastPackages();
    res.status(201).json({ id: result.insertId, message: 'Paket berhasil ditambahkan.' });
  } catch (err) {
    res.status(500).json({ message: 'Gagal menambah paket', error: err.message });
  }
});

app.patch('/api/admin/packages/:id', requireAdminRole, async (req, res) => {
  if (req.adminRole !== 'Owner') {
    return res.status(403).json({ message: 'Hanya Owner yang dapat mengubah paket.' });
  }
  const { active, price, cost_price, discount_percent } = req.body;
  try {
    await pool.query(
      `UPDATE robux_packages
       SET active = COALESCE(?, active),
           price = COALESCE(?, price),
           cost_price = COALESCE(?, cost_price),
           discount_percent = COALESCE(?, discount_percent)
       WHERE id = ?`,
      [active, price, cost_price, discount_percent, req.params.id]
    );
    await broadcastPackages();
    res.json({ message: 'Paket berhasil diperbarui.' });
  } catch (err) {
    res.status(500).json({ message: 'Gagal memperbarui paket', error: err.message });
  }
});

app.delete('/api/admin/packages/:id', requireAdminRole, async (req, res) => {
  if (req.adminRole !== 'Owner') {
    return res.status(403).json({ message: 'Hanya Owner yang dapat menghapus paket.' });
  }
  try {
    await pool.query('DELETE FROM robux_packages WHERE id = ?', [req.params.id]);
    await broadcastPackages();
    res.json({ message: 'Paket berhasil dihapus.' });
  } catch (err) {
    res.status(500).json({ message: 'Gagal menghapus paket', error: err.message });
  }
});

// 11. Delivery Methods & Separate Rates (Gamepass vs Gift)
app.get('/api/delivery-methods', async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM delivery_methods WHERE active = TRUE');
    res.json({ deliveryMethods: rows });
  } catch (err) {
    res.status(500).json({ message: 'Gagal mengambil metode pengiriman', error: err.message });
  }
});

app.patch('/api/admin/delivery-methods/:id', requireAdminRole, async (req, res) => {
  const { rate_per_robux, active, eta, short_desc } = req.body;
  try {
    await pool.query(
      `UPDATE delivery_methods
       SET rate_per_robux = COALESCE(?, rate_per_robux),
           active = COALESCE(?, active),
           eta = COALESCE(?, eta),
           short_desc = COALESCE(?, short_desc)
       WHERE id = ?`,
      [rate_per_robux, active, eta, short_desc, req.params.id]
    );
    const [rows] = await pool.query('SELECT * FROM delivery_methods');
    io.emit('deliveryMethods:updated', { deliveryMethods: rows });
    res.json({ message: 'Rate & metode pengiriman diperbarui.' });
  } catch (err) {
    res.status(500).json({ message: 'Gagal memperbarui metode pengiriman', error: err.message });
  }
});

// 12. Admin Auth & Users (Owner / Admin)
app.post('/api/admin/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ message: 'Username dan password wajib diisi.' });
  }
  try {
    const [rows] = await pool.query(
      'SELECT id, username, full_name, role, active FROM users WHERE username = ? AND password_hash = ? AND active = TRUE',
      [username.trim(), password]
    );
    if (rows.length === 0) {
      return res.status(401).json({ message: 'Username atau password salah.' });
    }
    const u = rows[0];
    res.json({ user: { id: u.id, username: u.username, name: u.full_name, role: u.role } });
  } catch (err) {
    res.status(500).json({ message: 'Gagal login admin', error: err.message });
  }
});

app.get('/api/admin/users', requireAdminRole, async (_req, res) => {
  if (_req.adminRole !== 'Owner') {
    return res.status(403).json({ message: 'Hanya Owner yang dapat melihat daftar user.' });
  }
  try {
    const [rows] = await pool.query('SELECT id, username, full_name, role, active, created_at FROM users ORDER BY id ASC');
    res.json({ users: rows });
  } catch (err) {
    res.status(500).json({ message: 'Gagal mengambil daftar user', error: err.message });
  }
});

app.post('/api/admin/users', requireAdminRole, async (req, res) => {
  if (req.adminRole !== 'Owner') {
    return res.status(403).json({ message: 'Hanya Owner yang dapat menambah user.' });
  }
  const { username, password, full_name, role } = req.body;
  if (!username || !password || !full_name || !['Owner', 'Admin'].includes(role)) {
    return res.status(400).json({ message: 'Data user tidak valid. Role harus Owner atau Admin.' });
  }
  try {
    const [existing] = await pool.query('SELECT id FROM users WHERE username = ?', [
      username.trim(),
    ]);
    if (existing.length > 0) {
      return res.status(409).json({ message: 'Username sudah terdaftar.' });
    }
    const [result] = await pool.query(
      'INSERT INTO users (username, password_hash, full_name, role, active) VALUES (?, ?, ?, ?, TRUE)',
      [username.trim(), password, full_name.trim(), role]
    );
    res.status(201).json({ id: result.insertId, message: 'User berhasil ditambahkan ke database.' });
  } catch (err) {
    res.status(500).json({ message: 'Gagal menambah user', error: err.message });
  }
});

// 13. Admin Orders List & Support Contact Settings
app.get('/api/admin/orders', requireAdminRole, async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM orders ORDER BY created_at DESC');
    res.json({ orders: rows });
  } catch (err) {
    res.status(500).json({ message: 'Gagal mengambil daftar pesanan', error: err.message });
  }
});

app.get('/api/settings/contact', async (_req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT whatsapp, email, hours FROM site_settings WHERE setting_key = 'support_contact'"
    );
    res.json({ supportContact: rows[0] || null });
  } catch (err) {
    res.status(500).json({ message: 'Gagal mengambil pengaturan kontak', error: err.message });
  }
});

app.patch('/api/admin/settings/contact', requireAdminRole, async (req, res) => {
  const { whatsapp, email, hours } = req.body;
  try {
    await pool.query(
      `INSERT INTO site_settings (setting_key, whatsapp, email, hours)
       VALUES ('support_contact', ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         whatsapp = COALESCE(VALUES(whatsapp), whatsapp),
         email = COALESCE(VALUES(email), email),
         hours = COALESCE(VALUES(hours), hours)`,
      [whatsapp || '', email || '', hours || '']
    );
    res.json({ message: 'Pengaturan kontak & jam operasional diperbarui.' });
  } catch (err) {
    res.status(500).json({ message: 'Gagal memperbarui pengaturan kontak', error: err.message });
  }
});

app.delete('/api/admin/users/:id', requireAdminRole, async (req, res) => {
  if (req.adminRole !== 'Owner') {
    return res.status(403).json({ message: 'Hanya Owner yang dapat menghapus user.' });
  }
  try {
    await pool.query('DELETE FROM users WHERE id = ?', [req.params.id]);
    res.json({ message: 'User berhasil dihapus dari database.' });
  } catch (err) {
    res.status(500).json({ message: 'Gagal menghapus user', error: err.message });
  }
});

const PORT = process.env.PORT || 4000;

async function ensureTables() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS delivery_methods (
        id VARCHAR(32) PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        rate_per_robux INT NOT NULL DEFAULT 135,
        eta VARCHAR(100) NOT NULL,
        tax_note VARCHAR(255) NOT NULL,
        short_desc TEXT,
        active BOOLEAN DEFAULT TRUE,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    await pool.query(`
      INSERT IGNORE INTO delivery_methods (id, name, rate_per_robux, eta, tax_note, short_desc, active)
      VALUES
        ('gamepass', 'Via Gamepass', 135, '5–7 Hari Pending Roblox', 'Pajak Roblox 30% (atur harga sesuai panduan)', 'Buat Gamepass di game/place Anda, lalu kirimkan tautannya. Aman tanpa perlu login akun.', TRUE),
        ('gift', 'Via Gift', 145, 'Instan (5–15 Menit)', 'Tanpa potongan pajak (0%)', 'Pengiriman langsung via Gift item/gamepass instan tanpa masa pending.', TRUE)
    `);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS site_settings (
        setting_key VARCHAR(50) PRIMARY KEY,
        whatsapp VARCHAR(64) NOT NULL,
        email VARCHAR(100) NOT NULL,
        hours VARCHAR(100) NOT NULL,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    await pool.query(`
      INSERT IGNORE INTO site_settings (setting_key, whatsapp, email, hours)
      VALUES ('support_contact', '+62 812-3456-7890', 'support@robuxin.id', '08.00 – 23.00 WIB')
    `);
  } catch (err) {
    console.error('[DB Init Error]', err.message);
  }
}

ensureTables().then(() => {
  server.listen(PORT, () => {
    console.log(`Robuxin Backend running on http://localhost:${PORT}`);
  });
});
