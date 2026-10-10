import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Calendar, LogOut, Mail, ShieldCheck } from "lucide-react";
import ConfirmDialog from "../components/ConfirmDialog";
import PageHeader from "../components/PageHeader";
import { ErrorState, PageLoader } from "../components/States";
import { useAuth } from "../context/AuthContext";
import { useAsync } from "../hooks/useAsync";
import { getErrorMessage } from "../services/api";
import { getProfile } from "../services/profileService";
import { formatDate, initials, titleCase } from "../utils/format";

// GET /api/profile -> { user: { id, name, email, role, createdAt } }
export default function Profile() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [confirm, setConfirm] = useState(false);
  const { data: profile, loading, error, reload } = useAsync(getProfile, []);

  return (
    <>
      <PageHeader title="Your profile" subtitle="Your account details." />
      {loading ? (
        <PageLoader label="Loading profile…" />
      ) : error ? (
        <ErrorState message={getErrorMessage(error)} onRetry={reload} />
      ) : (
        <div className="card profile-card">
          <div className="profile-head">
            <div className="avatar avatar-xl">{initials(profile.name)}</div>
            <div>
              <h2>{profile.name}</h2>
              <span className="badge badge-purple">{titleCase(profile.role)}</span>
            </div>
          </div>

          <dl className="profile-list">
            <div>
              <dt><Mail size={16} /> Email</dt>
              <dd>{profile.email}</dd>
            </div>
            <div>
              <dt><ShieldCheck size={16} /> Role</dt>
              <dd>{titleCase(profile.role)}</dd>
            </div>
            <div>
              <dt><Calendar size={16} /> Member since</dt>
              <dd>{formatDate(profile.createdAt)}</dd>
            </div>
          </dl>

          <button className="btn btn-secondary" onClick={() => setConfirm(true)}>
            <LogOut size={16} /> Log out
          </button>
        </div>
      )}

      {confirm && (
        <ConfirmDialog
          title="Log out?"
          message="You will need to sign in again to access your account."
          confirmLabel="Log out"
          onConfirm={() => {
            navigate("/login", { replace: true });
            logout();
          }}
          onCancel={() => setConfirm(false)}
        />
      )}
    </>
  );
}
