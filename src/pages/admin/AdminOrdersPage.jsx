import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Edit3, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatIDR } from '../../data/mockData';

const STATUS_OPTIONS = [
  { value: 'waiting_payment', label: 'Pending (Menunggu Bayar)' },
  { value: 'waiting_verification', label: 'Pembeli Sudah Bayar (Perlu Verifikasi)' },
  { value: 'payment_received', label: 'Paid (Pembayaran Diterima)' },
  { value: 'processing', label: 'Processing (Sedang Diproses)' },
  { value: 'completed', label: 'Completed (Selesai)' },
  { value: 'failed_refund', label: 'Failed / Refund' },
];

export default function AdminOrdersPage() {
  const [searchParams] = useSearchParams();
  const { orders, updateOrderAdmin } = useStore();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [editingOrder, setEditingOrder] = useState(() => {
    const pre = searchParams.get('selected');
    return pre ? orders.find((o) => o.id === pre) || null : null;
  });

  const [formState, setFormState] = useState({
    status: editingOrder?.status || 'waiting_payment',
    adminNote: editingOrder?.adminNote || '',
    proofUrl: editingOrder?.proofUrl || '',
    refundReason: editingOrder?.refundReason || '',
  });

  const openModal = (order) => {
    setEditingOrder(order);
    setFormState({
      status: order.status,
      adminNote: order.adminNote || '',
      proofUrl: order.proofUrl || '',
      refundReason: order.refundReason || '',
    });
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!editingOrder) return;
    updateOrderAdmin(editingOrder.id, formState);
    setEditingOrder(null);
  };

  const filtered = orders.filter((o) => {
    const matchStatus = statusFilter === 'all' || o.status === statusFilter;
    const q = search.trim().toLowerCase();
    return (
      matchStatus &&
      (!q || o.id.toLowerCase().includes(q) || o.username.toLowerCase().includes(q))
    );
  });

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h4 className="fw-bold mb-1">Manajemen Pesanan</h4>
          <p className="text-muted mb-0 small">
            Ubah status pesanan, tambahkan bukti pengiriman, atau tandai refund.
          </p>
        </div>

        <div className="d-flex gap-2">
          <div className="input-group input-group-sm" style={{ width: 240 }}>
            <span className="input-group-text bg-white">
              <Search size={14} />
            </span>
            <input
              type="text"
              className="form-control"
              placeholder="Cari Invoice / Username..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="form-select form-select-sm"
            style={{ width: 170 }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">Semua Status</option>
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="card border-0 shadow-sm">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Invoice</th>
                <th>Username</th>
                <th>Robux</th>
                <th>Metode</th>
                <th>Total</th>
                <th>Status</th>
                <th>Catatan Admin</th>
                <th className="text-end">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((o) => (
                <tr key={o.id}>
                  <td className="fw-semibold">{o.id}</td>
                  <td>@{o.username}</td>
                  <td>{o.robuxAmount.toLocaleString('id-ID')} R$</td>
                  <td>{o.methodName}</td>
                  <td>{formatIDR(o.total)}</td>
                  <td>
                    <span className="badge bg-primary-subtle text-primary">{o.status}</span>
                  </td>
                  <td className="small text-muted">{o.adminNote || '-'}</td>
                  <td className="text-end">
                    <button
                      type="button"
                      className="btn btn-sm btn-primary d-inline-flex align-items-center gap-1"
                      onClick={() => openModal(o)}
                    >
                      <Edit3 size={14} /> Detail / Proses
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Detail & Aksi Cepat */}
      {editingOrder && (
        <div
          className="modal d-block"
          style={{ backgroundColor: 'rgba(15, 41, 74, 0.5)' }}
          tabIndex="-1"
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">Kelola Pesanan {editingOrder.id}</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setEditingOrder(null)}
                  aria-label="Close"
                />
              </div>
              <form onSubmit={handleSave}>
                <div className="modal-body">
                  <div className="bg-light p-3 rounded-3 mb-3 small">
                    <div>
                      <strong>Username:</strong> @{editingOrder.username}
                    </div>
                    <div>
                      <strong>Paket:</strong> {editingOrder.robuxAmount.toLocaleString('id-ID')} R$ (
                      {editingOrder.methodName})
                    </div>
                    {editingOrder.gamepassUrl && (
                      <div className="text-truncate">
                        <strong>Gamepass:</strong> {editingOrder.gamepassUrl}
                      </div>
                    )}
                    <div>
                      <strong>Kontak:</strong> {editingOrder.contact}
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold small">Status Pesanan</label>
                    <select
                      className="form-select"
                      value={formState.status}
                      onChange={(e) => setFormState({ ...formState, status: e.target.value })}
                    >
                      {STATUS_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold small">
                      Catatan Admin / Bukti Penyelesaian
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Contoh: Sudah dikirim via Group Payout / Link bukti"
                      value={formState.adminNote}
                      onChange={(e) => setFormState({ ...formState, adminNote: e.target.value })}
                    />
                  </div>

                  {formState.status === 'failed_refund' && (
                    <div className="mb-3">
                      <label className="form-label fw-semibold small text-danger">
                        Alasan Refund / Pembatalan
                      </label>
                      <textarea
                        rows={2}
                        className="form-control"
                        placeholder="Tuliskan alasan refund..."
                        value={formState.refundReason}
                        onChange={(e) =>
                          setFormState({ ...formState, refundReason: e.target.value })
                        }
                      />
                    </div>
                  )}
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-light"
                    onClick={() => setEditingOrder(null)}
                  >
                    <X size={15} /> Batal
                  </button>
                  <button type="submit" className="btn btn-primary">
                    Simpan Perubahan
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
