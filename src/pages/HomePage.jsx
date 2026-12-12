import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  ShieldCheck,
  Zap,
  CheckCircle2,
  Star,
  ArrowRight,
  Gem,
  Info,
  Users,
  Link2,
  KeyRound,
  AlertCircle,
  Tag,
} from 'lucide-react';
import {
  STORE_STATS,
  ROBUX_PACKAGES,
  DELIVERY_METHODS,
  PAYMENT_METHODS,
  formatIDR,
} from '../data/mockData';
import { useStore } from '../context/StoreContext';
import { calculateOrderTotals } from '../utils/pricing';
import ReviewForm from '../components/ReviewForm';

const METHOD_ICONS = {
  username: Users,
  gamepass: Link2,
  login: KeyRound,
};

export default function HomePage() {
  const navigate = useNavigate();
  const {
    createOrder,
    savedUsernames,
    reviews,
    adminSettings,
    calculatePaymentFee,
    packages,
    deliveryMethods,
    validateVoucher,
  } = useStore();
  const activePaymentChannels = adminSettings.paymentChannels.filter((c) => c.active);
  const activePackages = packages.filter((p) => p.active);
  const activeDeliveryMethods = deliveryMethods.filter((m) => m.active);

  const publishedReviews = reviews.filter((r) => r.moderation_status === 'published');
  const avgRating = publishedReviews.length
    ? (
        publishedReviews.reduce((sum, r) => sum + Number(r.rating), 0) / publishedReviews.length
      ).toFixed(1)
    : '5.0';

  const [methodId, setMethodId] = useState(
    activeDeliveryMethods[0]?.id || DELIVERY_METHODS[0].id
  );
  const [selectedPkgId, setSelectedPkgId] = useState(null);
  const [customAmount, setCustomAmount] = useState('');
  const [paymentId, setPaymentId] = useState(
    activePaymentChannels[0]?.id || PAYMENT_METHODS[0].id
  );

  const [username, setUsername] = useState(savedUsernames[0]?.username || '');
  const [gamepassUrl, setGamepassUrl] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [contact, setContact] = useState('');
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [promoError, setPromoError] = useState('');
  const [error, setError] = useState('');

  const selectedMethod =
    activeDeliveryMethods.find((m) => m.id === methodId) ||
    activeDeliveryMethods[0] ||
    DELIVERY_METHODS[0];
  const selectedPkg = activePackages.find((p) => p.id === selectedPkgId) || null;
  const selectedPayment =
    activePaymentChannels.find((p) => p.id === paymentId) ||
    activePaymentChannels[0] ||
    PAYMENT_METHODS[0];

  const isCustom = customAmount !== '' && Number(customAmount) >= 50;
  const activeAmount = isCustom ? Number(customAmount) : selectedPkg ? selectedPkg.amount : 0;
  const methodRate = selectedMethod.ratePerRobux || 135;
  const rawSubtotal = activeAmount * methodRate;
  const totals =
    activeAmount > 0
      ? calculateOrderTotals({
          subtotal: rawSubtotal,
          discount: appliedPromo?.discount || 0,
          feeType: selectedPayment?.feeType || 'fixed',
          feeValue: selectedPayment?.feeValue ?? selectedPayment?.fee ?? 0,
        })
      : { subtotal: 0, ppn: 0, adminFee: 0, discount: 0, total: 0 };
  const { subtotal, ppn, adminFee: gatewayFee, discount, total: totalBayar } = totals;
  const gamepassGross = Math.ceil(activeAmount / 0.7);

  const handleApplyPromo = async () => {
    if (activeAmount < 50) {
      setPromoError('Pilih nominal Robux terlebih dahulu.');
      return;
    }
    const res = await validateVoucher(promoInput, rawSubtotal);
    if (res.ok) {
      setAppliedPromo({ code: res.code, discount: res.discount });
      setPromoError('');
    } else {
      setAppliedPromo(null);
      setPromoError(res.message || 'Kode voucher tidak valid.');
    }
  };

  const handleOrderSubmit = async (e) => {
    e.preventDefault();
    if (activeAmount < 50) {
      setError('Mohon pilih paket Robux atau masukkan nominal kustom (min. 50 R$).');
      return;
    }
    if (!username.trim()) {
      setError('Mohon isi Username Roblox Anda.');
      return;
    }
    if (selectedMethod.requiresGamepass && !gamepassUrl.trim()) {
      setError('Mohon isi tautan Gamepass Anda.');
      return;
    }
    if (selectedMethod.requiresLogin && !loginPassword.trim()) {
      setError('Mohon isi password / catatan login akun untuk metode Login.');
      return;
    }

    setError('');
    const res = await createOrder({
      username: username.trim(),
      methodId: selectedMethod.id,
      methodName: selectedMethod.name,
      gamepassUrl: selectedMethod.requiresGamepass ? gamepassUrl.trim() : '',
      robuxAmount: activeAmount,
      subtotal,
      ppn,
      gatewayFee,
      discount,
      voucherCode: appliedPromo?.code || null,
      total: totalBayar,
      paymentMethodId: selectedPayment.id,
      paymentMethod: selectedPayment.name,
      contact: contact.trim() || '-',
    });

    if (!res.ok) {
      setError(res.message);
      return;
    }
    navigate(`/invoice/${res.order.id}`);
  };

  return (
    <div>
      {/* 1. SECTION BANNER */}
      <section
        style={{
          background: 'linear-gradient(135deg, #0F294A 0%, #1D4ED8 100%)',
          color: '#FFFFFF',
          padding: '64px 0',
        }}
      >
        <div className="container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: 36,
              alignItems: 'center',
            }}
          >
            <div>
              <span
                className="badge"
                style={{
                  background: 'rgba(255,255,255,0.16)',
                  color: '#FFFFFF',
                  marginBottom: 16,
                }}
              >
                <ShieldCheck size={14} /> Top Up Robux Resmi &amp; Terpercaya
              </span>
              <h1 style={{ color: '#FFFFFF', fontSize: 'clamp(2rem, 4vw, 2.75rem)', marginBottom: 14 }}>
                Beli Robux Lebih Mudah, Cepat &amp; Elegan
              </h1>
              <p style={{ color: '#DBEAFE', fontSize: '1.02rem', marginBottom: 26, maxWidth: 520 }}>
                Pilih metode pengiriman favorit Anda—via Username, Gamepass, atau Login—dengan harga
                transparan dan proses cepat {STORE_STATS.avgProcessTime}.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                <a
                  href="#order-section"
                  className="btn"
                  style={{ background: '#FFFFFF', color: '#0F294A', fontWeight: 700 }}
                >
                  Pesan Robux Sekarang <ArrowRight size={17} />
                </a>
                <Link
                  to="/track"
                  className="btn"
                  style={{
                    background: 'rgba(255,255,255,0.12)',
                    color: '#FFFFFF',
                    border: '1px solid rgba(255,255,255,0.28)',
                  }}
                >
                  Lacak Pesanan
                </Link>
              </div>
            </div>

            <div
              style={{
                background: 'rgba(255, 255, 255, 0.1)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                borderRadius: 'var(--radius-xl)',
                padding: 28,
              }}
            >
              <div className="grid-2" style={{ gap: 16 }}>
                <div>
                  <div style={{ fontSize: '0.82rem', color: '#BFDBFE' }}>Pesanan Selesai</div>
                  <div style={{ fontSize: '1.6rem', fontWeight: 800 }}>{STORE_STATS.totalOrders}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.82rem', color: '#BFDBFE' }}>Rating Pembeli</div>
                  <div style={{ fontSize: '1.6rem', fontWeight: 800 }}>{STORE_STATS.rating}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.82rem', color: '#BFDBFE' }}>Rata-rata Proses</div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{STORE_STATS.avgProcessTime}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.82rem', color: '#BFDBFE' }}>Stok Tersedia</div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>
                    {STORE_STATS.stockAvailable.toLocaleString('id-ID')} R$
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. SECTION PILIHAN PENGIRIMAN, JUMLAH ROBUX, PEMBAYARAN & TOTAL */}
      <section id="order-section" className="section">
        <div className="container">
          <div className="section-header">
            <h2>Pesan Robux Instan</h2>
            <p>
              Tentukan metode pengiriman, jumlah Robux, dan metode pembayaran Anda dalam satu
              halaman.
            </p>
          </div>

          <form onSubmit={handleOrderSubmit}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
                gap: 28,
                alignItems: 'start',
              }}
            >
              {/* Left Column: Delivery Method, Robux Amount, Payment Method */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                {/* A. Pilihan Pengiriman Robux */}
                <div className="card" style={{ padding: 28 }}>
                  <h3 style={{ fontSize: '1.15rem', marginBottom: 16 }}>
                    1. Pilih Metode Pengiriman Robux
                  </h3>
                  <div className="grid-2" style={{ gap: 12, marginBottom: 20 }}>
                    {activeDeliveryMethods.map((m) => {
                      const Icon = METHOD_ICONS[m.id] || Gem;
                      const active = m.id === methodId;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setMethodId(m.id)}
                          style={{
                            textAlign: 'left',
                            padding: 16,
                            borderRadius: 'var(--radius-md)',
                            border: active
                              ? '2px solid var(--blue-700)'
                              : '1px solid var(--border-subtle)',
                            background: active ? 'var(--bg-accent-soft)' : 'var(--bg-surface)',
                            cursor: 'pointer',
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                            <Icon size={18} color="#1D4ED8" />
                            <strong style={{ fontSize: '0.92rem', color: 'var(--navy-900)' }}>
                              {m.name}
                            </strong>
                          </div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                            {m.eta}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Dynamic Input based on Delivery Method */}
                  <div className="form-group">
                    <label className="form-label">Username Roblox</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Masukkan Username Roblox Anda"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                    />
                  </div>

                  {selectedMethod.requiresGamepass && (
                    <div className="form-group">
                      <label className="form-label">Tautan / Link Gamepass</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="https://www.roblox.com/game-pass/..."
                        value={gamepassUrl}
                        onChange={(e) => setGamepassUrl(e.target.value)}
                      />
                      <span className="form-hint">
                        Atur harga Gamepass menjadi{' '}
                        <strong>{gamepassGross.toLocaleString('id-ID')} Robux</strong> agar Anda
                        menerima bersih {activeAmount.toLocaleString('id-ID')} Robux.
                      </span>
                    </div>
                  )}

                  {selectedMethod.requiresLogin && (
                    <div className="form-group">
                      <label className="form-label">Password Akun Roblox</label>
                      <input
                        type="password"
                        className="form-input"
                        placeholder="Masukkan password akun untuk proses top up"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                      />
                      <span className="form-hint">
                        Data login dijaga kerahasiaannya dan hanya digunakan untuk pengisian Robux.
                      </span>
                    </div>
                  )}

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Nomor WhatsApp / Email (Opsional)</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="0812xxxx atau email@anda.com"
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                    />
                  </div>
                </div>

                {/* B. Pilihan Jumlah Robux & Harga */}
                <div className="card" style={{ padding: 28 }}>
                  <h3 style={{ fontSize: '1.15rem', marginBottom: 16 }}>
                    2. Pilih Jumlah Robux &amp; Harga
                  </h3>
                  <div className="grid-3" style={{ gap: 12, marginBottom: 18 }}>
                    {activePackages.map((pkg) => {
                      const active = !isCustom && pkg.id === selectedPkgId;
                      return (
                        <button
                          key={pkg.id}
                          type="button"
                          onClick={() => {
                            setSelectedPkgId(pkg.id);
                            setCustomAmount('');
                          }}
                          style={{
                            padding: '14px 12px',
                            borderRadius: 'var(--radius-md)',
                            border: active
                              ? '2px solid var(--blue-700)'
                              : '1px solid var(--border-subtle)',
                            background: active ? 'var(--bg-accent-soft)' : 'var(--bg-surface)',
                            cursor: 'pointer',
                            textAlign: 'left',
                          }}
                        >
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 6,
                              fontWeight: 700,
                              color: 'var(--navy-900)',
                              marginBottom: 4,
                            }}
                          >
                            <Gem size={15} color="#1D4ED8" />
                            {pkg.amount.toLocaleString('id-ID')} R$
                          </div>
                          <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                            {formatIDR(pkg.amount * methodRate)}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Atau Nominal Kustom (min. 50 R$)</label>
                    <input
                      type="number"
                      min="50"
                      max="50000"
                      placeholder="Contoh: 750"
                      className="form-input"
                      value={customAmount}
                      onChange={(e) => setCustomAmount(e.target.value)}
                    />
                  </div>
                </div>

                {/* C. Pilihan Pembayaran */}
                <div className="card" style={{ padding: 28 }}>
                  <h3 style={{ fontSize: '1.15rem', marginBottom: 16 }}>
                    3. Pilih Metode Pembayaran
                  </h3>
                  <div className="grid-2" style={{ gap: 12 }}>
                    {activePaymentChannels.map((pm) => {
                      const active = pm.id === selectedPayment.id;
                      const feePreview = calculatePaymentFee(subtotal, pm);
                      return (
                        <button
                          key={pm.id}
                          type="button"
                          onClick={() => setPaymentId(pm.id)}
                          style={{
                            textAlign: 'left',
                            padding: '14px 16px',
                            borderRadius: 'var(--radius-md)',
                            border: active
                              ? '2px solid var(--blue-700)'
                              : '1px solid var(--border-subtle)',
                            background: active ? 'var(--bg-accent-soft)' : 'var(--bg-surface)',
                            cursor: 'pointer',
                          }}
                        >
                          <div style={{ fontWeight: 700, fontSize: '0.92rem', color: 'var(--navy-900)' }}>
                            {pm.code}
                          </div>
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                            {pm.name}
                          </div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--blue-700)', marginTop: 4 }}>
                            Biaya layanan: {formatIDR(feePreview)}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Right Column: Total Pembayaran */}
              <div className="card" style={{ padding: 28, position: 'sticky', top: 92 }}>
                <h3 style={{ fontSize: '1.15rem', marginBottom: 18 }}>Total Pembayaran</h3>

                <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Kode voucher (cth: RBXBARU)"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    style={{ padding: '10px 12px' }}
                  />
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={handleApplyPromo}
                  >
                    <Tag size={14} /> Terapkan
                  </button>
                </div>
                {promoError && (
                  <div style={{ fontSize: '0.8rem', color: 'var(--danger-text)', marginBottom: 10 }}>
                    {promoError}
                  </div>
                )}
                {appliedPromo && (
                  <div style={{ fontSize: '0.82rem', color: 'var(--success-text)', marginBottom: 10 }}>
                    Voucher {appliedPromo.code} diterapkan (-{formatIDR(appliedPromo.discount)})
                  </div>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: 12, fontSize: '0.94rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Metode Pengiriman</span>
                    <strong>{selectedMethod.name}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Jumlah Robux</span>
                    <strong>{activeAmount.toLocaleString('id-ID')} R$</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Harga Paket</span>
                    <span>{formatIDR(subtotal)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>PPN (12%)</span>
                    <span>{formatIDR(ppn)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>
                      Biaya Layanan ({selectedPayment.code})
                    </span>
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
                      <span>Diskon Voucher</span>
                      <span>-{formatIDR(discount)}</span>
                    </div>
                  )}

                  <hr style={{ border: 'none', borderTop: '1px solid var(--border-subtle)', margin: '4px 0' }} />

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong style={{ fontSize: '1.05rem', color: 'var(--navy-900)' }}>
                      Total Bayar
                    </strong>
                    <strong style={{ fontSize: '1.5rem', color: 'var(--blue-700)' }}>
                      {formatIDR(totalBayar)}
                    </strong>
                  </div>
                </div>

                {error && (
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
                    <AlertCircle size={16} />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ width: '100%', marginTop: 22 }}
                >
                  Bayar Sekarang <ArrowRight size={17} />
                </button>

                <div
                  style={{
                    marginTop: 14,
                    padding: 10,
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--bg-accent-soft)',
                    fontSize: '0.8rem',
                    color: 'var(--navy-900)',
                    display: 'flex',
                    gap: 8,
                  }}
                >
                  <Info size={16} color="#1D4ED8" style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>{selectedMethod.shortDesc}</span>
                </div>
              </div>
            </div>
          </form>
        </div>
      </section>

      {/* 3. SECTION REVIEW & TESTIMONI */}
      <section
        className="section"
        style={{
          background: '#FFFFFF',
          borderTop: '1px solid var(--border-subtle)',
        }}
      >
        <div className="container">
          <div className="section-header">
            <h2>Review &amp; Testimoni Pembeli</h2>
            <p>
              Rata-rata rating <strong>{avgRating}/5.0</strong> dari{' '}
              <strong>{publishedReviews.length} ulasan</strong> terverifikasi berbasis Invoice.
            </p>
          </div>

          <div className="grid-3" style={{ marginBottom: 36 }}>
            {publishedReviews.map((t) => (
              <div key={t.id} className="card-flat" style={{ padding: 24 }}>
                <div style={{ display: 'flex', gap: 4, marginBottom: 12 }}>
                  {Array.from({ length: Number(t.rating) }).map((_, idx) => (
                    <Star key={idx} size={16} fill="#F59E0B" color="#F59E0B" />
                  ))}
                </div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginBottom: 18 }}>
                  &ldquo;{t.comment}&rdquo;
                </p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.92rem', color: 'var(--navy-900)' }}>
                      {t.masked_name}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {Number(t.robux_amount || 0).toLocaleString('id-ID')} R$
                    </div>
                  </div>
                  <span className="badge badge-blue" style={{ fontSize: '0.72rem' }}>
                    {t.method_name || 'Terverifikasi'}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div style={{ maxWidth: 720, margin: '0 auto' }}>
            <ReviewForm title="Sudah Pernah Order? Tulis Ulasan Anda" />
          </div>
        </div>
      </section>
    </div>
  );
}
