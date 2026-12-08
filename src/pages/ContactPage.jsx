import { useState } from 'react';
import { MessageCircle, Mail, Clock, Send, CheckCircle2 } from 'lucide-react';

export default function ContactPage() {
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({ name: '', invoice: '', message: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.message.trim()) return;
    setSent(true);
  };

  return (
    <div className="section">
      <div className="container" style={{ maxWidth: 920 }}>
        <div className="section-header">
          <h1>Bantuan &amp; Layanan Pelanggan</h1>
          <p>Ada pertanyaan atau kendala pesanan? Tim CS kami siap membantu Anda dengan ramah.</p>
        </div>

        <div className="grid-3" style={{ marginBottom: 32 }}>
          <div className="card-flat" style={{ padding: 24 }}>
            <MessageCircle size={24} color="#1D4ED8" style={{ marginBottom: 12 }} />
            <h3 style={{ fontSize: '1.05rem', marginBottom: 6 }}>WhatsApp CS</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 10 }}>
              Respon cepat untuk kendala pesanan &amp; komplain.
            </p>
            <strong style={{ color: 'var(--navy-900)' }}>+62 812-3456-7890</strong>
          </div>

          <div className="card-flat" style={{ padding: 24 }}>
            <Mail size={24} color="#1D4ED8" style={{ marginBottom: 12 }} />
            <h3 style={{ fontSize: '1.05rem', marginBottom: 6 }}>Email Dukungan</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 10 }}>
              Untuk pertanyaan umum &amp; kerja sama.
            </p>
            <strong style={{ color: 'var(--navy-900)' }}>support@Robuxin.id</strong>
          </div>

          <div className="card-flat" style={{ padding: 24 }}>
            <Clock size={24} color="#1D4ED8" style={{ marginBottom: 12 }} />
            <h3 style={{ fontSize: '1.05rem', marginBottom: 6 }}>Jam Operasional</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 10 }}>
              Setiap hari (Senin – Minggu).
            </p>
            <strong style={{ color: 'var(--navy-900)' }}>08.00 – 23.00 WIB</strong>
          </div>
        </div>

        <div className="card" style={{ padding: 32 }}>
          <h2 style={{ fontSize: '1.2rem', marginBottom: 16 }}>Kirim Pesan Cepat</h2>
          {sent ? (
            <div
              style={{
                padding: 20,
                borderRadius: 'var(--radius-md)',
                background: 'var(--success-bg)',
                color: 'var(--success-text)',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
              }}
            >
              <CheckCircle2 size={20} />
              <span>
                Terima kasih, <strong>{form.name}</strong>! Pesan Anda telah kami terima dan akan
                segera dibalas oleh tim CS kami.
              </span>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="grid-2" style={{ gap: 16 }}>
                <div className="form-group">
                  <label className="form-label">Nama Anda</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Contoh: Raka"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Nomor Invoice (Opsional)</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="INV-20261207-001"
                    value={form.invoice}
                    onChange={(e) => setForm({ ...form, invoice: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Pesan / Kendala</label>
                <textarea
                  rows={4}
                  className="form-textarea"
                  placeholder="Tuliskan pertanyaan atau kendala Anda di sini..."
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary">
                <Send size={16} /> Kirim Pesan
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
