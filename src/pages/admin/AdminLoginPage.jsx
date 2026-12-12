import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import bootstrapCssUrl from 'bootstrap/dist/css/bootstrap.min.css?url';
import { Gem, Lock, ArrowLeft } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { ADMIN_ACCOUNTS } from '../../utils/authHelpers';

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const { adminUser, loginAdmin } = useStore();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = bootstrapCssUrl;
    link.setAttribute('data-admin-bootstrap', 'true');
    document.head.appendChild(link);
    return () => link.remove();
  }, []);

  useEffect(() => {
    if (adminUser) {
      navigate('/admin', { replace: true });
    }
  }, [adminUser, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await loginAdmin(username, password);
    if (!res.ok) {
      setError(res.message);
      return;
    }
    navigate('/admin', { replace: true });
  };

  return (
    <div
      className="min-vh-100 d-flex align-items-center justify-content-center p-3"
      style={{ background: 'linear-gradient(135deg, #0F294A 0%, #1D4ED8 100%)' }}
    >
      <div className="card border-0 shadow-lg" style={{ maxWidth: 420, width: '100%' }}>
        <div className="card-body p-4 p-md-5">
          <div className="text-center mb-4">
            <div
              className="d-inline-flex align-items-center justify-content-center rounded-3 bg-primary text-white mb-3"
              style={{ width: 48, height: 48 }}
            >
              <Gem size={24} />
            </div>
            <h4 className="fw-bold mb-1">Login Admin Robuxin</h4>
            <p className="text-muted small mb-0">
              Masuk dengan akun Owner atau Admin untuk mengelola sistem
            </p>
          </div>

          {error && <div className="alert alert-danger py-2 small">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label small fw-semibold">Username</label>
              <input
                type="text"
                className="form-control"
                placeholder="Masukkan username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label small fw-semibold">Password</label>
              <input
                type="password"
                className="form-control"
                placeholder="Masukkan password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary w-100 d-flex align-items-center justify-content-center gap-2 mb-3"
            >
              <Lock size={16} /> Masuk ke Panel Admin
            </button>
          </form>

          <div className="text-center">
            <Link to="/" className="text-decoration-none small text-muted">
              <ArrowLeft size={14} /> Kembali ke Halaman Pembeli
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
