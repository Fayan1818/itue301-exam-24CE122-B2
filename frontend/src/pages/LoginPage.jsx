import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  CalendarCheck,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  Stethoscope,
  User,
  Video,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { loginUser, registerPatient } from '../services/api';

export default function LoginPage({ initialMode = 'login' }) {
  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleModeSwitch = (nextMode) => {
    setMode(nextMode);
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (mode === 'register') {
      if (!/^\d{10}$/.test(phone.trim())) {
        setError('Phone number must be exactly 10 digits.');
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    }

    setSubmitting(true);
    try {
      if (mode === 'login') {
        const res = await loginUser({ email, password });
        login(res.user, res.token);
        navigate(res.user.role === 'doctor' ? '/doctor' : '/dashboard');
      } else {
        await registerPatient({ name, email, phone, password });
        setSuccess('Account created! Please sign in with your email and password.');
        setMode('login');
        setPassword('');
        setConfirmPassword('');
      }
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <section className="auth-left">
        <div className="auth-eyebrow">
          {mode === 'login' ? 'CLINIC ACCESS' : 'PATIENT REGISTRATION'}
        </div>

        <h1 className="auth-title">
          {mode === 'login' ? 'Sign in to MediSlot' : 'Create new account'}
          <span className="auth-title-dot">.</span>
        </h1>

        <p className="auth-subline">
          {mode === 'login' ? (
            <>
              New patient?
              <button type="button" onClick={() => handleModeSwitch('register')}>
                Create account
              </button>
            </>
          ) : (
            <>
              Already a member?
              <button type="button" onClick={() => handleModeSwitch('login')}>
                Log In
              </button>
            </>
          )}
        </p>

        <form onSubmit={handleSubmit} className="auth-form-stack">
          {error && (
            <div className="alert alert-error" style={{ marginBottom: 0 }}>
              <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="alert alert-success" style={{ marginBottom: 0 }}>
              <CheckCircle2 size={17} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{success}</span>
            </div>
          )}

          {mode === 'register' && (
            <div className="auth-row-2">
              <label className="sleek-field">
                <div className="sleek-field-inner">
                  <span className="sleek-field-label">Full name</span>
                  <input
                    className="sleek-field-input"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Fayan Suthar"
                    required
                  />
                </div>
                <span className="sleek-field-icon">
                  <User size={16} />
                </span>
              </label>

              <label className="sleek-field">
                <div className="sleek-field-inner">
                  <span className="sleek-field-label">Phone (10 digits)</span>
                  <input
                    className="sleek-field-input"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="9876543210"
                    required
                  />
                </div>
                <span className="sleek-field-icon">
                  <Phone size={16} />
                </span>
              </label>
            </div>
          )}

          <label className="sleek-field">
            <div className="sleek-field-inner">
              <span className="sleek-field-label">Email</span>
              <input
                className="sleek-field-input"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@medislot.com"
                required
              />
            </div>
            <span className="sleek-field-icon">
              <Mail size={16} />
            </span>
          </label>

          <div className="sleek-field">
            <div className="sleek-field-inner">
              <span className="sleek-field-label">Password</span>
              <input
                className="sleek-field-input"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>
            <button
              type="button"
              className="sleek-field-icon"
              style={{ cursor: 'pointer' }}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              onClick={() => setShowPassword((prev) => !prev)}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>

          {mode === 'register' && (
            <label className="sleek-field">
              <div className="sleek-field-inner">
                <span className="sleek-field-label">Confirm password</span>
                <input
                  className="sleek-field-input"
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                />
              </div>
              <span className="sleek-field-icon">
                <Lock size={16} />
              </span>
            </label>
          )}

          {mode === 'login' && (
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontSize: '0.84rem',
                color: 'var(--text-secondary)',
                padding: '0 0.15rem',
              }}
            >
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                Remember me
              </label>
              <button
                type="button"
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--primary)',
                  cursor: 'pointer',
                  padding: 0,
                  fontWeight: 600,
                }}
                onClick={() =>
                  setSuccess('Please contact clinic administration to reset your password.')
                }
              >
                Forgot password?
              </button>
            </div>
          )}

          <div className="auth-btn-row">
            <button
              type="button"
              className="btn btn-claude btn-pill"
              onClick={() => handleModeSwitch(mode === 'login' ? 'register' : 'login')}
            >
              {mode === 'login' ? 'Register instead' : 'Back to login'}
            </button>

            <button
              type="submit"
              className="btn btn-blue btn-pill"
              style={{ flex: 1 }}
              disabled={submitting}
            >
              {submitting
                ? 'Please wait...'
                : mode === 'login'
                ? 'Sign in'
                : 'Create account'}
            </button>
          </div>
        </form>
      </section>

      <aside className="auth-right" aria-hidden="true">
        <div />

        <div className="auth-visual-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1rem' }}>
            <span className="brand-icon" style={{ width: 32, height: 32 }}>
              <Stethoscope size={16} />
            </span>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-primary)' }}>
                MediSlot Clinic Care
              </div>
              <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                Zero double-booked appointments
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem', fontSize: '0.86rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', color: 'var(--text-primary)' }}>
              <CalendarCheck size={16} color="var(--primary)" />
              Instant slot booking (09:00 – 12:30)
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', color: 'var(--text-primary)' }}>
              <Video size={16} color="var(--primary)" />
              20% discount on video consultations
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', color: 'var(--text-primary)' }}>
              <ShieldCheck size={16} color="var(--primary)" />
              Live visit tracking &amp; doctor availability
            </div>
          </div>
        </div>

        <div className="auth-monogram">MS.</div>
      </aside>
    </div>
  );
}
