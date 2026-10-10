import { Navigate, Outlet } from "react-router-dom";
import { Briefcase, ShieldCheck, Zap } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function AuthLayout() {
  const { isAuthenticated } = useAuth();
  if (isAuthenticated) return <Navigate to="/dashboard" replace />;

  return (
    <div className="auth-shell">
      <aside className="auth-aside">
        <div className="brand brand-light">
          <span className="brand-mark">S</span> SkillConnect
        </div>
        <h2>Where great projects meet great freelancers.</h2>
        <p>Post projects, discover opportunities, and manage applications in one place.</p>
        <ul>
          <li><Briefcase size={18} /> Browse open projects and apply in seconds</li>
          <li><Zap size={18} /> Review and respond to applications quickly</li>
          <li><ShieldCheck size={18} /> Secure sign-in for every account</li>
        </ul>
      </aside>
      <main className="auth-main">
        <Outlet />
      </main>
    </div>
  );
}
