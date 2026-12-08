import { useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Search,
  CheckCircle2,
  Clock,
  CreditCard,
  Package,
  RefreshCw,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatIDR } from '../data/mockData';

const STEPS = [
  { key: 'waiting_payment', label: 'Menunggu Pembayaran', icon: Clock },
  { key: 'payment_received', label: 'Pembayaran Diterima', icon: CreditCard },
  { key: 'processing', label: 'Sedang Diproses', icon: Package },
  { key: 'completed', label: 'Selesai', icon: CheckCircle2 },
];

export default function TrackOrderPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialId = searchParams.get('id') || 'INV-20261207-002';
  const [query, setQuery] = useState(initialId);
  const { getOrderById, orders } = useStore();

  const order = getOrderById(searchParams.get('id') || initialId);
  const currentStepIdx = order ? STEPS.findIndex((s) => s.key === order.status) : -1;

  const handleSearch = (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setSearchParams({ id: query.trim() });
  };

  return (
    <div className="section">
      <div className="container" style={{ maxWidth: 860 }}>
        <div className="section-header" style={{ marginBottom: 32 }}>
          <h1>Lacak Status Pesanan</h1>
          <p>Masukkan Nomor Invoice Anda untuk melihat tahapan proses pengiriman Robux.</p>
        </div>

        {/* Search Box */}
        <form
          onSubmit={handleSearch}
          className="card"
          style={{ padding: 20, display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}
        >
          <input
            type="text"
            className="form-input"
            style={{ flex: 1, minWidth: 220 }}
            placeholder="Masukkan Nomor Invoice (contoh: INV-20261207-001)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button type="submit" className="btn btn-primary">
            <Search size={17} /> Lacak Pesanan
          </button>
        </form>

        {/* Quick sample invoices */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 28, alignItems: 'center' }}>
          <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>Contoh Invoice:</span>
          {orders.slice(0, 3).map((o) => (
            <button
              key={o.id}
              type="button"
              className="badge badge-blue"
              style={{ border: 'none', cursor: 'pointer' }}
              onClick={() => {
                setQuery(o.id);
                setSearchParams({ id: o.id });
              }}
            >
              {o.id}
            </button>
          ))}
        </div>

        {order ? (
          <div className="card" style={{ padding: 32 }}>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                gap: 12,
                marginBottom: 32,
              }}
            >
              <div>
                <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>Nomor Invoice</div>
                <h2 style={{ fontSize: '1.35rem' }}>{order.id}</h2>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>Total Pembayaran</div>
                <strong style={{ fontSize: '1.2rem', color: 'var(--blue-700)' }}>
                  {formatIDR(order.total)}
                </strong>
              </div>
            </div>

            {/* 4-Step Visual Progress */}
            <div className="grid-4" style={{ gap: 14, marginBottom: 32 }}>
              {STEPS.map((step, idx) => {
                const Icon = step.icon;
                const done = idx <= currentStepIdx;
                const active = idx === currentStepIdx;
                return (
                  <div
                    key={step.key}
                    style={{
                      padding: 16,
                      borderRadius: 'var(--radius-md)',
                      border: active
                        ? '2px solid var(--blue-700)'
                        : '1px solid var(--border-subtle)',
                      background: done ? 'var(--bg-accent-soft)' : 'var(--bg-page)',
                      textAlign: 'center',
                    }}
                  >
                    <div
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: '50%',
                        margin: '0 auto 10px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: done ? 'var(--blue-700)' : '#E2E8F0',
                        color: done ? '#FFFFFF' : '#64748B',
                      }}
                    >
                      <Icon size={18} />
                    </div>
                    <div
                      style={{
                        fontSize: '0.85rem',
                        fontWeight: done ? 700 : 500,
                        color: done ? 'var(--navy-900)' : 'var(--text-muted)',
                      }}
                    >
                      {step.label}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Details */}
            <div
              style={{
                padding: 20,
                background: 'var(--bg-page)',
                borderRadius: 'var(--radius-md)',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: 16,
                marginBottom: 24,
                fontSize: '0.9rem',
              }}
            >
              <div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Username</div>
                <strong>@{order.username}</strong>
              </div>
              <div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Jumlah Robux</div>
                <strong>{order.robuxAmount.toLocaleString('id-ID')} R$</strong>
              </div>
              <div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Metode Kirim</div>
                <strong>{order.methodName}</strong>
              </div>
              <div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Pembayaran</div>
                <strong>{order.paymentMethod}</strong>
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                Status diperbarui secara real-time oleh Admin/Owner.
              </span>
              <Link to={`/invoice/${order.id}`} className="btn btn-outline btn-sm">
                Lihat Detail Invoice
              </Link>
            </div>
          </div>
        ) : (
          <div className="card" style={{ padding: 36, textAlign: 'center' }}>
            <p style={{ color: 'var(--text-secondary)' }}>
              Nomor invoice tidak ditemukan. Pastikan penulisan sudah benar.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
