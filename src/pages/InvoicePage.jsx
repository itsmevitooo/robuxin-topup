import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Clock,
  Copy,
  CheckCircle2,
  RefreshCw,
  ArrowRight,
  QrCode,
  AlertCircle,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatIDR } from '../data/mockData';
import ReviewForm from '../components/ReviewForm';

const STATUS_MAP = {
  waiting_payment: { label: 'Menunggu Pembayaran', badge: 'badge-warning' },
  waiting_verification: { label: 'Menunggu Verifikasi Admin', badge: 'badge-blue' },
  payment_received: { label: 'Pembayaran Diterima', badge: 'badge-blue' },
  processing: { label: 'Sedang Diproses', badge: 'badge-blue' },
  completed: { label: 'Selesai', badge: 'badge-success' },
  failed_refund: { label: 'Dibatalkan / Refund', badge: 'badge-danger' },
};

export default function InvoicePage() {
  const { id } = useParams();
  const { getOrderById, confirmBuyerPayment } = useStore();
  const localOrder = getOrderById(id);
  const [remoteOrder, setRemoteOrder] = useState(null);
  const order = remoteOrder || localOrder;

  useEffect(() => {
    if (!id) return;
    const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:4000';
    fetch(`${apiBase}/api/orders/${id}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.order) {
          const o = data.order;
          setRemoteOrder({
            id: o.invoice_code,
            username: o.roblox_username,
            robuxAmount: Number(o.robux_amount),
            methodName: o.method_name,
            total: Number(o.total_idr),
            subtotal: localOrder?.subtotal ?? Number(o.total_idr),
            ppn: localOrder?.ppn ?? 0,
            gatewayFee: localOrder?.gatewayFee ?? 0,
            discount: localOrder?.discount ?? 0,
            status: o.status,
            paymentMethod: localOrder?.paymentMethod || o.method_name,
            accountNumber: localOrder?.accountNumber || o.account_number || '',
            accountHolder: localOrder?.accountHolder || o.account_holder || '',
            qrImageUrl: localOrder?.qrImageUrl || '',
            paymentInstruction: localOrder?.paymentInstruction || '',
          });
        }
      })
      .catch(() => {});
  }, [id]);

  const [secondsLeft, setSecondsLeft] = useState(3540);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!order || order.status !== 'waiting_payment') return;
    const timer = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [order]);

  if (!order) {
    return (
      <div className="section">
        <div className="container" style={{ maxWidth: 620, textAlign: 'center' }}>
          <div className="card" style={{ padding: 40 }}>
            <AlertCircle size={40} color="#DC2626" style={{ margin: '0 auto 12px' }} />
            <h2 style={{ marginBottom: 8 }}>Invoice Tidak Ditemukan</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>
              Nomor invoice <strong>{id}</strong> tidak ditemukan dalam sistem kami.
            </p>
            <Link to="/" className="btn btn-primary">
              Kembali ke Beranda
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const statusInfo = STATUS_MAP[order.status] || STATUS_MAP.waiting_payment;

  const handleCopy = (text) => {
    navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="section">
      <div className="container" style={{ maxWidth: 820 }}>
        <div className="card" style={{ padding: 32 }}>
          {/* Header */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 16,
              paddingBottom: 20,
              borderBottom: '1px solid var(--border-subtle)',
              marginBottom: 24,
            }}
          >
            <div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Nomor Invoice</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <h1 style={{ fontSize: '1.5rem' }}>{order.id}</h1>
                <button
                  type="button"
                  onClick={() => handleCopy(order.id)}
                  className="btn btn-outline btn-sm"
                  style={{ padding: '4px 10px' }}
                >
                  <Copy size={14} /> {copied ? 'Tersalin' : 'Salin'}
                </button>
              </div>
            </div>

            <span className={`badge ${statusInfo.badge}`} style={{ fontSize: '0.88rem', padding: '6px 14px' }}>
              {statusInfo.label}
            </span>
          </div>

          {/* Countdown */}
          {order.status === 'waiting_payment' && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 12,
                padding: '14px 18px',
                background: 'var(--warning-bg)',
                borderRadius: 'var(--radius-md)',
                marginBottom: 24,
                color: 'var(--warning-text)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600 }}>
                <Clock size={18} /> Selesaikan pembayaran sebelum batas waktu berakhir
              </div>
              <strong style={{ fontSize: '1.15rem', fontVariantNumeric: 'tabular-nums' }}>
                {mins}:{secs}
              </strong>
            </div>
          )}

          {/* Payment Instruction Box */}
          <div className="grid-2" style={{ gap: 24, marginBottom: 28 }}>
            <div
              style={{
                padding: 20,
                background: 'var(--bg-page)',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-subtle)',
                textAlign: 'center',
              }}
            >
              <div style={{ fontWeight: 700, marginBottom: 12, color: 'var(--navy-900)' }}>
                {order.paymentMethod}
              </div>

              {order.accountNumber ? (
                <div style={{ padding: '16px 12px' }}>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: 4 }}>
                    Nomor Rekening / Tujuan
                  </div>
                  <div
                    style={{
                      fontSize: '1.35rem',
                      fontWeight: 800,
                      letterSpacing: '0.04em',
                      color: 'var(--blue-700)',
                      marginBottom: 4,
                    }}
                  >
                    {order.accountNumber}
                  </div>
                  {order.accountHolder && (
                    <div style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--navy-900)', marginBottom: 12 }}>
                      a.n. {order.accountHolder}
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => handleCopy(order.accountNumber)}
                    className="btn btn-secondary btn-sm"
                  >
                    <Copy size={14} /> Salin Nomor
                  </button>
                </div>
              ) : order.qrImageUrl ? (
                <img
                  src={order.qrImageUrl}
                  alt="QR Pembayaran"
                  style={{
                    width: 170,
                    height: 170,
                    objectFit: 'contain',
                    margin: '0 auto 12px',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-subtle)',
                    background: '#FFFFFF',
                  }}
                />
              ) : (
                <div
                  style={{
                    width: 150,
                    height: 150,
                    margin: '0 auto 12px',
                    background: '#FFFFFF',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-md)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--navy-900)',
                  }}
                >
                  <QrCode size={108} strokeWidth={1.5} />
                </div>
              )}

              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 8 }}>
                {order.paymentInstruction ||
                  'Selesaikan pembayaran sesuai nominal tepat hingga digit terakhir.'}
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: '0.93rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Username Roblox</span>
                  <strong>@{order.username}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Paket Robux</span>
                  <strong>{order.robuxAmount.toLocaleString('id-ID')} R$</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Metode Kirim</span>
                  <strong>{order.methodName}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Subtotal</span>
                  <span>{formatIDR(order.subtotal)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>PPN (12%)</span>
                  <span>{formatIDR(order.ppn ?? Math.round(order.subtotal * 0.12))}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Biaya Layanan</span>
                  <span>{formatIDR(order.gatewayFee)}</span>
                </div>
                {order.discount > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--success-text)' }}>
                    <span>Diskon</span>
                    <span>-{formatIDR(order.discount)}</span>
                  </div>
                )}
                <hr style={{ border: 'none', borderTop: '1px solid var(--border-subtle)' }} />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong>Total Bayar</strong>
                  <strong style={{ fontSize: '1.35rem', color: 'var(--blue-700)' }}>
                    {formatIDR(order.total)}
                  </strong>
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'space-between', alignItems: 'center' }}>
            {order.status === 'waiting_payment' ? (
              <button
                type="button"
                className="btn btn-primary"
                onClick={async () => {
                  await confirmBuyerPayment(order.id);
                  setRemoteOrder((prev) =>
                    prev ? { ...prev, status: 'waiting_verification' } : prev
                  );
                }}
              >
                <CheckCircle2 size={16} /> Saya Sudah Bayar
              </button>
            ) : (
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                {order.status === 'waiting_verification'
                  ? 'Konfirmasi terkirim. Menunggu verifikasi Admin.'
                  : 'Status pembayaran diperbarui oleh Admin.'}
              </span>
            )}

            <Link to={`/track?id=${order.id}`} className="btn btn-secondary">
              Lacak Progress Pesanan <ArrowRight size={16} />
            </Link>
          </div>
        </div>

        <div style={{ marginTop: 28 }}>
          <ReviewForm defaultInvoiceCode={order.id} title="Beri Ulasan untuk Pesanan Ini" />
        </div>
      </div>
    </div>
  );
}
