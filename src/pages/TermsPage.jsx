export default function TermsPage() {
  return (
    <div className="section">
      <div className="container" style={{ maxWidth: 840 }}>
        <div className="section-header">
          <h1>Syarat, Ketentuan &amp; Kebijakan Refund</h1>
          <p>Mohon baca ketentuan layanan kami dengan saksama sebelum melakukan transaksi.</p>
        </div>

        <div className="card" style={{ padding: 32, display: 'flex', flexDirection: 'column', gap: 24 }}>
          <section>
            <h2 style={{ fontSize: '1.2rem', marginBottom: 8 }}>1. Ketentuan Umum</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
              Dengan melakukan pemesanan di Robuxin, pembeli dianggap telah memahami mekanisme
              pengiriman Robux (Gamepass maupun Group Payout) serta estimasi waktu proses masing-masing
              metode.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: '1.2rem', marginBottom: 8 }}>2. Keamanan Akun</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
              Robuxin tidak pernah meminta kata sandi, PIN, atau kode verifikasi dua langkah akun
              Roblox Anda. Segala bentuk penipuan yang mengatasnamakan Robuxin di luar kanal resmi
              bukan merupakan tanggung jawab kami.
            </p>
          </section>

          <section id="refund">
            <h2 style={{ fontSize: '1.2rem', marginBottom: 8 }}>3. Kebijakan Pengembalian Dana (Refund)</h2>
            <ul
              style={{
                paddingLeft: 20,
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
                color: 'var(--text-secondary)',
                fontSize: '0.95rem',
              }}
            >
              <li>
                <strong>Berhak Refund 100%:</strong> Jika stok Robux habis setelah pembayaran
                diterima atau terjadi kesalahan sistem dari pihak Robuxin sehingga pesanan tidak
                dapat diproses dalam 1x24 jam.
              </li>
              <li>
                <strong>Tidak Dapat Refund:</strong> Jika pembeli salah memasukkan Username Roblox
                atau tautan Gamepass dan pesanan sudah terlanjur diproses/dikirim.
              </li>
              <li>
                <strong>Pembatalan Sebelum Proses:</strong> Pembeli dapat mengajukan pembatalan
                atau perubahan username selama status pesanan masih &ldquo;Menunggu Pembayaran&rdquo;
                atau &ldquo;Pembayaran Diterima&rdquo; sebelum diproses admin.
              </li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
