import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  TrendingUp,
  ShoppingCart,
  Clock,
  CheckCircle2,
  DollarSign,
  Search,
  Eye,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatIDR } from '../../data/mockData';

const STATUS_BADGE = {
  waiting_payment: { label: 'Pending', cls: 'bg-warning-subtle text-warning-emphasis' },
  waiting_verification: { label: 'Pembeli Sudah Bayar', cls: 'bg-info-subtle text-info-emphasis' },
  payment_received: { label: 'Paid', cls: 'bg-primary-subtle text-primary' },
  processing: { label: 'Processing', cls: 'bg-primary-subtle text-primary' },
  completed: { label: 'Completed', cls: 'bg-success-subtle text-success' },
  failed_refund: { label: 'Failed/Refund', cls: 'bg-danger-subtle text-danger' },
};

export default function AdminDashboardPage() {
  const { orders, adminUser } = useStore();
  const isOwner = adminUser?.role === 'Owner';
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');

  const totalRevenue = orders
    .filter((o) => o.status !== 'failed_refund')
    .reduce((sum, o) => sum + o.total, 0);
  const waitingProcess = orders.filter(
    (o) => o.status === 'payment_received' || o.status === 'processing'
  ).length;
  const completedCount = orders.filter((o) => o.status === 'completed').length;
  const completionRate = orders.length ? Math.round((completedCount / orders.length) * 100) : 0;
  const estimatedMargin = Math.round(totalRevenue * 0.18);

  const filteredOrders = orders.filter((o) => {
    const matchStatus = statusFilter === 'all' || o.status === statusFilter;
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q || o.id.toLowerCase().includes(q) || o.username.toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  return (
    <div>
      {/* Metric Cards */}
      <div className="row g-3 mb-4">
        <div className="col-md-6 col-xl">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <span className="text-muted small fw-semibold">Total Omzet</span>
                <TrendingUp size={18} className="text-primary" />
              </div>
              <h4 className="fw-bold mb-0 text-dark">
                {isOwner ? formatIDR(totalRevenue) : 'Terkunci (Owner)'}
              </h4>
              <small className={isOwner ? 'text-success' : 'text-muted'}>
                {isOwner ? '+12.4% dari kemarin' : 'Khusus role Owner'}
              </small>
            </div>
          </div>
        </div>

        <div className="col-md-6 col-xl">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <span className="text-muted small fw-semibold">Pesanan Hari Ini</span>
                <ShoppingCart size={18} className="text-primary" />
              </div>
              <h4 className="fw-bold mb-0 text-dark">{orders.length}</h4>
              <small className="text-muted">Total transaksi masuk</small>
            </div>
          </div>
        </div>

        <div className="col-md-6 col-xl">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <span className="text-muted small fw-semibold">Menunggu Proses</span>
                <Clock size={18} className="text-warning" />
              </div>
              <h4 className="fw-bold mb-0 text-dark">{waitingProcess}</h4>
              <small className="text-muted">Perlu tindakan admin</small>
            </div>
          </div>
        </div>

        <div className="col-md-6 col-xl">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <span className="text-muted small fw-semibold">Tingkat Selesai</span>
                <CheckCircle2 size={18} className="text-success" />
              </div>
              <h4 className="fw-bold mb-0 text-dark">{completionRate}%</h4>
              <small className="text-muted">{completedCount} pesanan selesai</small>
            </div>
          </div>
        </div>

        <div className="col-md-6 col-xl">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <span className="text-muted small fw-semibold">Margin Keuntungan</span>
                <DollarSign size={18} className="text-primary" />
              </div>
              <h4 className="fw-bold mb-0 text-primary">
                {isOwner ? formatIDR(estimatedMargin) : 'Terkunci (Owner)'}
              </h4>
              <small className="text-muted">
                {isOwner ? 'Estimasi bersih (~18%)' : 'Khusus role Owner'}
              </small>
            </div>
          </div>
        </div>
      </div>

      {/* Latest Orders Table */}
      <div className="card border-0 shadow-sm">
        <div className="card-header bg-white py-3 d-flex flex-wrap justify-content-between align-items-center gap-3">
          <h6 className="mb-0 fw-bold">Pesanan Terbaru</h6>
          <div className="d-flex flex-wrap gap-2">
            <div className="input-group input-group-sm" style={{ width: 240 }}>
              <span className="input-group-text bg-light border-end-0">
                <Search size={14} />
              </span>
              <input
                type="text"
                className="form-control border-start-0"
                placeholder="Cari Invoice / Username..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              className="form-select form-select-sm"
              style={{ width: 160 }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">Semua Status</option>
              <option value="waiting_payment">Pending</option>
              <option value="payment_received">Paid</option>
              <option value="processing">Processing</option>
              <option value="completed">Completed</option>
              <option value="failed_refund">Failed/Refund</option>
            </select>
          </div>
        </div>

        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Invoice ID</th>
                <th>Username Roblox</th>
                <th>Paket</th>
                <th>Metode</th>
                <th>Total</th>
                <th>Status</th>
                <th className="text-end">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((o) => {
                const badge = STATUS_BADGE[o.status] || STATUS_BADGE.waiting_payment;
                return (
                  <tr key={o.id}>
                    <td className="fw-semibold">{o.id}</td>
                    <td>@{o.username}</td>
                    <td>{o.robuxAmount.toLocaleString('id-ID')} R$</td>
                    <td>{o.methodName}</td>
                    <td className="fw-semibold">{formatIDR(o.total)}</td>
                    <td>
                      <span className={`badge ${badge.cls}`}>{badge.label}</span>
                    </td>
                    <td className="text-end">
                      <Link
                        to={`/admin/orders?selected=${o.id}`}
                        className="btn btn-sm btn-outline-primary d-inline-flex align-items-center gap-1"
                      >
                        <Eye size={14} /> Kelola
                      </Link>
                    </td>
                  </tr>
                );
              })}
              {filteredOrders.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-center py-4 text-muted">
                    Tidak ada pesanan yang cocok dengan filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
