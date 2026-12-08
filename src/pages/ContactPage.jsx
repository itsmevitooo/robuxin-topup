import { MessageCircle, Mail, Clock } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function ContactPage() {
  const { adminSettings } = useStore();
  const support = adminSettings.supportContact || {
    whatsapp: '+62 812-3456-7890',
    email: 'support@robuxin.id',
    hours: '08.00 – 23.00 WIB',
  };

  return (
    <div className="section">
      <div className="container" style={{ maxWidth: 920 }}>
        <div className="section-header">
          <h1>Bantuan &amp; Layanan Pelanggan</h1>
          <p>Ada pertanyaan atau kendala pesanan? Tim CS kami siap membantu Anda dengan ramah.</p>
        </div>

        <div className="grid-3">
          <div className="card-flat" style={{ padding: 24 }}>
            <MessageCircle size={24} color="#1D4ED8" style={{ marginBottom: 12 }} />
            <h3 style={{ fontSize: '1.05rem', marginBottom: 6 }}>WhatsApp CS</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 10 }}>
              Respon cepat untuk kendala pesanan &amp; komplain.
            </p>
            <strong style={{ color: 'var(--navy-900)' }}>{support.whatsapp}</strong>
          </div>

          <div className="card-flat" style={{ padding: 24 }}>
            <Mail size={24} color="#1D4ED8" style={{ marginBottom: 12 }} />
            <h3 style={{ fontSize: '1.05rem', marginBottom: 6 }}>Email Dukungan</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 10 }}>
              Untuk pertanyaan umum &amp; kerja sama.
            </p>
            <strong style={{ color: 'var(--navy-900)' }}>{support.email}</strong>
          </div>

          <div className="card-flat" style={{ padding: 24 }}>
            <Clock size={24} color="#1D4ED8" style={{ marginBottom: 12 }} />
            <h3 style={{ fontSize: '1.05rem', marginBottom: 6 }}>Jam Operasional</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 10 }}>
              Setiap hari (Senin – Minggu).
            </p>
            <strong style={{ color: 'var(--navy-900)' }}>{support.hours}</strong>
          </div>
        </div>
      </div>
    </div>
  );
}
