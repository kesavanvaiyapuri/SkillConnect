import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { Briefcase, Inbox, LayoutDashboard, LogOut, Menu, PlusCircle, User, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import ConfirmDialog from "../components/ConfirmDialog";
import { initials, titleCase } from "../utils/format";
import { isClient } from "../utils/ownership";

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);

  useEffect(() => setOpen(false), [location.pathname]);

  const client = isClient(user);
  const links = [
    { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/projects", label: "Projects", icon: Briefcase, end: true },
    ...(client
      ? [
          { to: "/projects/new", label: "New project", icon: PlusCircle },
          { to: "/applications", label: "Applications", icon: Inbox },
        ]
      : []),
    { to: "/profile", label: "Profile", icon: User },
  ];

  const doLogout = () => {
    navigate("/login", { replace: true });
    logout();
  };

  return (
    <div className="app-shell">
      <aside className={`sidebar ${open ? "open" : ""}`}>
        <div className="sidebar-head">
          <div className="brand">
            <span className="brand-mark">S</span> SkillConnect
          </div>
          <button className="icon-btn only-mobile" onClick={() => setOpen(false)} aria-label="Close menu">
            <X size={20} />
          </button>
        </div>

        <nav>
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
              <Icon size={18} /> {label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-foot">
          <div className="user-chip">
            <div className="avatar">{initials(user?.name)}</div>
            <div className="grow">
              <strong>{user?.name}</strong>
              <div className="muted small">{titleCase(user?.role || "")}</div>
            </div>
          </div>
          <button className="btn btn-secondary btn-block" onClick={() => setConfirmLogout(true)}>
            <LogOut size={16} /> Log out
          </button>
        </div>
      </aside>

      {open && <div className="scrim" onClick={() => setOpen(false)} />}

      <div className="content">
        <header className="topbar">
          <button className="icon-btn only-mobile" onClick={() => setOpen(true)} aria-label="Open menu">
            <Menu size={22} />
          </button>
          <div className="brand only-mobile">
            <span className="brand-mark">S</span> SkillConnect
          </div>
        </header>
        <main className="page">
          <Outlet />
        </main>
      </div>

      {confirmLogout && (
        <ConfirmDialog
          title="Log out?"
          message="You will need to sign in again to access your account."
          confirmLabel="Log out"
          onConfirm={doLogout}
          onCancel={() => setConfirmLogout(false)}
        />
      )}
    </div>
  );
}
