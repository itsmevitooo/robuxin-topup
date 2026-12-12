import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  CheckSquare,
  ArrowLeft,
  ShieldCheck,
  Tag,
  AlertCircle,
  ArrowRight,
} from 'lucide-react';
import {
  DELIVERY_METHODS,
  PAYMENT_METHODS,
  PROMO_CODES,
  formatIDR,
} from '../data/mockData';
import { useStore } from '../context/StoreContext';
import { normalizePhone } from '../utils/authHelpers';
import { calculateOrderTotals } from '../utils/pricing';

export default function CheckoutPage() {
  const navigate = useNavigate();
  const {
    draftOrder,
    savedUsernames,
    createOrder,
    adminSettings,
    calculatePaymentFee,
    validateVoucher,
  } = useStore();
  const activePaymentChannels = adminSettings.paymentChannels.filter((c) => c.active);

  const method =
    DELIVERY_METHODS.find((m) => m.id === draftOrder.methodId) || DELIVERY_METHODS[0];

  const [username, setUsername] = useState(savedUsernames[0]?.username || '');
  const [gamepassUrl, setGamepassUrl] = useState('');
  const [contact, setContact] = useState('');
  const [paymentId, setPaymentId] = useState(
    activePaymentChannels[0]?.id || PAYMENT_METHODS[0].id
  );
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [promoError, setPromoError] = useState('');
  const [checklist, setChecklist] = useState({
    usernameCorrect: false,
    methodUnderstood: false,
    noPassword: false,
  });
  const [formError, setFormError] = useState('');

  const selectedPayment =
    activePaymentChannels.find((p) => p.id === paymentId) ||
    activePaymentChannels[0] ||
    PAYMENT_METHODS[0];

  const {
    subtotal,
    ppn,
    adminFee: gatewayFee,
    discount,
    total,
  } = calculateOrderTotals({
    subtotal: draftOrder.subtotal,
    discount: appliedPromo ? appliedPromo.discount : 0,
    feeType: selectedPayment?.feeType || 'fixed',
    feeValue: selectedPayment?.feeValue ?? selectedPayment?.fee ?? 0,
  });

  const gamepassGross = Math.ceil(draftOrder.robuxAmount / 0.7);

  const handleApplyPromo = async () => {
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    const res = await validateVoucher(code, subtotal);
    if (res.ok) {
      setAppliedPromo({ code: res.code, discount: res.discount });
      setPromoError('');
    } else {
      setAppliedPromo(null);
      setPromoError(res.message || 'Kode promo tidak ditemukan.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim()) {
      setFormError('Username Roblox wajib diisi.');
      return;
    }
    if (method.requiresGamepass && !gamepassUrl.trim()) {
      setFormError('Tautan atau ID Gamepass wajib diisi untuk metode Gamepass.');
      return;
    }
    if (!contact.trim()) {
      setFormError('Nomor WhatsApp atau Email wajib diisi untuk notifikasi.');
      return;
    }
    if (!checklist.usernameCorrect || !checklist.methodUnderstood || !checklist.noPassword) {
      setFormError('Mohon centang seluruh checklist panduan sebelum melanjutkan.');
      return;
    }

    const res = await createOrder({
      username: username.trim(),
      methodId: method.id,
      methodName: method.name,
      gamepassUrl: method.requiresGamepass ? gamepassUrl.trim() : '',
      robuxAmount: draftOrder.robuxAmount,
      subtotal,
      ppn,
      gatewayFee,
      discount,
      voucherCode: appliedPromo?.code || null,
      total,
      paymentMethodId: selectedPayment.id,
      paymentMethod: selectedPayment.name,
      contact: normalizePhone(contact) || contact.trim(),
    });

    if (!res.ok) {
      setFormError(res.message);
      return;
    }
    navigate(`/invoice/${res.order.id}`);
  };

  return (
    <div className="section">
      <div className="container">
        <div style={{ marginBottom: 24 }}>
          <Link
            to="/"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              color: 'var(--text-secondary)',
              fontSize: '0.92rem',
              fontWeight: 500,
            }}
          >
            <ArrowLeft size={16} /> Kembali ubah paket
          </Link>
          <h1 style={{ fontSize: '1.9rem', marginTop: 8 }}>Checkout Pesanan</h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            Lengkapi data akun Roblox Anda dengan teliti sebelum melakukan pembayaran.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: 28,
            alignItems: 'start',
          }}
        >
          {/* Left Column: Form */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <div className="card" style={{ padding: 28 }}>
              <h2 style={{ fontSize: '1.15rem', marginBottom: 18 }}>1. Data Akun &amp; Pengiriman</h2>

              <div className="form-group">
                <label className="form-label">Username Roblox</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Contoh: rakaplays_id"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
                {savedUsernames.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 6 }}>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      Tersimpan:
                    </span>
                    {savedUsernames.map((u) => (
                      <button
                        key={u.id}
                        type="button"
                        onClick={() => setUsername(u.username)}
                        className="badge badge-blue"
                        style={{ border: 'none', cursor: 'pointer' }}
                      >
                        @{u.username}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {method.requiresGamepass && (
                <div className="form-group">
                  <label className="form-label">Tautan / ID Gamepass</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="https://www.roblox.com/game-pass/..."
                    value={gamepassUrl}
                    onChange={(e) => setGamepassUrl(e.target.value)}
                  />
                  <span className="form-hint">
                    Pastikan harga Gamepass sudah diatur ke{' '}
                    <strong>{gamepassGross.toLocaleString('id-ID')} Robux</strong> agar Anda
                    menerima bersih {draftOrder.robuxAmount.toLocaleString('id-ID')} Robux.
                  </span>
                </div>
              )}

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">WhatsApp atau Email Aktif</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="0812xxxx atau nama@email.com"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                />
                <span className="form-hint">
                  Digunakan untuk mengirim nomor invoice dan pembaruan status pesanan.
                </span>
              </div>
            </div>

            <div className="card" style={{ padding: 28 }}>
              <h2 style={{ fontSize: '1.15rem', marginBottom: 18 }}>2. Metode Pembayaran</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {activePaymentChannels.map((pm) => {
                  const active = pm.id === selectedPayment.id;
                  const feePreview = calculatePaymentFee(subtotal, pm);
                  return (
                    <label
                      key={pm.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '14px 16px',
                        borderRadius: 'var(--radius-md)',
                        border: active
                          ? '2px solid var(--blue-700)'
                          : '1px solid var(--border-subtle)',
                        background: active ? 'var(--bg-accent-soft)' : 'var(--bg-surface)',
                        cursor: 'pointer',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <input
                          type="radio"
                          name="payment"
                          checked={active}
                          onChange={() => setPaymentId(pm.id)}
                        />
                        <span style={{ fontWeight: 600, fontSize: '0.94rem' }}>{pm.name}</span>
                      </div>
                      <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                        +{formatIDR(feePreview)}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="card" style={{ padding: 28 }}>
              <h2 style={{ fontSize: '1.15rem', marginBottom: 14 }}>
                3. Checklist Panduan Sebelum Bayar
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, fontSize: '0.92rem' }}>
                <label style={{ display: 'flex', gap: 10, alignItems: 'flex-start', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={checklist.usernameCorrect}
                    onChange={(e) =>
                      setChecklist((c) => ({ ...c, usernameCorrect: e.target.checked }))
                    }
                    style={{ marginTop: 4 }}
                  />
                  <span>
                    Saya sudah memastikan <strong>Username Roblox</strong> (bukan Display Name)
                    sudah benar.
                  </span>
                </label>

                <label style={{ display: 'flex', gap: 10, alignItems: 'flex-start', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={checklist.methodUnderstood}
                    onChange={(e) =>
                      setChecklist((c) => ({ ...c, methodUnderstood: e.target.checked }))
                    }
                    style={{ marginTop: 4 }}
                  />
                  <span>
                    Saya memahami estimasi waktu pengiriman untuk metode{' '}
                    <strong>{method.name}</strong> ({method.eta}).
                  </span>
                </label>

                <label style={{ display: 'flex', gap: 10, alignItems: 'flex-start', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={checklist.noPassword}
                    onChange={(e) =>
                      setChecklist((c) => ({ ...c, noPassword: e.target.checked }))
                    }
                    style={{ marginTop: 4 }}
                  />
                  <span>
                    Saya paham Robuxin tidak pernah meminta password akun Roblox saya.
                  </span>
                </label>
              </div>
            </div>
          </div>

          {/* Right Column: Summary */}
          <div className="card" style={{ padding: 28, position: 'sticky', top: 92 }}>
            <h2 style={{ fontSize: '1.15rem', marginBottom: 18 }}>Ringkasan Biaya</h2>

            <div
              style={{
                padding: 14,
                background: 'var(--bg-accent-soft)',
                borderRadius: 'var(--radius-md)',
                marginBottom: 18,
              }}
            >
              <div style={{ fontWeight: 700, color: 'var(--navy-900)' }}>
                {draftOrder.robuxAmount.toLocaleString('id-ID')} Robux
              </div>
              <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                Metode: {method.name}
              </div>
            </div>

            {/* Promo Code */}
            <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
              <input
                type="text"
                className="form-input"
                placeholder="Kode promo (cth: RBXBARU)"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
                style={{ padding: '10px 12px' }}
              />
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleApplyPromo}
              >
                <Tag size={14} /> Pakai
              </button>
            </div>
            {promoError && (
              <div style={{ fontSize: '0.8rem', color: 'var(--danger-text)', marginBottom: 12 }}>
                {promoError}
              </div>
            )}
            {appliedPromo && (
              <div style={{ fontSize: '0.82rem', color: 'var(--success-text)', marginBottom: 12 }}>
                Promo {appliedPromo.code} diterapkan (-{formatIDR(appliedPromo.discount)})
              </div>
            )}

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
                marginTop: 16,
                fontSize: '0.94rem',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Subtotal Paket</span>
                <span>{formatIDR(subtotal)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>PPN (12%)</span>
                <span>{formatIDR(ppn)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Biaya Layanan / Gateway</span>
                <span>{formatIDR(gatewayFee)}</span>
              </div>
              {discount > 0 && (
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    color: 'var(--success-text)',
                  }}
                >
                  <span>Diskon Promo</span>
                  <span>-{formatIDR(discount)}</span>
                </div>
              )}

              <hr style={{ border: 'none', borderTop: '1px solid var(--border-subtle)', margin: '6px 0' }} />

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <strong style={{ fontSize: '1.05rem', color: 'var(--navy-900)' }}>
                  Total Bayar
                </strong>
                <strong style={{ fontSize: '1.45rem', color: 'var(--blue-700)' }}>
                  {formatIDR(total)}
                </strong>
              </div>
            </div>

            {formError && (
              <div
                style={{
                  marginTop: 16,
                  padding: 12,
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--danger-bg)',
                  color: 'var(--danger-text)',
                  fontSize: '0.85rem',
                  display: 'flex',
                  gap: 8,
                  alignItems: 'center',
                }}
              >
                <AlertCircle size={16} style={{ flexShrink: 0 }} />
                <span>{formError}</span>
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', marginTop: 20 }}
            >
              Buat Pesanan &amp; Bayar <ArrowRight size={17} />
            </button>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                marginTop: 14,
                fontSize: '0.8rem',
                color: 'var(--text-muted)',
              }}
            >
              <ShieldCheck size={15} /> Transaksi terenkripsi &amp; aman
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
