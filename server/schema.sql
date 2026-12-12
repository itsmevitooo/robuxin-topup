CREATE DATABASE IF NOT EXISTS robuxin_db;
USE robuxin_db;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(100) NOT NULL,
  role ENUM('Owner', 'Admin') NOT NULL DEFAULT 'Admin',
  active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  invoice_code VARCHAR(50) NOT NULL UNIQUE,
  roblox_username VARCHAR(64) NOT NULL,
  whatsapp_number VARCHAR(32) NOT NULL,
  method_name VARCHAR(64) NOT NULL,
  robux_amount INT NOT NULL,
  admin_fee INT DEFAULT 0,
  total_idr INT NOT NULL,
  account_number VARCHAR(64) DEFAULT NULL,
  account_holder VARCHAR(100) DEFAULT NULL,
  buyer_confirmed_at TIMESTAMP NULL DEFAULT NULL,
  status ENUM('waiting_payment', 'waiting_verification', 'payment_received', 'processing', 'completed', 'failed_refund') DEFAULT 'waiting_payment',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS payment_methods (
  id VARCHAR(32) PRIMARY KEY,
  code VARCHAR(32) NOT NULL,
  name VARCHAR(100) NOT NULL,
  type ENUM('qr', 'bank', 'ewallet') NOT NULL,
  account_number VARCHAR(64) DEFAULT NULL,
  account_holder VARCHAR(100) DEFAULT NULL,
  fee_type ENUM('fixed', 'percent') DEFAULT 'fixed',
  fee_value DECIMAL(10, 2) DEFAULT 0,
  qr_image_url VARCHAR(255) DEFAULT NULL,
  instruction TEXT,
  active BOOLEAN DEFAULT TRUE
);

INSERT IGNORE INTO payment_methods (id, code, name, type, account_number, account_holder, fee_type, fee_value, instruction, active)
VALUES
  ('qris', 'QRIS', 'QRIS (Semua E-Wallet & M-Banking)', 'qr', NULL, 'Robuxin Official', 'fixed', 1000, 'Scan kode QR menggunakan aplikasi E-Wallet atau M-Banking Anda.', TRUE),
  ('bank_bca', 'BCA', 'Transfer Bank BCA', 'bank', '1234567890', 'PT Robuxin Indonesia', 'fixed', 0, 'Transfer sesuai nominal ke rekening BCA di atas, lalu klik Saya Sudah Bayar.', TRUE),
  ('bank_mandiri', 'Mandiri', 'Transfer Bank Mandiri', 'bank', '0987654321098', 'PT Robuxin Indonesia', 'fixed', 0, 'Transfer sesuai nominal ke rekening Mandiri di atas, lalu klik Saya Sudah Bayar.', TRUE),
  ('ewallet_dana', 'DANA', 'DANA / OVO / GoPay', 'ewallet', '081234567890', 'Robuxin Official', 'percent', 1.5, 'Kirim ke nomor E-Wallet di atas, lalu klik Saya Sudah Bayar.', TRUE);

CREATE TABLE IF NOT EXISTS robux_packages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  amount INT NOT NULL,
  price INT NOT NULL,
  cost_price INT NOT NULL,
  discount_percent INT DEFAULT 0,
  active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

INSERT IGNORE INTO robux_packages (id, amount, price, cost_price, discount_percent, active)
VALUES
  (1, 100, 14500, 11890, 0, TRUE),
  (2, 250, 35500, 29110, 0, TRUE),
  (3, 500, 69000, 56580, 0, TRUE),
  (4, 1000, 135000, 110700, 0, TRUE),
  (5, 2500, 332000, 272240, 0, TRUE),
  (6, 5000, 655000, 537100, 0, TRUE);

CREATE TABLE IF NOT EXISTS delivery_methods (
  id VARCHAR(32) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  rate_per_robux INT NOT NULL DEFAULT 135,
  eta VARCHAR(100) NOT NULL,
  tax_note VARCHAR(255) NOT NULL,
  short_desc TEXT,
  active BOOLEAN DEFAULT TRUE,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

INSERT IGNORE INTO delivery_methods (id, name, rate_per_robux, eta, tax_note, short_desc, active)
VALUES
  ('gamepass', 'Via Gamepass', 135, '5–7 Hari Pending Roblox', 'Pajak Roblox 30% (atur harga sesuai panduan)', 'Buat Gamepass di game/place Anda, lalu kirimkan tautannya. Aman tanpa perlu login akun.', TRUE),
  ('gift', 'Via Gift', 145, 'Instan (5–15 Menit)', 'Tanpa potongan pajak (0%)', 'Pengiriman langsung via Gift item/gamepass instan tanpa masa pending.', TRUE);

CREATE TABLE IF NOT EXISTS site_settings (
  setting_key VARCHAR(50) PRIMARY KEY,
  whatsapp VARCHAR(64) NOT NULL,
  email VARCHAR(100) NOT NULL,
  hours VARCHAR(100) NOT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

INSERT IGNORE INTO site_settings (setting_key, whatsapp, email, hours)
VALUES ('support_contact', '+62 812-3456-7890', 'support@robuxin.id', '08.00 – 23.00 WIB');

CREATE TABLE IF NOT EXISTS discount_vouchers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(50) UNIQUE NOT NULL,
  discount_type ENUM('fixed', 'percent') NOT NULL DEFAULT 'fixed',
  discount_value INT NOT NULL,
  min_purchase INT NOT NULL DEFAULT 0,
  max_discount INT NULL,
  quota INT NULL,
  used_count INT NOT NULL DEFAULT 0,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT IGNORE INTO discount_vouchers (code, discount_type, discount_value, min_purchase, max_discount, quota, used_count, active)
VALUES
  ('RBXBARU', 'fixed', 5000, 0, NULL, NULL, 0, TRUE),
  ('HEMAT10', 'fixed', 10000, 50000, NULL, NULL, 0, TRUE);

CREATE TABLE IF NOT EXISTS reviews (
  id INT AUTO_INCREMENT PRIMARY KEY,
  invoice_code VARCHAR(50) NOT NULL UNIQUE,
  rating TINYINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT NOT NULL,
  masked_name VARCHAR(64) NOT NULL,
  moderation_status ENUM('published', 'hidden', 'flagged') DEFAULT 'published',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_reviews_invoice FOREIGN KEY (invoice_code) REFERENCES orders(invoice_code) ON DELETE CASCADE
);

-- Sample seed orders
INSERT IGNORE INTO orders (invoice_code, roblox_username, whatsapp_number, method_name, robux_amount, total_idr, status)
VALUES
  ('INV-20261207-001', 'rakaplays_id', '6281234567890', 'Via Gamepass', 1000, 131000, 'completed'),
  ('INV-20261207-002', 'nadiacraft', '6289876543210', 'Via Username (Group Payout)', 500, 71500, 'processing'),
  ('INV-20261207-003', 'raka_alt2026', '6281234567890', 'Via Username (Group Payout)', 250, 36500, 'waiting_payment');
