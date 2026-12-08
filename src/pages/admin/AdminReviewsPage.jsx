import { useState } from 'react';
import { Search, Eye, EyeOff, Flag, Trash2, Star } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

const MOD_BADGE = {
  published: { label: 'Ditampilkan', cls: 'bg-success-subtle text-success' },
  hidden: { label: 'Disembunyikan', cls: 'bg-secondary-subtle text-secondary' },
  flagged: { label: 'Ditandai', cls: 'bg-warning-subtle text-warning-emphasis' },
};

export default function AdminReviewsPage() {
  const { reviews, moderateReview, deleteReview } = useStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [ratingFilter, setRatingFilter] = useState('all');

  const filtered = reviews.filter((r) => {
    const matchStatus = statusFilter === 'all' || r.moderation_status === statusFilter;
    const matchRating = ratingFilter === 'all' || Number(r.rating) === Number(ratingFilter);
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      r.invoice_code.toLowerCase().includes(q) ||
      r.comment.toLowerCase().includes(q) ||
      r.masked_name.toLowerCase().includes(q);
    return matchStatus && matchRating && matchSearch;
  });

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h4 className="fw-bold mb-1">Manajemen Review Pelanggan</h4>
          <p className="text-muted mb-0 small">
            Pantau dan moderasi ulasan pembeli berbasis Kode Invoice secara real-time.
          </p>
        </div>

        <div className="d-flex flex-wrap gap-2">
          <div className="input-group input-group-sm" style={{ width: 240 }}>
            <span className="input-group-text bg-white">
              <Search size={14} />
            </span>
            <input
              type="text"
              className="form-control"
              placeholder="Cari Invoice / kata kunci..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="form-select form-select-sm"
            style={{ width: 140 }}
            value={ratingFilter}
            onChange={(e) => setRatingFilter(e.target.value)}
          >
            <option value="all">Semua Rating</option>
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>
                {n} Bintang
              </option>
            ))}
          </select>

          <select
            className="form-select form-select-sm"
            style={{ width: 160 }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">Semua Status</option>
            <option value="published">Ditampilkan</option>
            <option value="hidden">Disembunyikan</option>
            <option value="flagged">Ditandai</option>
          </select>
        </div>
      </div>

      <div className="card border-0 shadow-sm">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Invoice</th>
                <th>Nama Tersamarkan</th>
                <th>Rating</th>
                <th>Ulasan</th>
                <th>Status</th>
                <th className="text-end">Moderasi</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => {
                const badge = MOD_BADGE[r.moderation_status] || MOD_BADGE.published;
                return (
                  <tr key={r.id}>
                    <td className="fw-semibold">{r.invoice_code}</td>
                    <td>{r.masked_name}</td>
                    <td>
                      <span className="d-inline-flex align-items-center gap-1 fw-semibold">
                        <Star size={14} fill="#F59E0B" color="#F59E0B" /> {r.rating}
                      </span>
                    </td>
                    <td style={{ maxWidth: 320 }} className="small text-muted">
                      {r.comment}
                    </td>
                    <td>
                      <span className={`badge ${badge.cls}`}>{badge.label}</span>
                    </td>
                    <td className="text-end">
                      <div className="btn-group btn-group-sm">
                        <button
                          type="button"
                          className="btn btn-outline-success"
                          title="Tampilkan"
                          onClick={() => moderateReview(r.id, 'published')}
                        >
                          <Eye size={14} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline-secondary"
                          title="Sembunyikan"
                          onClick={() => moderateReview(r.id, 'hidden')}
                        >
                          <EyeOff size={14} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline-warning"
                          title="Tandai"
                          onClick={() => moderateReview(r.id, 'flagged')}
                        >
                          <Flag size={14} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline-danger"
                          title="Hapus"
                          onClick={() => deleteReview(r.id)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center py-4 text-muted">
                    Tidak ada ulasan yang cocok dengan filter.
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
