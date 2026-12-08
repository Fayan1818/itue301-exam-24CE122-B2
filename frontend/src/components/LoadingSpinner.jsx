import { Loader2 } from 'lucide-react';

export default function LoadingSpinner({ message = 'Loading...' }) {
  return (
    <div className="spinner-box" role="status" aria-live="polite">
      <Loader2 size={28} className="spin" color="#2563EB" />
      <span>{message}</span>
    </div>
  );
}
