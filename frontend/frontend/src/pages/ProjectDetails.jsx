import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AlertTriangle, ArrowLeft, Calendar, CheckCircle2, Inbox, Send, Wallet } from "lucide-react";
import ApplicationCard from "../components/ApplicationCard";
import FormField from "../components/FormField";
import Modal from "../components/Modal";
import StatusBadge from "../components/StatusBadge";
import { EmptyState, ErrorState, PageLoader, Spinner } from "../components/States";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { useAppliedProjects } from "../hooks/useAppliedProjects";
import { useAsync } from "../hooks/useAsync";
import { getErrorMessage } from "../services/api";
import { applyToProject, listApplicationsForProject } from "../services/applicationService";
import { getProject } from "../services/projectService";
import { PROJECT_OPEN_STATUS } from "../utils/constants";
import { formatDate, formatMoney } from "../utils/format";
import { isFreelancer, isOwner } from "../utils/ownership";

// ---------- Apply modal: POST /api/applications ----------
function ApplyModal({ project, onClose, onApplied }) {
  const toast = useToast();
  const [form, setForm] = useState({ coverLetter: "", proposedBudget: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (ev) => {
    ev.preventDefault();
    setServerError("");
    const e = {};
    if (form.proposedBudget !== "" && (Number.isNaN(Number(form.proposedBudget)) || Number(form.proposedBudget) < 0)) {
      e.proposedBudget = "Enter a valid amount (0 or more)";
    }
    setErrors(e);
    if (Object.keys(e).length) return;

    setLoading(true);
    try {
      const res = await applyToProject({ projectId: project.id, ...form });
      toast.success(res.message || "Application submitted");
      onApplied();
    } catch (err) {
      if (err.status === 409) onApplied(); // already applied: remember it locally
      setServerError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title={`Apply to “${project.title}”`}
      onClose={loading ? () => {} : onClose}
      footer={
        <>
          <button className="btn btn-secondary" onClick={onClose} disabled={loading}>Cancel</button>
          <button className="btn btn-primary" form="apply-form" disabled={loading}>
            {loading ? <Spinner size={16} /> : <Send size={16} />} Submit application
          </button>
        </>
      }
    >
      {serverError && (
        <div className="alert alert-error" role="alert">
          <AlertTriangle size={18} /> {serverError}
        </div>
      )}
      <form id="apply-form" onSubmit={submit} noValidate>
        <FormField label="Cover letter" htmlFor="coverLetter" optional hint="Tell the client why you're a great fit.">
          <textarea id="coverLetter" rows={6} value={form.coverLetter} onChange={set("coverLetter")}
            placeholder="Introduce yourself and explain your approach…" />
        </FormField>
        <FormField label="Proposed budget" htmlFor="proposedBudget" optional error={errors.proposedBudget}
          hint={`The client's budget is ${formatMoney(project.budget)}.`}>
          <input id="proposedBudget" type="number" min="0" step="any" value={form.proposedBudget}
            onChange={set("proposedBudget")} placeholder="e.g. 500" />
        </FormField>
      </form>
    </Modal>
  );
}

// ---------- Owner view: GET /api/applications/project/:projectId ----------
function OwnerApplications({ projectId }) {
  const { data, loading, error, reload } = useAsync(() => listApplicationsForProject(projectId), [projectId]);

  return (
    <section className="section">
      <div className="section-head">
        <h2>Applications{data ? ` (${data.length})` : ""}</h2>
      </div>
      {loading && !data ? (
        <PageLoader label="Loading applications…" />
      ) : error ? (
        <ErrorState message={getErrorMessage(error)} onRetry={reload} />
      ) : data.length === 0 ? (
        <EmptyState icon={Inbox} title="No applications yet" message="Freelancers who apply will appear here." />
      ) : (
        <div className="stack">
          {data.map((a) => (
            <ApplicationCard key={a.id} application={a} onUpdated={reload} />
          ))}
        </div>
      )}
    </section>
  );
}

export default function ProjectDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const { hasApplied, markApplied } = useAppliedProjects(user.id);
  const [applyOpen, setApplyOpen] = useState(false);

  // GET /api/projects/:id
  const { data: project, loading, error, reload } = useAsync(() => getProject(id), [id]);

  const back = (
    <Link to="/projects" className="back-link">
      <ArrowLeft size={16} /> Back to projects
    </Link>
  );

  if (loading) return <PageLoader label="Loading project…" />;
  if (error) {
    return (
      <>
        {back}
        <ErrorState message={getErrorMessage(error)} onRetry={error.status === 404 ? undefined : reload} />
      </>
    );
  }

  const owner = isOwner(project, user);
  const isOpen = project.status === PROJECT_OPEN_STATUS;
  const applied = hasApplied(project.id);
  const canApply = isFreelancer(user) && !owner && isOpen && !applied;

  return (
    <>
      {back}
      <div className="card detail">
        <div className="detail-top">
          <div>
            <div className="row gap-sm">
              <StatusBadge status={project.status} />
              {owner && <span className="badge badge-purple">Your project</span>}
            </div>
            <h1>{project.title}</h1>
          </div>

          {canApply && (
            <button className="btn btn-primary btn-lg" onClick={() => setApplyOpen(true)}>
              <Send size={17} /> Apply now
            </button>
          )}
          {applied && !owner && (
            <span className="badge badge-green badge-lg">
              <CheckCircle2 size={16} /> Application submitted
            </span>
          )}
        </div>

        <div className="detail-meta">
          <div>
            <span className="muted small">Budget</span>
            <strong><Wallet size={16} /> {formatMoney(project.budget)}</strong>
          </div>
          <div>
            <span className="muted small">Posted</span>
            <strong><Calendar size={16} /> {formatDate(project.createdAt)}</strong>
          </div>
        </div>

        <h3>Description</h3>
        <p className="prewrap">{project.description}</p>

        {isFreelancer(user) && !owner && !isOpen && (
          <div className="alert alert-warning">This project is not open for applications.</div>
        )}
      </div>

      {owner && <OwnerApplications projectId={project.id} />}

      {applyOpen && (
        <ApplyModal
          project={project}
          onClose={() => setApplyOpen(false)}
          onApplied={() => {
            markApplied(project.id);
            setApplyOpen(false);
          }}
        />
      )}
    </>
  );
}
