import { Calendar, Clock, IndianRupee, Video } from 'lucide-react';
import StatusBadge from './StatusBadge';

function formatDateDDMMYYYY(dateValue) {
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return String(dateValue);
  const day = String(d.getUTCDate()).padStart(2, '0');
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  const year = d.getUTCFullYear();
  return `${day}/${month}/${year}`;
}

export default function AppointmentCard({
  appointmentNo,
  doctorName,
  specialization,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  return (
    <article className="appt-card">
      <div className="appt-card-top">
        <div>
          <div className="appt-no">{appointmentNo}</div>
          <h3 className="appt-doctor">{doctorName}</h3>
          {specialization && <div className="appt-spec">{specialization}</div>}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
          {visitType === 'video' && (
            <span className="video-tag">
              <Video size={12} />
              VIDEO
            </span>
          )}
          <StatusBadge status={status} />
        </div>
      </div>

      <div className="appt-meta">
        <div>
          <span className="meta-label">
            <Calendar size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
            Date
          </span>
          <span className="meta-value">{formatDateDDMMYYYY(date)}</span>
        </div>
        <div>
          <span className="meta-label">
            <Clock size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
            Time Slot
          </span>
          <span className="meta-value">{timeSlot}</span>
        </div>
        <div>
          <span className="meta-label">Visit Type</span>
          <span className="meta-value" style={{ textTransform: 'capitalize' }}>
            {visitType}
          </span>
        </div>
        <div>
          <span className="meta-label">
            <IndianRupee size={12} style={{ verticalAlign: 'middle', marginRight: 2 }} />
            Fee
          </span>
          <span className="meta-value">₹{fee}</span>
        </div>
      </div>

      {status === 'booked' && typeof onCancel === 'function' && (
        <div className="appt-footer">
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={() => onCancel(appointmentNo)}
          >
            Cancel
          </button>
        </div>
      )}
    </article>
  );
}
