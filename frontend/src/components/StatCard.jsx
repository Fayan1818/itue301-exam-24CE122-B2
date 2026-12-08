export default function StatCard({ label, value, icon: Icon, iconBg, iconColor }) {
  return (
    <div className="stat-card">
      <div>
        <div className="stat-label">{label}</div>
        <div className="stat-value">{value}</div>
      </div>
      {Icon && (
        <div
          className="stat-icon"
          style={{ backgroundColor: iconBg || '#EFF6FF', color: iconColor || '#2563EB' }}
        >
          <Icon size={20} />
        </div>
      )}
    </div>
  );
}
