import { Link } from 'react-router-dom';
import { Gem, ShieldCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import './Layout.css';

export default function Footer() {
  const { adminSettings } = useStore();
  const support = adminSettings.supportContact || {
    whatsapp: '+62 812-3456-7890',
    email: 'support@robuxin.id',
    hours: '08.00 – 23.00 WIB',
  };
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
              <span className="brand-icon">
                <Gem size={20} />
              </span>
              <span style={{ fontWeight: 800, fontSize: '1.2rem', color: '#fff' }}>Robuxin</span>
            </div>
            <p style={{ fontSize: '0.9rem', color: '#CBD5E1', lineHeight: 1.7, maxWidth: 300 }}>
              Platform top up Robux terpercaya di Indonesia. Proses cepat, transparan, dan 100% aman
              tanpa perlu password akun Anda.
            </p>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                marginTop: 14,
                fontSize: '0.82rem',
                color: '#93C5FD',
              }}
            >
              <ShieldCheck size={16} />
              <span>Terverifikasi &amp; Aman</span>
            </div>
          </div>

          <div>
            <h4>Layanan</h4>
            <div className="footer-links">
              <Link to="/">Beli Robux</Link>
              <Link to="/checkout">Checkout Cepat</Link>
              <Link to="/track">Lacak Pesanan</Link>
              <Link to="/account">Riwayat Transaksi</Link>
            </div>
          </div>

          <div>
            <h4>Edukasi &amp; Kebijakan</h4>
            <div className="footer-links">
              <Link to="/guide">Panduan Order</Link>
              <Link to="/faq">Pertanyaan Umum (FAQ)</Link>
              <Link to="/terms">Syarat &amp; Ketentuan</Link>
              <Link to="/terms#refund">Kebijakan Refund</Link>
            </div>
          </div>

          <div>
            <h4>Bantuan</h4>
            <div className="footer-links">
              <Link to="/contact">Hubungi CS</Link>
              <span>WhatsApp: {support.whatsapp}</span>
              <span>Email: {support.email}</span>
              <span>Jam Operasional: {support.hours}</span>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>&copy; {new Date().getFullYear()} Robuxin Indonesia. Seluruh hak cipta dilindungi.</span>
          <span>Robuxin tidak berafiliasi langsung dengan Roblox Corporation.</span>
        </div>
      </div>
    </footer>
  );
}
