import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, CalendarPlus, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { cancelAppointment, fetchMyAppointments } from '../services/api';
import AppointmentCard from '../components/AppointmentCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

export default function MyAppointmentsPage() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    let active = true;
    async function loadAppointments() {
      setLoading(true);
      setError('');
      try {
        const list = await fetchMyAppointments();
        if (active) setAppointments(list);
      } catch (err) {
        if (err.status === 401) {
          logout();
          navigate('/');
          return;
        }
        if (active) setError('Unable to load your appointments. Please try again.');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadAppointments();
    return () => {
      active = false;
    };
  }, [logout, navigate]);

  const handleCancel = async (appointmentNo) => {
    const target = appointments.find((a) => a.appointmentNo === appointmentNo);
    if (!target) return;

    try {
      const updated = await cancelAppointment(target._id);
      setAppointments((prev) =>
        prev.map((item) => (item._id === target._id ? updated : item))
      );
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setError(err.message || 'Could not cancel appointment');
    }
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredAppointments = appointments.filter(
    (a) =>
      (statusFilter === 'All' || a.status === statusFilter) &&
      (typeFilter === 'All' || a.visitType === typeFilter) &&
      (!normalizedQuery ||
        a.appointmentNo.toLowerCase().includes(normalizedQuery))
  );

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <div className="page-eyebrow">APPOINTMENT HISTORY</div>
          <h1 className="page-title">
            My Appointments<span className="auth-title-dot">.</span>
          </h1>
          <p className="page-subtitle">
            Filter by status or visit type, search by appointment number, or cancel upcoming visits.
          </p>
        </div>
        <Link to="/book" className="btn btn-blue">
          <CalendarPlus size={18} />
          New Appointment
        </Link>
      </div>

      <div className="card" style={{ marginBottom: '1.25rem', padding: '1rem 1.25rem' }}>
        <div className="filters-bar" style={{ marginBottom: 0 }}>
          <label className="sleek-field">
            <div className="sleek-field-inner">
              <span className="sleek-field-label">Search Appointment No</span>
              <input
                id="search-appt"
                className="sleek-field-input"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="e.g. MS1796717..."
              />
            </div>
            <span className="sleek-field-icon">
              <Search size={16} />
            </span>
          </label>

          <label className="sleek-field">
            <div className="sleek-field-inner">
              <span className="sleek-field-label">Status</span>
              <select
                id="status-filter"
                className="sleek-field-input"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="All">All</option>
                <option value="booked">booked</option>
                <option value="checked-in">checked-in</option>
                <option value="in-consultation">in-consultation</option>
                <option value="completed">completed</option>
                <option value="cancelled">cancelled</option>
              </select>
            </div>
          </label>

          <label className="sleek-field">
            <div className="sleek-field-inner">
              <span className="sleek-field-label">Visit Type</span>
              <select
                id="type-filter"
                className="sleek-field-input"
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
              >
                <option value="All">All</option>
                <option value="in-person">in-person</option>
                <option value="video">video</option>
              </select>
            </div>
          </label>
        </div>
      </div>

      {loading && <LoadingSpinner message="Loading your appointments..." />}

      {!loading && error && (
        <div className="alert alert-error">
          <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{error}</span>
        </div>
      )}

      {!loading && !error && appointments.length === 0 && (
        <EmptyState
          title="No appointments yet. Book your first appointment."
          description="Once you book an appointment, it will appear here."
          action={
            <Link to="/book" className="btn btn-primary btn-sm">
              Book Appointment
            </Link>
          }
        />
      )}

      {!loading && !error && appointments.length > 0 && filteredAppointments.length === 0 && (
        <EmptyState
          title="No appointments match your filters"
          description="Try clearing your search or filter selections."
          action={
            <button
              type="button"
              className="btn btn-claude btn-sm"
              onClick={() => {
                setStatusFilter('All');
                setTypeFilter('All');
                setSearchQuery('');
              }}
            >
              Reset Filters
            </button>
          }
        />
      )}

      {!loading && !error && filteredAppointments.length > 0 && (
        <div className="appt-grid">
          {filteredAppointments.map((appt) => (
            <AppointmentCard
              key={appt._id}
              appointmentNo={appt.appointmentNo}
              doctorName={appt.doctorId?.name || 'Doctor'}
              specialization={appt.doctorId?.specialization}
              date={appt.date}
              timeSlot={appt.timeSlot}
              visitType={appt.visitType}
              status={appt.status}
              fee={appt.fee}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </div>
  );
}
