import { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { Gem, Menu, X, Search, User } from 'lucide-react';
import './Layout.css';

export default function Navbar() {
  const [open, setOpen] = useState(false);

  const navItems = [
    { to: '/', label: 'Beranda' },
    { to: '/track', label: 'Lacak Pesanan' },
    { to: '/guide', label: 'Panduan Order' },
    { to: '/faq', label: 'FAQ' },
    { to: '/contact', label: 'Bantuan' },
  ];

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand-logo">
          <span className="brand-icon">
            <Gem size={20} />
          </span>
          <span>Robuxin</span>
        </Link>

        <nav className="nav-links" aria-label="Navigasi utama">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="nav-actions">
          <Link to="/track" className="btn btn-outline btn-sm">
            <Search size={15} />
            Cek Invoice
          </Link>
          <Link to="/account" className="btn btn-secondary btn-sm">
            <User size={15} />
            Akun Saya
          </Link>
        </div>

        <button
          className="mobile-menu-btn"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {open && (
        <div className="mobile-drawer">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setOpen(false)}
            >
              {item.label}
            </NavLink>
          ))}
          <Link to="/account" className="btn btn-secondary btn-sm" onClick={() => setOpen(false)}>
            <User size={15} />
            Akun Saya
          </Link>
        </div>
      )}
    </header>
  );
}
