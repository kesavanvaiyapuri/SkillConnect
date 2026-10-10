import { Link } from "react-router-dom";
import { Briefcase, FolderOpen, Inbox, PlusCircle, TrendingUp, Users, Wallet } from "lucide-react";
import PageHeader from "../components/PageHeader";
import ProjectCard from "../components/ProjectCard";
import StatusBadge from "../components/StatusBadge";
import { EmptyState, ErrorState, PageLoader } from "../components/States";
import { useAuth } from "../context/AuthContext";
import { useAsync } from "../hooks/useAsync";
import { getErrorMessage } from "../services/api";
import { listApplicationsForProjects } from "../services/applicationService";
import { listProjects } from "../services/projectService";
import { PROJECT_OPEN_STATUS } from "../utils/constants";
import { formatMoney, formatRelative } from "../utils/format";
import { isClient, isOwner } from "../utils/ownership";

function Stat({ icon: Icon, label, value, tone = "indigo" }) {
  return (
    <div className="card stat">
      <div className={`stat-icon tone-${tone}`}>
        <Icon size={20} />
      </div>
      <div>
        <div className="stat-value">{value}</div>
        <div className="muted small">{label}</div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const client = isClient(user);

  // Data comes from GET /api/projects and, for clients,
  // GET /api/applications/project/:id for each project they own.
  const { data, loading, error, reload } = useAsync(async () => {
    const projects = await listProjects();
    let applications = [];
    let failed = 0;
    if (client) {
      const mine = projects.filter((p) => isOwner(p, user));
      if (mine.length) ({ applications, failed } = await listApplicationsForProjects(mine));
    }
    return { projects, applications, failed };
  }, [user.id, client]);

  if (loading) return <PageLoader label="Loading your dashboard…" />;
  if (error) return <ErrorState message={getErrorMessage(error)} onRetry={reload} />;

  const { projects, applications } = data;
  const open = projects.filter((p) => p.status === PROJECT_OPEN_STATUS);
  const mine = projects.filter((p) => isOwner(p, user));
  const openMine = mine.filter((p) => p.status === PROJECT_OPEN_STATUS);
  const pending = applications.filter((a) => !["ACCEPTED", "REJECTED"].includes(String(a.status).toUpperCase()));
  const topBudget = open.reduce((m, p) => Math.max(m, Number(p.budget) || 0), 0);
  const avgBudget = open.length ? open.reduce((s, p) => s + (Number(p.budget) || 0), 0) / open.length : 0;

  return (
    <>
      <PageHeader
        title={`Hello, ${user.name.split(" ")[0]} 👋`}
        subtitle={client ? "Here's how your projects are doing." : "Here's what's open for you right now."}
        actions={
          client ? (
            <Link to="/projects/new" className="btn btn-primary">
              <PlusCircle size={17} /> New project
            </Link>
          ) : (
            <Link to="/projects" className="btn btn-primary">
              <Briefcase size={17} /> Browse projects
            </Link>
          )
        }
      />

      <div className="stat-grid">
        {client ? (
          <>
            <Stat icon={FolderOpen} label="My projects" value={mine.length} />
            <Stat icon={Briefcase} label="My open projects" value={openMine.length} tone="green" />
            <Stat icon={Users} label="Applications received" value={applications.length} tone="purple" />
            <Stat icon={Inbox} label="Awaiting your review" value={pending.length} tone="amber" />
          </>
        ) : (
          <>
            <Stat icon={Briefcase} label="Open projects" value={open.length} tone="green" />
            <Stat icon={FolderOpen} label="All projects" value={projects.length} />
            <Stat icon={Wallet} label="Average open budget" value={formatMoney(avgBudget)} tone="purple" />
            <Stat icon={TrendingUp} label="Highest open budget" value={formatMoney(topBudget)} tone="amber" />
          </>
        )}
      </div>

      {client && data.failed > 0 && (
        <div className="alert alert-warning">
          Some application counts could not be loaded ({data.failed} project{data.failed > 1 ? "s" : ""}).
        </div>
      )}

      <div className="dash-grid">
        <section>
          <div className="section-head">
            <h2>{client ? "Latest projects" : "Newest opportunities"}</h2>
            <Link to="/projects" className="link">View all</Link>
          </div>
          {projects.length === 0 ? (
            <EmptyState icon={Briefcase} title="No projects yet"
              message={client ? "Post your first project to start receiving applications." : "Check back soon for new projects."}
              action={client && <Link to="/projects/new" className="btn btn-primary">Create a project</Link>} />
          ) : (
            <div className="card-grid">
              {projects.slice(0, 4).map((p) => (
                <ProjectCard key={p.id} project={p} isMine={isOwner(p, user)} />
              ))}
            </div>
          )}
        </section>

        {client && (
          <section>
            <div className="section-head">
              <h2>Recent applications</h2>
              <Link to="/applications" className="link">Review all</Link>
            </div>
            {applications.length === 0 ? (
              <EmptyState icon={Inbox} title="No applications yet" message="They'll show up here once freelancers apply." />
            ) : (
              <div className="card list">
                {[...applications]
                  .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                  .slice(0, 5)
                  .map((a) => (
                    <Link key={a.id} to={`/projects/${a.projectId}`} className="list-row">
                      <div className="grow">
                        <strong>{a.freelancerName}</strong>
                        <div className="muted small clamp-1">{a.projectTitle} · {formatRelative(a.createdAt)}</div>
                      </div>
                      <StatusBadge status={a.status || "PENDING"} />
                    </Link>
                  ))}
              </div>
            )}
          </section>
        )}
      </div>
    </>
  );
}
