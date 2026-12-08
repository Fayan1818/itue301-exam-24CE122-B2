import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  Activity,
  AlertCircle,
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  Clock,
  LayoutDashboard,
  ToggleLeft,
  ToggleRight,
  UserCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  fetchDoctorAppointments,
  toggleDoctorAvailability,
  updateAppointmentStatus,
} from '../services/api';
import Sidebar from '../components/Sidebar';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

const NEXT_STATUS = {
  booked: 'checked-in',
  'checked-in': 'in-consultation',
  'in-consultation': 'completed',
};

function formatDateDDMMYYYY(dateValue) {
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return String(dateValue);
  const day = String(d.getUTCDate()).padStart(2, '0');
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  const year = d.getUTCFullYear();
  return `${day}/${month}/${year}`;
}

export default function DoctorPanel() {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('dashboard');
  const [doctorProfile, setDoctorProfile] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (role !== 'doctor') return;
    let active = true;
    async function loadData() {
      setLoading(true);
      setError('');
      try {
        const data = await fetchDoctorAppointments();
        if (active) {
          setDoctorProfile(data.doctor || null);
          setAppointments(data.appointments || []);
        }
      } catch (err) {
        if (err.status === 401) {
          logout();
          navigate('/');
          return;
        }
        if (active) setError(err.message || 'Failed to load doctor data');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadData();
    return () => {
      active = false;
    };
  }, [role, logout, navigate]);

  if (role !== 'doctor') {
    return <Navigate to="/my-appointments" replace />;
  }

  const handleAdvanceStatus = async (apptId, nextStatus) => {
    setError('');
    try {
      const updated = await updateAppointmentStatus(apptId, nextStatus);
      setAppointments((prev) =>
        prev.map((item) => (item._id === apptId ? updated : item))
      );
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setError(err.message);
    }
  };

  const handleToggleAvailability = async () => {
    if (!doctorProfile) return;
    setError('');
    try {
      const updated = await toggleDoctorAvailability(doctorProfile._id);
      setDoctorProfile(updated);
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setError(err.message);
    }
  };

  const todayIso = new Date().toISOString().split('T')[0];
  const todayCount = appointments.filter((a) => a.date?.startsWith(todayIso)).length;
  const pendingCount = appointments.filter((a) =>
    ['booked', 'checked-in', 'in-consultation'].includes(a.status)
  ).length;
  const completedCount = appointments.filter((a) => a.status === 'completed').length;

  const sidebarItems = [
    { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { key: 'appointments', label: 'Appointments', icon: ClipboardList },
    { key: 'availability', label: 'Availability', icon: Activity },
    { key: 'profile', label: 'Profile', icon: UserCircle },
  ];

  return (
    <div className="app-shell">
      <Sidebar
        title="Doctor Panel"
        items={sidebarItems}
        activeKey={activeTab}
        onSelect={setActiveTab}
      />

      <main className="main-content">
        <div className="page-header">
          <div>
            <div className="page-eyebrow">DOCTOR WORKSPACE</div>
            <h1 className="page-title">
              Welcome, {doctorProfile?.name || user?.name || 'Doctor'}
              <span className="auth-title-dot">.</span>
            </h1>
            <p className="page-subtitle">
              {doctorProfile?.specialization
                ? `${doctorProfile.specialization} · Manage your assigned appointments and availability.`
                : 'Manage your assigned appointments and availability.'}
            </p>
          </div>
        </div>

        {error && (
          <div className="alert alert-error">
            <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <LoadingSpinner message="Loading doctor tools..." />
        ) : (
          <>
            {(activeTab === 'dashboard' || activeTab === 'appointments') && (
              <>
                {activeTab === 'dashboard' && (
                  <div className="stats-grid">
                    <StatCard
                      label="Total Appointments"
                      value={appointments.length}
                      icon={CalendarCheck}
                      iconBg="#E6F4EA"
                      iconColor="#059669"
                    />
                    <StatCard
                      label="Today's Appointments"
                      value={todayCount}
                      icon={Clock}
                      iconBg="#FEF3C7"
                      iconColor="#D97706"
                    />
                    <StatCard
                      label="Pending Visits"
                      value={pendingCount}
                      icon={ClipboardList}
                      iconBg="#F3E8FF"
                      iconColor="#7E22CE"
                    />
                    <StatCard
                      label="Completed Visits"
                      value={completedCount}
                      icon={CheckCircle2}
                      iconBg="#DCFCE7"
                      iconColor="#16A34A"
                    />
                  </div>
                )}

                <section className="card">
                  <h2 style={{ margin: '0 0 1rem', fontSize: '1.1rem' }}>
                    Assigned Appointments (Forward-Only Progression)
                  </h2>
                  {appointments.length === 0 ? (
                    <EmptyState
                      title="No appointments assigned yet"
                      description="Appointments booked with you will appear here."
                    />
                  ) : (
                    <div className="table-wrap">
                      <table className="data-table">
                        <thead>
                          <tr>
                            <th>Patient</th>
                            <th>Appointment No</th>
                            <th>Date</th>
                            <th>Time</th>
                            <th>Visit Type</th>
                            <th>Status</th>
                            <th>Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {appointments.map((appt) => {
                            const next = NEXT_STATUS[appt.status];
                            return (
                              <tr key={appt._id}>
                                <td style={{ fontWeight: 600 }}>
                                  {appt.patientId?.name || 'Patient'}
                                </td>
                                <td style={{ fontFamily: 'monospace' }}>{appt.appointmentNo}</td>
                                <td>{formatDateDDMMYYYY(appt.date)}</td>
                                <td>{appt.timeSlot}</td>
                                <td style={{ textTransform: 'capitalize' }}>{appt.visitType}</td>
                                <td>
                                  <StatusBadge status={appt.status} />
                                </td>
                                <td>
                                  {next ? (
                                    <button
                                      type="button"
                                      className="btn btn-blue btn-sm"
                                      onClick={() => handleAdvanceStatus(appt._id, next)}
                                    >
                                      Move to {next}
                                    </button>
                                  ) : (
                                    <span style={{ fontSize: '0.8rem', color: '#64748B' }}>
                                      No further actions
                                    </span>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              </>
            )}

            {activeTab === 'availability' && (
              <section className="card">
                <h2 style={{ margin: '0 0 1rem', fontSize: '1.1rem' }}>
                  My Clinic Availability
                </h2>
                {doctorProfile ? (
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '0.95rem 1rem',
                      border: '1px solid var(--border)',
                      borderRadius: '10px',
                      gap: '1rem',
                      flexWrap: 'wrap',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700 }}>{doctorProfile.name}</div>
                      <div style={{ fontSize: '0.85rem', color: '#64748B' }}>
                        {doctorProfile.specialization} · ₹{doctorProfile.consultationFee}
                      </div>
                    </div>
                    <button
                      type="button"
                      className={`btn btn-sm ${
                        doctorProfile.isAvailable ? 'btn-primary' : 'btn-secondary'
                      }`}
                      onClick={handleToggleAvailability}
                    >
                      {doctorProfile.isAvailable ? (
                        <>
                          <ToggleRight size={17} />
                          Available
                        </>
                      ) : (
                        <>
                          <ToggleLeft size={17} />
                          Unavailable
                        </>
                      )}
                    </button>
                  </div>
                ) : (
                  <EmptyState
                    title="Doctor profile not linked"
                    description="No doctor profile matched this account."
                  />
                )}
              </section>
            )}

            {activeTab === 'profile' && (
              <section className="card">
                <h2 style={{ margin: '0 0 0.75rem', fontSize: '1.1rem' }}>Doctor Profile</h2>
                <div className="summary-row">
                  <span style={{ color: '#64748B' }}>Name</span>
                  <strong>{doctorProfile?.name || user?.name}</strong>
                </div>
                <div className="summary-row">
                  <span style={{ color: '#64748B' }}>Specialization</span>
                  <strong>{doctorProfile?.specialization || '-'}</strong>
                </div>
                <div className="summary-row">
                  <span style={{ color: '#64748B' }}>Consultation Fee</span>
                  <strong>
                    {doctorProfile ? `₹${doctorProfile.consultationFee}` : '-'}
                  </strong>
                </div>
                <div className="summary-row">
                  <span style={{ color: '#64748B' }}>Email</span>
                  <strong>{user?.email}</strong>
                </div>
                <div className="summary-row">
                  <span style={{ color: '#64748B' }}>Role</span>
                  <strong style={{ textTransform: 'capitalize' }}>{role}</strong>
                </div>
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
}
