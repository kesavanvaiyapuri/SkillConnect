import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Briefcase, PlusCircle, Search } from "lucide-react";
import PageHeader from "../components/PageHeader";
import Pagination from "../components/Pagination";
import ProjectCard from "../components/ProjectCard";
import { EmptyState, ErrorState, PageLoader } from "../components/States";
import { useAuth } from "../context/AuthContext";
import { useAsync } from "../hooks/useAsync";
import { getErrorMessage } from "../services/api";
import { listProjects } from "../services/projectService";
import { titleCase } from "../utils/format";
import { isClient, isOwner } from "../utils/ownership";

const PAGE_SIZE = 9;

const SORTERS = {
  newest: (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
  oldest: (a, b) => new Date(a.createdAt) - new Date(b.createdAt),
  budgetHigh: (a, b) => Number(b.budget) - Number(a.budget),
  budgetLow: (a, b) => Number(a.budget) - Number(b.budget),
};

export default function Projects() {
  const { user } = useAuth();
  const client = isClient(user);

  // GET /api/projects (the backend has no search/filter/pagination query
  // parameters, so these controls work on the list it returns)
  const { data, loading, error, reload } = useAsync(listProjects, []);

  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("ALL");
  const [mineOnly, setMineOnly] = useState(false);
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  const statuses = useMemo(
    () => [...new Set((data || []).map((p) => String(p.status).toUpperCase()))],
    [data]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (data || [])
      .filter((p) => status === "ALL" || String(p.status).toUpperCase() === status)
      .filter((p) => !mineOnly || isOwner(p, user))
      .filter((p) => !q || `${p.title} ${p.description}`.toLowerCase().includes(q))
      .sort(SORTERS[sort]);
  }, [data, query, status, mineOnly, sort, user]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pageCount);
  const visible = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  const reset = (setter) => (e) => {
    setter(e.target.type === "checkbox" ? e.target.checked : e.target.value);
    setPage(1);
  };

  return (
    <>
      <PageHeader
        title="Projects"
        subtitle="Browse everything posted on SkillConnect."
        actions={
          client && (
            <Link to="/projects/new" className="btn btn-primary">
              <PlusCircle size={17} /> New project
            </Link>
          )
        }
      />

      <div className="card toolbar">
        <div className="input-wrap grow">
          <Search size={17} />
          <input placeholder="Search by title or description" value={query} onChange={reset(setQuery)} aria-label="Search projects" />
        </div>
        <select value={status} onChange={reset(setStatus)} aria-label="Filter by status">
          <option value="ALL">All statuses</option>
          {statuses.map((s) => (
            <option key={s} value={s}>{titleCase(s)}</option>
          ))}
        </select>
        <select value={sort} onChange={reset(setSort)} aria-label="Sort projects">
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="budgetHigh">Budget: high to low</option>
          <option value="budgetLow">Budget: low to high</option>
        </select>
        {client && (
          <label className="check">
            <input type="checkbox" checked={mineOnly} onChange={reset(setMineOnly)} /> My projects
          </label>
        )}
      </div>

      {loading ? (
        <PageLoader label="Loading projects…" />
      ) : error ? (
        <ErrorState message={getErrorMessage(error)} onRetry={reload} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title={data.length === 0 ? "No projects yet" : "No matching projects"}
          message={data.length === 0 ? "Projects will appear here once they are posted." : "Try a different search or clear the filters."}
        />
      ) : (
        <>
          <p className="muted small results-count">{filtered.length} project{filtered.length !== 1 && "s"}</p>
          <div className="card-grid">
            {visible.map((p) => (
              <ProjectCard key={p.id} project={p} isMine={isOwner(p, user)} />
            ))}
          </div>
          <Pagination page={current} pageCount={pageCount} onChange={setPage} />
        </>
      )}
    </>
  );
}
