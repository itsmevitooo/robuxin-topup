import { Link } from 'react-router-dom';
import { Link2, Users, ArrowRight } from 'lucide-react';

export default function GuidePage() {
  return (
    <div className="section">
      <div className="container" style={{ maxWidth: 920 }}>
        <div className="section-header">
          <h1>Panduan Cara Order Robux</h1>
          <p>Ikuti langkah mudah berikut sesuai metode pengiriman yang Anda pilih.</p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
          {/* Guide 1: Gamepass */}
          <div className="card" style={{ padding: 32 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
              <span
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: 10,
                  background: 'var(--bg-accent-soft)',
                  color: 'var(--blue-700)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Link2 size={20} />
              </span>
              <div>
                <h2 style={{ fontSize: '1.25rem' }}>Metode 1: Gamepass (Via Link)</h2>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  Estimasi masuk 5–7 hari (masa pending resmi Roblox)
                </span>
              </div>
            </div>

            <ol
              style={{
                paddingLeft: 20,
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
                color: 'var(--text-secondary)',
              }}
            >
              <li>
                Buka <strong>Create.roblox.com</strong> dan login ke akun Roblox Anda, lalu pilih
                salah satu <em>Experience / Place</em> milik Anda.
              </li>
              <li>
                Masuk ke menu <strong>Monetization Products &rarr; Passes</strong>, lalu klik{' '}
                <strong>Create a Pass</strong>.
              </li>
              <li>
                Setelah Pass dibuat, buka menu <strong>Sales</strong>, aktifkan{' '}
                <strong>Item for Sale</strong>, dan atur harga sesuai nominal kotor yang tertera di
                kalkulator kami (sudah memperhitungkan pajak 30% Roblox).
              </li>
              <li>
                Salin tautan Gamepass Anda, lalu tempelkan pada kolom <strong>Tautan Gamepass</strong>{' '}
                di halaman Checkout.
              </li>
            </ol>
          </div>

          {/* Guide 2: Group Payout */}
          <div className="card" style={{ padding: 32 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
              <span
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: 10,
                  background: 'var(--bg-accent-soft)',
                  color: 'var(--blue-700)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Users size={20} />
              </span>
              <div>
                <h2 style={{ fontSize: '1.25rem' }}>Metode 2: Group Payout (Instan)</h2>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  Langsung masuk dalam 5–15 menit tanpa potongan pajak
                </span>
              </div>
            </div>

            <ol
              style={{
                paddingLeft: 20,
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
                color: 'var(--text-secondary)',
              }}
            >
              <li>
                Pastikan akun Roblox Anda sudah bergabung ke Group resmi Robuxin minimal{' '}
                <strong>14 hari</strong> (aturan resmi dari Roblox).
              </li>
              <li>
                Pilih metode <strong>Group Payout</strong> di kalkulator beranda, lalu pilih nominal
                Robux yang diinginkan.
              </li>
              <li>
                Masukkan <strong>Username Roblox</strong> Anda dengan benar pada halaman Checkout dan
                selesaikan pembayaran.
              </li>
              <li>
                Setelah pembayaran terkonfirmasi, tim kami akan langsung mengirimkan Robux ke saldo
                akun Anda.
              </li>
            </ol>
          </div>
        </div>

        <div style={{ textAlign: 'center', marginTop: 32 }}>
          <Link to="/" className="btn btn-primary">
            Mulai Beli Robux Sekarang <ArrowRight size={17} />
          </Link>
        </div>
      </div>
    </div>
  );
}
