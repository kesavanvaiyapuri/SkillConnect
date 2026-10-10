import { AlertTriangle, Loader2, RefreshCw } from "lucide-react";

export function Spinner({ size = 18 }) {
  return <Loader2 size={size} className="spin" aria-hidden="true" />;
}

export function PageLoader({ label = "Loading…" }) {
  return (
    <div className="state-box" role="status">
      <Spinner size={28} />
      <p>{label}</p>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, message, action }) {
  return (
    <div className="state-box">
      {Icon && (
        <div className="state-icon">
          <Icon size={26} />
        </div>
      )}
      <h3>{title}</h3>
      {message && <p>{message}</p>}
      {action}
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="state-box state-error" role="alert">
      <div className="state-icon danger">
        <AlertTriangle size={26} />
      </div>
      <h3>Something went wrong</h3>
      <p>{message}</p>
      {onRetry && (
        <button className="btn btn-secondary" onClick={onRetry}>
          <RefreshCw size={16} /> Try again
        </button>
      )}
    </div>
  );
}
