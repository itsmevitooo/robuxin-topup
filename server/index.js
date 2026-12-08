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

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    methods: ['GET', 'POST', 'PATCH', 'DELETE'],
  },
});

app.use(cors({ origin: allowedOrigins }));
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
  if (!invoice_code || !rating || !comment) {
    return res.status(400).json({ message: 'Kode invoice, rating, dan komentar wajib diisi.' });
  }

  try {
    const [orders] = await pool.query(
      'SELECT invoice_code, roblox_username FROM orders WHERE invoice_code = ?',
      [invoice_code.trim()]
    );
    if (orders.length === 0) {
      return res.status(404).json({ message: 'Kode invoice tidak ditemukan dalam data pesanan.' });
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
      `INSERT INTO orders (invoice_code, roblox_username, whatsapp_number, method_name, robux_amount, admin_fee, total_idr, account_number, account_holder, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'waiting_payment')`,
      [
        invoice_code,
        roblox_username,
        whatsapp_number,
        method_name,
        robux_amount,
        adminFee,
        totalIdr,
        pm.account_number,
        pm.account_holder,
      ]
    );

    res.status(201).json({
      invoice_code,
      admin_fee: adminFee,
      total_idr: totalIdr,
      account_number: pm.account_number,
      account_holder: pm.account_holder,
      qr_image_url: pm.qr_image_url,
      instruction: pm.instruction,
    });
  } catch (err) {
    res.status(500).json({ message: 'Gagal membuat transaksi checkout', error: err.message });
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

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`robuxin Backend running on http://localhost:${PORT}`);
});
