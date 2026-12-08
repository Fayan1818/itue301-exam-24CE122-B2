import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  CalendarCheck,
  CalendarPlus,
  CheckCircle2,
  Clock,
  IndianRupee,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { fetchDoctors, fetchMyAppointments } from '../services/api';
import StatCard from '../components/StatCard';
import AppointmentCard from '../components/AppointmentCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

export default function PatientDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadDashboard() {
      setLoading(true);
      setError('');
      try {
        const [appts, docs] = await Promise.all([
          fetchMyAppointments(),
          fetchDoctors(),
        ]);
        if (active) {
          setAppointments(appts);
          setDoctors(docs);
        }
      } catch (err) {
        if (err.status === 401) {
          logout();
          navigate('/');
          return;
        }
        if (active) setError(err.message || 'Unable to load dashboard data.');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadDashboard();
    return () => {
      active = false;
    };
  }, [logout, navigate]);

  const totalCount = appointments.length;
  const upcoming = appointments.filter((a) =>
    ['booked', 'checked-in', 'in-consultation'].includes(a.status)
  );
  const completedCount = appointments.filter((a) => a.status === 'completed').length;
  const cancelledCount = appointments.filter((a) => a.status === 'cancelled').length;
  const totalSpent = appointments
    .filter((a) => a.status !== 'cancelled')
    .reduce((sum, a) => sum + (Number(a.fee) || 0), 0);
  const recentHistory = appointments.slice(0, 5);

  return (
    <main className="page-container">
      <div className="page-header">
        <div>
          <div className="page-eyebrow">PATIENT PORTAL</div>
          <h1 className="page-title">
            Welcome back, {user?.name || 'Patient'}
            <span className="auth-title-dot">.</span>
          </h1>
          <p className="page-subtitle">
            Track your upcoming clinic visits and book new appointments.
          </p>
        </div>
        <Link to="/book" className="btn btn-blue">
          <CalendarPlus size={18} />
          Quick Book Appointment
        </Link>
      </div>

      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))' }}>
        <StatCard
          label="Total Appointments"
          value={totalCount}
          icon={CalendarCheck}
          iconBg="var(--pista-soft)"
          iconColor="var(--primary)"
        />
        <StatCard
          label="Upcoming Appointments"
          value={upcoming.length}
          icon={Clock}
          iconBg="rgba(245, 158, 11, 0.14)"
          iconColor="#D97706"
        />
        <StatCard
          label="Completed Visits"
          value={completedCount}
          icon={CheckCircle2}
          iconBg="rgba(22, 163, 74, 0.14)"
          iconColor="#16A34A"
        />
        <StatCard
          label="Cancelled"
          value={cancelledCount}
          icon={XCircle}
          iconBg="rgba(100, 116, 139, 0.14)"
          iconColor="var(--text-secondary)"
        />
        <StatCard
          label="Total Amount Spent"
          value={`₹${totalSpent}`}
          icon={IndianRupee}
          iconBg="var(--pista-soft)"
          iconColor="var(--primary)"
        />
      </div>

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <LoadingSpinner message="Loading your dashboard..." />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <section className="card">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '1rem',
              }}
            >
              <h2 style={{ margin: 0, fontSize: '1.1rem' }}>Upcoming Appointments</h2>
              <Link
                to="/my-appointments"
                style={{ color: 'var(--primary)', fontSize: '0.88rem', fontWeight: 600 }}
              >
                View all
              </Link>
            </div>

            {upcoming.length === 0 ? (
              <EmptyState
                title="No appointments yet. Book your first appointment."
                description="Schedule your next in-person or video consultation."
                action={
                  <Link to="/book" className="btn btn-claude btn-sm">
                    Book Now
                  </Link>
                }
              />
            ) : (
              <div className="appt-grid">
                {upcoming.slice(0, 2).map((appt) => (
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
                  />
                ))}
              </div>
            )}
          </section>

          <section className="card">
            <h2 style={{ margin: '0 0 1rem', fontSize: '1.1rem' }}>
              Recent Appointment History
            </h2>
            {recentHistory.length === 0 ? (
              <EmptyState
                title="No appointments yet. Book your first appointment."
                description="Your completed, upcoming, and cancelled appointments will appear here."
              />
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Appointment No</th>
                      <th>Doctor</th>
                      <th>Slot</th>
                      <th>Type</th>
                      <th>Fee</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentHistory.map((item) => (
                      <tr key={item._id}>
                        <td style={{ fontFamily: 'monospace' }}>{item.appointmentNo}</td>
                        <td>{item.doctorId?.name || 'Doctor'}</td>
                        <td>{item.timeSlot}</td>
                        <td style={{ textTransform: 'capitalize' }}>{item.visitType}</td>
                        <td>₹{item.fee}</td>
                        <td style={{ textTransform: 'capitalize' }}>{item.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="card">
            <h2 style={{ margin: '0 0 1rem', fontSize: '1.1rem' }}>
              Available Clinic Doctors
            </h2>
            <div className="doctor-grid" style={{ marginBottom: 0 }}>
              {doctors.map((doc) => (
                <div key={doc._id} className="doctor-card" style={{ cursor: 'default' }}>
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
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
