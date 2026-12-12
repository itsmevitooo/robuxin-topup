import { useEffect, useState } from 'react';
import { NavLink, Link, Outlet, Navigate, useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import bootstrapCssUrl from 'bootstrap/dist/css/bootstrap.min.css?url';
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Settings,
  ArrowLeft,
  Gem,
  ShieldCheck,
  LogOut,
  MessageSquare,
  RefreshCw,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function AdminLayout() {
  const { adminUser, logoutAdmin, syncAllData } = useStore();
  const navigate = useNavigate();
  const [paymentToast, setPaymentToast] = useState(null);

  useEffect(() => {
    const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:4000';
    const socket = io(apiBase, { autoConnect: true, reconnectionAttempts: 2 });
    socket.on('orders:payment_confirmed', (payload) => {
      setPaymentToast(payload);
    });
    return () => socket.disconnect();
  }, []);

  useEffect(() => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = bootstrapCssUrl;
    link.setAttribute('data-admin-bootstrap', 'true');
    document.head.appendChild(link);

    return () => {
      link.remove();
    };
  }, []);

  if (!adminUser) {
    return <Navigate to="/admin/login" replace />;
  }

  const handleLogout = () => {
    logoutAdmin();
    navigate('/admin/login', { replace: true });
  };

  const navItems = [
    { to: '/admin', label: 'Dashboard Ringkasan', icon: LayoutDashboard, end: true },
    { to: '/admin/orders', label: 'Manajemen Pesanan', icon: ShoppingBag },
    { to: '/admin/packages', label: 'Paket, Harga & Stok', icon: Package },
    { to: '/admin/reviews', label: 'Manajemen Review', icon: MessageSquare },
    { to: '/admin/settings', label: 'Pengaturan & Keamanan', icon: Settings },
  ];

  return (
    <div className="d-flex min-vh-100 bg-light">
      {/* Sidebar */}
      <aside
        className="d-flex flex-column flex-shrink-0 p-3 text-white"
        style={{
          width: 260,
          background: 'linear-gradient(180deg, #0F294A 0%, #163A66 100%)',
        }}
      >
        <div className="d-flex align-items-center gap-2 mb-4 px-2 pt-1">
          <div
            className="d-flex align-items-center justify-content-center rounded-3 bg-primary text-white"
            style={{ width: 38, height: 38 }}
          >
            <Gem size={20} />
          </div>
          <div>
            <div className="fw-bold fs-5 lh-1">Robuxin</div>
            <small className="text-info opacity-75">Admin Panel</small>
          </div>
        </div>

        <ul className="nav nav-pills flex-column mb-auto gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <li className="nav-item" key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `nav-link d-flex align-items-center gap-2 px-3 py-2 rounded-3 ${
                      isActive ? 'active bg-primary text-white fw-semibold' : 'text-white-50'
                    }`
                  }
                >
                  <Icon size={18} />
                  <span>{item.label}</span>
                </NavLink>
              </li>
            );
          })}
        </ul>

        <hr className="border-secondary opacity-25" />

        <div className="px-2">
          <div className="d-flex align-items-center gap-2 text-white-50 small mb-2">
            <ShieldCheck size={16} className="text-info" />
            <span>
              {adminUser.name} ({adminUser.role})
            </span>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="btn btn-danger btn-sm w-100 d-flex align-items-center justify-content-center gap-2 mb-2"
          >
            <LogOut size={15} /> Logout
          </button>
          <Link to="/" className="btn btn-outline-light btn-sm w-100 d-flex align-items-center justify-content-center gap-2">
            <ArrowLeft size={15} /> Ke Halaman Pembeli
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-grow-1 d-flex flex-column">
        <header className="bg-white border-bottom px-4 py-3 d-flex justify-content-between align-items-center">
          <div>
            <h5 className="mb-0 fw-bold text-dark">Panel Administrasi Robuxin</h5>
            <small className="text-muted">Kelola transaksi, paket Robux, stok, dan keamanan sistem</small>
          </div>
          <div className="d-flex align-items-center gap-2">
            <button
              type="button"
              onClick={syncAllData}
              className="btn btn-outline-primary btn-sm d-flex align-items-center gap-1"
            >
              <RefreshCw size={14} /> Sinkronkan Data
            </button>
            <span className="badge bg-primary-subtle text-primary px-3 py-2 rounded-pill">
              Sistem Online
            </span>
          </div>
        </header>

        <main className="p-4 flex-grow-1">
          {paymentToast && (
            <div className="alert alert-info alert-dismissible fade show shadow-sm mb-3" role="alert">
              <strong>Konfirmasi Pembayaran Baru!</strong> {paymentToast.message}
              <button
                type="button"
                className="btn-close"
                onClick={() => setPaymentToast(null)}
                aria-label="Close"
              />
            </div>
          )}
          <Outlet />
        </main>
      </div>
    </div>
  );
}
