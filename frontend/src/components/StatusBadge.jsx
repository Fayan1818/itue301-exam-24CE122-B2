const STATUS_COLOR_MAP = {
  booked: '#2563EB',
  'checked-in': '#0D9488',
  'in-consultation': '#EA580C',
  completed: '#16A34A',
  cancelled: '#64748B',
};

export default function StatusBadge({ status }) {
  const color = STATUS_COLOR_MAP[status] || '#64748B';
  return (
    <span className="status-badge" style={{ backgroundColor: color }}>
      {status}
    </span>
  );
}
