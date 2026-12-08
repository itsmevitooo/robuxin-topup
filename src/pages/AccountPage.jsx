import { useState } from 'react';
import { Link } from 'react-router-dom';
import { User, Plus, Trash2, ExternalLink, Phone, ShieldCheck, LogOut, KeyRound } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatIDR } from '../data/mockData';
import { normalizePhone } from '../utils/authHelpers';
import ReviewForm from '../components/ReviewForm';

const STATUS_LABELS = {
  waiting_payment: { text: 'Menunggu Bayar', cls: 'badge-warning' },
  payment_received: { text: 'Dibayar', cls: 'badge-blue' },
  processing: { text: 'Diproses', cls: 'badge-blue' },
  completed: { text: 'Selesai', cls: 'badge-success' },
  failed_refund: { text: 'Refund/Batal', cls: 'badge-danger' },
};

export default function AccountPage() {
  const {
    orders,
    savedUsernames,
    addSavedUsername,
    removeSavedUsername,
    buyerPhone,
    loginBuyer,
    logoutBuyer,
  } = useStore();

  const [phoneInput, setPhoneInput] = useState('');
  const [otpStep, setOtpStep] = useState(false);
  const [otpInput, setOtpInput] = useState('');
  const [authError, setAuthError] = useState('');

  const [newUsername, setNewUsername] = useState('');
  const [newNote, setNewNote] = useState('');

  const handleRequestOtp = (e) => {
    e.preventDefault();
    const norm = normalizePhone(phoneInput);
    if (norm.length < 10) {
      setAuthError('Masukkan nomor WhatsApp yang valid (contoh: 081234567890).');
      return;
    }
    setAuthError('');
    setOtpStep(true);
  };

  const handleVerifyOtp = (e) => {
    e.preventDefault();
    if (otpInput.trim() !== '123456') {
      setAuthError('Kode OTP salah. Gunakan kode simulasi: 123456');
      return;
    }
    setAuthError('');
    loginBuyer(phoneInput);
    setOtpStep(false);
    setOtpInput('');
  };

  const handleAdd = (e) => {
    e.preventDefault();
    if (!newUsername.trim()) return;
    addSavedUsername(newUsername, newNote);
    setNewUsername('');
    setNewNote('');
  };

  // Private transaction history: ONLY show orders matching the logged-in WhatsApp number
  const myOrders = buyerPhone
    ? orders.filter((o) => normalizePhone(o.contact) === buyerPhone)
    : [];

  if (!buyerPhone) {
    return (
      <div className="section">
        <div className="container" style={{ maxWidth: 480 }}>
          <div className="card" style={{ padding: 32 }}>
            <div style={{ textAlign: 'center', marginBottom: 24 }}>
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 12,
                  background: 'var(--bg-accent-soft)',
                  color: 'var(--blue-700)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 12,
                }}
              >
                <Phone size={22} />
              </div>
              <h1 style={{ fontSize: '1.55rem', marginBottom: 6 }}>Masuk ke Akun Pembeli</h1>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                Gunakan nomor WhatsApp Anda untuk melihat riwayat transaksi pribadi secara aman.
              </p>
            </div>

            {authError && (
              <div
                style={{
                  padding: 12,
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--danger-bg)',
                  color: 'var(--danger-text)',
                  fontSize: '0.85rem',
                  marginBottom: 16,
                }}
              >
                {authError}
              </div>
            )}

            {!otpStep ? (
              <form onSubmit={handleRequestOtp}>
                <div className="form-group">
                  <label className="form-label">Nomor WhatsApp</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Contoh: 081234567890 atau 6281234567890"
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    required
                  />
                  <span className="form-hint">
                    Nomor contoh untuk uji coba: <strong>081234567890</strong> atau{' '}
                    <strong>089876543210</strong>.
                  </span>
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                  Kirim Kode OTP
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp}>
                <div
                  style={{
                    padding: 12,
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--bg-accent-soft)',
                    color: 'var(--navy-900)',
                    fontSize: '0.84rem',
                    marginBottom: 16,
                  }}
                >
                  Simulasi OTP terkirim ke <strong>+{normalizePhone(phoneInput)}</strong>. Masukkan
                  kode <strong>123456</strong>.
                </div>
                <div className="form-group">
                  <label className="form-label">Kode OTP (6 Digit)</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="123456"
                    value={otpInput}
                    onChange={(e) => setOtpInput(e.target.value)}
                    required
                  />
                </div>
                <div style={{ display: 'flex', gap: 10 }}>
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => setOtpStep(false)}
                  >
                    Ganti Nomor
                  </button>
                  <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                    <KeyRound size={16} /> Verifikasi &amp; Masuk
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="section">
      <div className="container" style={{ maxWidth: 980 }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 16,
            marginBottom: 28,
          }}
        >
          <div>
            <h1 style={{ fontSize: '1.85rem' }}>Akun Pembeli</h1>
            <p style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 6 }}>
              <ShieldCheck size={16} color="#059669" />
              Login sebagai WhatsApp <strong>+{buyerPhone}</strong>
            </p>
          </div>
          <button type="button" className="btn btn-outline btn-sm" onClick={logoutBuyer}>
            <LogOut size={15} /> Keluar
          </button>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: 28,
            alignItems: 'start',
          }}
        >
          {/* Saved Usernames */}
          <div className="card" style={{ padding: 24 }}>
            <h2 style={{ fontSize: '1.15rem', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
              <User size={18} color="#1D4ED8" /> Username Roblox Tersimpan
            </h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 }}>
              {savedUsernames.map((u) => (
                <div
                  key={u.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '10px 14px',
                    background: 'var(--bg-page)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>@{u.username}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{u.note}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeSavedUsername(u.id)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--danger-text)',
                      cursor: 'pointer',
                      padding: 4,
                    }}
                    aria-label="Hapus username"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>

            <form onSubmit={handleAdd} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <input
                type="text"
                className="form-input"
                placeholder="Username Roblox baru"
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
              />
              <input
                type="text"
                className="form-input"
                placeholder="Catatan (opsional, cth: Akun Utama)"
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
              />
              <button type="submit" className="btn btn-secondary btn-sm">
                <Plus size={15} /> Simpan Username
              </button>
            </form>
          </div>

          {/* Private Transaction History */}
          <div className="card" style={{ padding: 24 }}>
            <h2 style={{ fontSize: '1.15rem', marginBottom: 16 }}>
              Riwayat Transaksi Saya ({myOrders.length})
            </h2>
            {myOrders.length === 0 ? (
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                Belum ada transaksi yang tercatat untuk nomor WhatsApp +{buyerPhone}.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {myOrders.map((o) => {
                  const st = STATUS_LABELS[o.status] || STATUS_LABELS.waiting_payment;
                  return (
                    <div
                      key={o.id}
                      style={{
                        padding: 16,
                        borderRadius: 'var(--radius-md)',
                        border: '1px solid var(--border-subtle)',
                        background: 'var(--bg-page)',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          marginBottom: 8,
                        }}
                      >
                        <strong style={{ fontSize: '0.92rem' }}>{o.id}</strong>
                        <span className={`badge ${st.cls}`}>{st.text}</span>
                      </div>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          fontSize: '0.88rem',
                          color: 'var(--text-secondary)',
                          marginBottom: 10,
                        }}
                      >
                        <span>
                          @{o.username} &bull; {o.robuxAmount.toLocaleString('id-ID')} R$
                        </span>
                        <strong style={{ color: 'var(--navy-900)' }}>{formatIDR(o.total)}</strong>
                      </div>
                      <div style={{ display: 'flex', gap: 10 }}>
                        <Link to={`/track?id=${o.id}`} className="btn btn-outline btn-sm">
                          Lacak <ExternalLink size={13} />
                        </Link>
                        <Link to={`/invoice/${o.id}`} className="btn btn-secondary btn-sm">
                          Invoice
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {myOrders.length > 0 && (
          <div style={{ marginTop: 28 }}>
            <ReviewForm
              defaultInvoiceCode={myOrders[0].id}
              title="Kirim Ulasan Berdasarkan Invoice Saya"
            />
          </div>
        )}
      </div>
    </div>
  );
}
