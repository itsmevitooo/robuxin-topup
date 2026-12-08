# Platform Top-Up Robux (React + Vite & Node.js/Express/MySQL)

Aplikasi web *top-up* Robux dengan arsitektur terpisah antara **Frontend** (React + Vite + Bootstrap) dan **Backend** (Node.js + Express + Socket.IO + MySQL), lengkap dengan halaman pembeli, pelacakan pesanan, ulasan publik, serta panel **Admin / Owner**.

---

## Ringkasan Fitur Utama

* **Katalog & Kalkulator Robux:** Pembeli dapat memilih paket Robux atau menghitung jumlah Robux dengan rate harga yang berbeda per metode pengiriman (**Via Gamepass** vs **Via Gift**).
* **Checkout & Halaman Invoice (`/checkout` & `/invoice/:id`):** Menampilkan rincian pesanan, biaya admin sesuai metode pembayaran, nomor rekening/tujuan/QR, serta tombol konfirmasi **"Saya Sudah Bayar"** (menandai pembeli sudah mengonfirmasi transfer, tanpa mengubah status menjadi lunas secara otomatis).
* **Verifikasi & Pengelolaan oleh Admin/Owner (`/admin`):**
  * Memeriksa dan memperbarui status pesanan secara resmi (misalnya menunggu pembayaran, menunggu verifikasi, pembayaran diterima, diproses, selesai, atau gagal/refund) dengan pembaruan *real-time* via Socket.IO.
  * Mengatur metode pembayaran manual (rekening/e-wallet/QR), biaya admin, dan *upload* gambar QR.
  * Mengatur rate harga & status metode pengiriman (**Gamepass** vs **Gift**), paket Robux, serta moderasi ulasan.
* **Lacak Pesanan & Ulasan:** Pembeli dapat melacak status transaksi dan mengirim ulasan berdasarkan kode invoice yang valid.

---

## Struktur Folder Repository

```text
├── src/                  # Kode sumber Frontend React + Vite
├── dist/                 # Hasil build produksi frontend (dihasilkan lewat `npm run build`)
├── server/               # Kode Backend Node.js + Express + Socket.IO + MySQL
│   ├── uploads/          # File hasil upload (misalnya gambar QR)
│   ├── index.js          # Entry point server, REST API, upload & Socket.IO
│   ├── db.js             # Koneksi pool database MySQL
│   └── .env.example      # Contoh variabel lingkungan backend (jangan commit .env asli)
├── .gitignore            # Daftar file/folder yang dikecualikan dari Git (termasuk .env & node_modules)
└── README.md             # Dokumentasi proyek
```

---

## Arsitektur & Deployment

Proyek ini menggunakan **arsitektur terpisah**:

1. **Frontend (Static Hosting — contoh: InfinityFree `htdocs`):**
   * Jalankan `npm run build` untuk menghasilkan folder `dist/`.
   * Unggah **isi** folder `dist/` (bukan folder `dist`-nya saja) ke direktori web (`htdocs`), dan gunakan `.htaccess` bila memakai routing SPA agar *refresh* halaman tidak memunculkan `404`.
2. **Backend & Database (Node.js + MySQL Hosting — contoh: VPS, Railway, Render, dll.):**
   * Jalankan layanan Node.js pada folder `server/` serta hubungkan ke database MySQL.
   * Hosting statis seperti InfinityFree tidak menjalankan proses Node.js/Socket.IO secara langsung, sehingga API dan database ditempatkan pada layanan yang mendukung Node.js.

---

## Menjalankan Proyek Secara Lokal

### 1. Menjalankan Backend (`server/`)
1. Masuk ke folder `server` dan pasang dependensi:
   ```bash
   cd server
   npm install
   ```
2. Salin `.env.example` menjadi `.env`, lalu isi konfigurasi database MySQL, `JWT_SECRET`, `PORT`, dan `CLIENT_ORIGIN`.
3. Pastikan database MySQL dan tabel pendukung (`orders`, `reviews`, `payment_methods`, `delivery_methods`, `robux_packages`, `users`, dsb.) sudah dibuat.
4. Jalankan server backend:
   ```bash
   npm start
   ```

### 2. Menjalankan Frontend (Root Proyek)
1. Kembali ke folder utama proyek dan pasang dependensi:
   ```bash
   npm install
   ```
2. Atur URL *base* API / Socket.IO backend (bila menggunakan variabel lingkungan frontend), lalu jalankan mode pengembangan:
   ```bash
   npm run dev
   ```
3. Untuk membuat paket siap *upload* ke *hosting* statis:
   ```bash
   npm run build
   ```

---

## Keamanan & Catatan Penting

* **Jangan pernah mengunggah file `.env`** yang berisi kredensial database, *secret key*, atau token ke GitHub.
* **Konfirmasi pembayaran oleh pembeli (`Saya Sudah Bayar`) bersifat pemberitahuan/klaim transfer**; validasi dana masuk dan perubahan status pembayaran tetap dilakukan oleh **Admin / Owner**.
* **Perbedaan rate Gamepass vs Gift** diatur terpisah karena perbedaan mekanisme pajak/pemrosesan dan stok Robux.
