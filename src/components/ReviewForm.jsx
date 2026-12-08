import { useState } from 'react';
import { Star, Send, CheckCircle2, AlertCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function ReviewForm({ defaultInvoiceCode = '', title = 'Tulis Ulasan Anda' }) {
  const { submitReview } = useStore();

  const [invoiceCode, setInvoiceCode] = useState(defaultInvoiceCode);
  const [rating, setRating] = useState(5);
  const [maskedName, setMaskedName] = useState('');
  const [comment, setComment] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!invoiceCode.trim() || !comment.trim()) {
      setFeedback({ ok: false, message: 'Kode Invoice dan ulasan wajib diisi.' });
      return;
    }
    setSubmitting(true);
    const res = await submitReview({
      invoiceCode,
      rating,
      comment,
      maskedName,
    });
    setSubmitting(false);
    setFeedback(res);
    if (res.ok) {
      setComment('');
      setMaskedName('');
    }
  };

  return (
    <div className="card" style={{ padding: 24 }}>
      <h3 style={{ fontSize: '1.1rem', marginBottom: 14 }}>{title}</h3>
      <form onSubmit={handleSubmit}>
        <div className="grid-2" style={{ gap: 12 }}>
          <div className="form-group">
            <label className="form-label">Kode Invoice</label>
            <input
              type="text"
              className="form-input"
              placeholder="INV-20261207-001"
              value={invoiceCode}
              onChange={(e) => setInvoiceCode(e.target.value)}
              readOnly={Boolean(defaultInvoiceCode)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Nama Tampilan (Opsional, otomatis disamarkan)</label>
            <input
              type="text"
              className="form-input"
              placeholder="Kosongkan untuk samarkan otomatis"
              value={maskedName}
              onChange={(e) => setMaskedName(e.target.value)}
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Rating</label>
          <div style={{ display: 'flex', gap: 6 }}>
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  padding: 2,
                }}
                aria-label={`Beri ${star} bintang`}
              >
                <Star
                  size={24}
                  fill={star <= rating ? '#F59E0B' : 'none'}
                  color={star <= rating ? '#F59E0B' : '#CBD5E1'}
                />
              </button>
            ))}
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Ulasan Singkat</label>
          <textarea
            rows={3}
            className="form-textarea"
            placeholder="Ceritakan pengalaman transaksi Anda di Robuxin..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            required
          />
        </div>

        {feedback && (
          <div
            style={{
              padding: 12,
              borderRadius: 'var(--radius-sm)',
              background: feedback.ok ? 'var(--success-bg)' : 'var(--danger-bg)',
              color: feedback.ok ? 'var(--success-text)' : 'var(--danger-text)',
              fontSize: '0.86rem',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              marginBottom: 14,
            }}
          >
            {feedback.ok ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
            <span>{feedback.message}</span>
          </div>
        )}

        <button type="submit" className="btn btn-primary btn-sm" disabled={submitting}>
          <Send size={15} /> {submitting ? 'Mengirim...' : 'Kirim Ulasan'}
        </button>
      </form>
    </div>
  );
}
