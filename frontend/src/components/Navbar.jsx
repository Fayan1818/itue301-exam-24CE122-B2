import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  CalendarPlus,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Menu,
  Stethoscope,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

function MediSlotLogo() {
  return (
    <>
      <span className="brand-icon" aria-hidden="true">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
          <rect
            x="9.5"
            y="3"
            width="5"
            height="18"
            rx="1.5"
            fill="currentColor"
            opacity="0.95"
          />
          <rect
            x="3"
            y="9.5"
            width="18"
            height="5"
            rx="1.5"
            fill="currentColor"
            opacity="0.95"
          />
          <circle cx="19" cy="5" r="2.2" fill="#D1FAE5" />
        </svg>
      </span>
      <span className="brand-text">
        <span className="brand-name">MediSlot</span>
        <span className="brand-tag">Clinic Care</span>
      </span>
    </>
  );
}

export default function Navbar() {
  const { user, token, role, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  const isActive = (path) => (location.pathname === path ? 'nav-link active' : 'nav-link');

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link
          to={token ? (role === 'doctor' ? '/doctor' : '/dashboard') : '/'}
          className="brand"
          onClick={() => setMobileOpen(false)}
        >
          <MediSlotLogo />
        </Link>

        <nav className="nav-links" aria-label="Primary navigation">
          {!token && (
            <Link to="/" className={isActive('/')}>
              Login
            </Link>
          )}
          {token && role === 'patient' && (
            <>
              <Link to="/dashboard" className={isActive('/dashboard')}>
                <LayoutDashboard size={16} />
                Dashboard
              </Link>
              <Link to="/book" className={isActive('/book')}>
                <CalendarPlus size={16} />
                Book Appointment
              </Link>
              <Link to="/my-appointments" className={isActive('/my-appointments')}>
                <ClipboardList size={16} />
                My Appointments
              </Link>
            </>
          )}
          {token && role === 'doctor' && (
            <Link to="/doctor" className={isActive('/doctor')}>
              <Stethoscope size={16} />
              Doctor Panel
            </Link>
          )}
        </nav>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <div className="nav-actions">
            {token && (
              <>
                <span className="user-chip">
                  <User size={14} />
                  {user?.name || 'User'} · {role}
                </span>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={handleLogout}
                >
                  <LogOut size={15} />
                  Logout
                </button>
              </>
            )}
          </div>

          <button
            type="button"
            className="mobile-menu-btn"
            aria-label="Toggle navigation menu"
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      <div className={`mobile-drawer ${mobileOpen ? 'open' : ''}`}>
        {!token && (
          <Link to="/" className={isActive('/')} onClick={() => setMobileOpen(false)}>
            Login
          </Link>
        )}
        {token && role === 'patient' && (
          <>
            <Link
              to="/dashboard"
              className={isActive('/dashboard')}
              onClick={() => setMobileOpen(false)}
            >
              <LayoutDashboard size={16} />
              Dashboard
            </Link>
            <Link
              to="/book"
              className={isActive('/book')}
              onClick={() => setMobileOpen(false)}
            >
              <CalendarPlus size={16} />
              Book Appointment
            </Link>
            <Link
              to="/my-appointments"
              className={isActive('/my-appointments')}
              onClick={() => setMobileOpen(false)}
            >
              <ClipboardList size={16} />
              My Appointments
            </Link>
          </>
        )}
        {token && role === 'doctor' && (
          <Link
            to="/doctor"
            className={isActive('/doctor')}
            onClick={() => setMobileOpen(false)}
          >
            <Stethoscope size={16} />
            Doctor Panel
          </Link>
        )}

        {token && (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ marginTop: '0.35rem', alignSelf: 'flex-start' }}
            onClick={handleLogout}
          >
            <LogOut size={15} />
            Logout ({user?.name})
          </button>
        )}
      </div>
    </header>
  );
}
