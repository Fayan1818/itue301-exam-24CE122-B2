import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="page-container">
      <div className="empty-state" style={{ maxWidth: 480, margin: '3rem auto' }}>
        <h1 style={{ margin: '0 0 0.5rem', fontSize: '2rem', color: '#0F172A' }}>404</h1>
        <p style={{ margin: '0 0 1.25rem', color: '#64748B' }}>
          The page you are looking for does not exist in MediSlot.
        </p>
        <Link to="/" className="btn btn-primary">
          <Home size={17} />
          Back to MediSlot
        </Link>
      </div>
    </div>
  );
}
