import { CalendarX2 } from 'lucide-react';

export default function EmptyState({
  title = 'Nothing here yet',
  description = 'No records match your current view.',
  action,
}) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">
        <CalendarX2 size={24} />
      </div>
      <h3 style={{ margin: '0 0 0.35rem', fontSize: '1.05rem' }}>{title}</h3>
      <p style={{ margin: '0 0 1rem', color: '#64748B', fontSize: '0.9rem' }}>{description}</p>
      {action}
    </div>
  );
}
