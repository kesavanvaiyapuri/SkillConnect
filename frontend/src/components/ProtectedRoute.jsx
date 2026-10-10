import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { PageLoader } from "./States";

// roles (optional): only these roles may open the route
export default function ProtectedRoute({ children, roles }) {
  const { isAuthenticated, ready, user, sessionExpired } = useAuth();
  const location = useLocation();

  if (!ready) return <PageLoader label="Checking your session…" />;

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location, expired: sessionExpired }} />;
  }
  if (roles && !roles.includes(String(user.role).toUpperCase())) {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}
