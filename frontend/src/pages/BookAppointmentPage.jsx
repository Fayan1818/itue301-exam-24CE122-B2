import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, UserCheck, Video } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { bookAppointment, fetchDoctors } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

const ALLOWED_TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

export default function BookAppointmentPage() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);

  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [timeSlot, setTimeSlot] = useState('09:00');
  const [visitType, setVisitType] = useState('in-person');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedAppointment, setBookedAppointment] = useState(null);

  useEffect(() => {
    let active = true;
    async function loadDoctors() {
      try {
        const list = await fetchDoctors();
        if (active) {
          setDoctors(list);
          const firstAvailable = list.find((d) => d.isAvailable);
          if (firstAvailable) {
            setDoctorId(firstAvailable._id);
          }
        }
      } catch (err) {
        if (active) setError(err.message || 'Failed to load doctors');
      } finally {
        if (active) setLoadingDoctors(false);
      }
    }
    loadDoctors();
    return () => {
      active = false;
    };
  }, []);

  // Derive payable fee during render — never stored in separate state
  const selectedDoctor = doctors.find((d) => d._id === doctorId);
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookedAppointment(null);

    if (!selectedDoctor || !selectedDoctor.isAvailable) {
      setError('Please select an available doctor.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await bookAppointment({
        doctorId,
        date,
        timeSlot,
        visitType,
      });
      setBookedAppointment(created);
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setError(err.message || 'Could not complete booking');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <div className="page-eyebrow">SCHEDULE VISIT</div>
          <h1 className="page-title">
            Book Appointment<span className="auth-title-dot">.</span>
          </h1>
          <p className="page-subtitle">
            Choose your specialist, date, time slot, and consultation mode.
          </p>
        </div>
      </div>

      {loadingDoctors ? (
        <LoadingSpinner message="Loading available doctors..." />
      ) : (
        <form onSubmit={handleSubmit} className="book-layout">
          <div className="card">
            <h2 style={{ marginTop: 0, fontSize: '1.1rem' }}>1. Select Doctor</h2>
            <div className="doctor-grid">
              {doctors.map((doc) => {
                const isSelected = doc._id === doctorId;
                return (
                  <button
                    key={doc._id}
                    type="button"
                    disabled={!doc.isAvailable}
                    className={`doctor-card ${isSelected ? 'selected' : ''}`}
                    onClick={() => setDoctorId(doc._id)}
                  >
                    <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{doc.name}</div>
                    <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                      {doc.specialization}
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        fontSize: '0.84rem',
                      }}
                    >
                      <strong>₹{doc.consultationFee}</strong>
                      <span
                        style={{
                          color: doc.isAvailable ? '#16A34A' : '#DC2626',
                          fontWeight: 600,
                        }}
                      >
                        {doc.isAvailable ? 'Available' : 'Unavailable'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="appt-date">
                2. Select Appointment Date
              </label>
              <input
                id="appt-date"
                className="form-input"
                type="date"
                value={date}
                min={new Date().toISOString().split('T')[0]}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">3. Select Time Slot</label>
              <div className="slot-grid">
                {ALLOWED_TIME_SLOTS.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    className={`slot-btn ${timeSlot === slot ? 'selected' : ''}`}
                    onClick={() => setTimeSlot(slot)}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">4. Select Visit Type</label>
              <div className="visit-toggle">
                <button
                  type="button"
                  className={`visit-option ${visitType === 'in-person' ? 'selected' : ''}`}
                  onClick={() => setVisitType('in-person')}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 700 }}>
                    <UserCheck size={16} color="#059669" />
                    In-person
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#64748B', marginTop: '0.2rem' }}>
                    100% of consultation fee
                  </div>
                </button>

                <button
                  type="button"
                  className={`visit-option ${visitType === 'video' ? 'selected' : ''}`}
                  onClick={() => setVisitType('video')}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 700 }}>
                    <Video size={16} color="#7E22CE" />
                    Video
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#64748B', marginTop: '0.2rem' }}>
                    80% of fee (20% discount)
                  </div>
                </button>
              </div>
            </div>
          </div>

          <aside className="card">
            <h2 style={{ marginTop: 0, fontSize: '1.1rem' }}>Booking Summary</h2>

            {error && (
              <div className="alert alert-error">
                <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 2 }} />
                <span>{error}</span>
              </div>
            )}

            {bookedAppointment && (
              <div className="alert alert-success">
                <CheckCircle2 size={17} style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  Booked! Appointment No:{' '}
                  <strong>{bookedAppointment.appointmentNo}</strong>.{' '}
                  <Link to="/my-appointments" style={{ textDecoration: 'underline', fontWeight: 600 }}>
                    View in My Appointments
                  </Link>
                </div>
              </div>
            )}

            <div className="summary-row">
              <span style={{ color: '#64748B' }}>Doctor</span>
              <strong>{selectedDoctor ? selectedDoctor.name : 'None selected'}</strong>
            </div>
            <div className="summary-row">
              <span style={{ color: '#64748B' }}>Specialization</span>
              <span>{selectedDoctor ? selectedDoctor.specialization : '-'}</span>
            </div>
            <div className="summary-row">
              <span style={{ color: '#64748B' }}>Date</span>
              <strong>{date}</strong>
            </div>
            <div className="summary-row">
              <span style={{ color: '#64748B' }}>Time Slot</span>
              <strong>{timeSlot}</strong>
            </div>
            <div className="summary-row">
              <span style={{ color: '#64748B' }}>Visit Type</span>
              <strong style={{ textTransform: 'capitalize' }}>{visitType}</strong>
            </div>

            <div className="fee-total">
              <span>Payable fee:</span>
              <span>₹{payableFee}</span>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%' }}
              disabled={submitting || !selectedDoctor || !selectedDoctor.isAvailable}
            >
              {submitting ? 'Confirming...' : 'Confirm Appointment'}
            </button>
          </aside>
        </form>
      )}
    </div>
  );
}
