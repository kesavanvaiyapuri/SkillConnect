import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Inbox } from "lucide-react";
import ApplicationCard from "../components/ApplicationCard";
import PageHeader from "../components/PageHeader";
import { EmptyState, ErrorState, PageLoader } from "../components/States";
import { useAuth } from "../context/AuthContext";
import { useAsync } from "../hooks/useAsync";
import { getErrorMessage } from "../services/api";
import { listApplicationsForProjects } from "../services/applicationService";
import { listProjects } from "../services/projectService";
import { isOwner } from "../utils/ownership";

const TABS = [
  { key: "ALL", label: "All" },
  { key: "PENDING", label: "Pending" },
  { key: "ACCEPTED", label: "Accepted" },
  { key: "REJECTED", label: "Rejected" },
];

const bucket = (a) => {
  const s = String(a.status).toUpperCase();
  return s === "ACCEPTED" || s === "REJECTED" ? s : "PENDING";
};

// Client inbox. Uses GET /api/projects (to find the projects the user owns) and
// GET /api/applications/project/:projectId for each of them.
export default function Applications() {
  const { user } = useAuth();
  const [tab, setTab] = useState("ALL");
  const [projectId, setProjectId] = useState("ALL");

  const { data, loading, error, reload } = useAsync(async () => {
    const projects = (await listProjects()).filter((p) => isOwner(p, user));
    const result = projects.length ? await listApplicationsForProjects(projects) : { applications: [], failed: 0 };
    return { projects, ...result };
  }, [user.id]);

  const filtered = useMemo(() => {
    if (!data) return [];
    return data.applications
      .filter((a) => tab === "ALL" || bucket(a) === tab)
      .filter((a) => projectId === "ALL" || String(a.projectId) === projectId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [data, tab, projectId]);

  const counts = useMemo(() => {
    const c = { ALL: 0, PENDING: 0, ACCEPTED: 0, REJECTED: 0 };
    (data?.applications || []).forEach((a) => {
      c.ALL++;
      c[bucket(a)]++;
    });
    return c;
  }, [data]);

  return (
    <>
      <PageHeader title="Applications" subtitle="Review freelancers who applied to your projects." />

      {loading && !data ? (
        <PageLoader label="Loading applications…" />
      ) : error ? (
        <ErrorState message={getErrorMessage(error)} onRetry={reload} />
      ) : data.projects.length === 0 ? (
        <EmptyState icon={Inbox} title="You haven't posted any projects"
          message="Applications appear here once freelancers apply to your projects."
          action={<Link to="/projects/new" className="btn btn-primary">Create a project</Link>} />
      ) : (
        <>
          {data.failed > 0 && (
            <div className="alert alert-warning">
              Applications for {data.failed} project{data.failed > 1 ? "s" : ""} could not be loaded.
            </div>
          )}

          <div className="card toolbar">
            <div className="tabs">
              {TABS.map((t) => (
                <button key={t.key} className={`tab ${tab === t.key ? "active" : ""}`} onClick={() => setTab(t.key)}>
                  {t.label} <span className="tab-count">{counts[t.key]}</span>
                </button>
              ))}
            </div>
            <select value={projectId} onChange={(e) => setProjectId(e.target.value)} aria-label="Filter by project">
              <option value="ALL">All projects</option>
              {data.projects.map((p) => (
                <option key={p.id} value={String(p.id)}>{p.title}</option>
              ))}
            </select>
          </div>

          {filtered.length === 0 ? (
            <EmptyState icon={Inbox} title="No applications here" message="Nothing matches this filter right now." />
          ) : (
            <div className="stack">
              {filtered.map((a) => (
                <ApplicationCard key={a.id} application={a} showProject onUpdated={reload} />
              ))}
            </div>
          )}
        </>
      )}
    </>
  );
}
