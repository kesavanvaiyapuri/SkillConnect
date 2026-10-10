import { useState } from "react";
import { Link } from "react-router-dom";
import { Check, Mail, Wallet, X } from "lucide-react";
import StatusBadge from "./StatusBadge";
import ConfirmDialog from "./ConfirmDialog";
import { useToast } from "../context/ToastContext";
import { getErrorMessage } from "../services/api";
import { updateApplicationStatus } from "../services/applicationService";
import { APPLICATION_STATUS } from "../utils/constants";
import { formatMoney, formatRelative, initials } from "../utils/format";

// Shows one application and (for the project owner) Accept / Reject actions.
// PATCH /api/applications/:id/status  { status: "ACCEPTED" | "REJECTED" }
export default function ApplicationCard({ application, onUpdated, showProject = false }) {
  const toast = useToast();
  const [pending, setPending] = useState(null); // "ACCEPTED" | "REJECTED" | null
  const [saving, setSaving] = useState(false);

  const current = String(application.status || "").toUpperCase();

  const confirm = async () => {
    setSaving(true);
    try {
      const res = await updateApplicationStatus(application.id, pending);
      toast.success(res.message || "Application updated");
      setPending(null);
      onUpdated?.();
    } catch (err) {
      toast.error(getErrorMessage(err));
      setPending(null);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="card application">
      <div className="application-head">
        <div className="avatar">{initials(application.freelancerName)}</div>
        <div className="grow">
          <strong>{application.freelancerName}</strong>
          <div className="muted small">
            <Mail size={13} /> {application.freelancerEmail} · {formatRelative(application.createdAt)}
          </div>
        </div>
        <StatusBadge status={application.status || "PENDING"} />
      </div>

      {showProject && (
        <p className="small">
          For{" "}
          <Link to={`/projects/${application.projectId}`} className="link">
            {application.projectTitle}
          </Link>
        </p>
      )}

      <p className="application-letter">
        {application.coverLetter || <em className="muted">No cover letter provided.</em>}
      </p>

      <div className="application-foot">
        <span className="muted">
          <Wallet size={15} /> Proposed: <strong>{formatMoney(application.proposedBudget)}</strong>
        </span>
        <div className="row gap-sm">
          {current !== APPLICATION_STATUS.REJECTED && (
            <button className="btn btn-secondary btn-sm" onClick={() => setPending(APPLICATION_STATUS.REJECTED)}>
              <X size={15} /> Reject
            </button>
          )}
          {current !== APPLICATION_STATUS.ACCEPTED && (
            <button className="btn btn-primary btn-sm" onClick={() => setPending(APPLICATION_STATUS.ACCEPTED)}>
              <Check size={15} /> Accept
            </button>
          )}
        </div>
      </div>

      {pending && (
        <ConfirmDialog
          title={pending === APPLICATION_STATUS.ACCEPTED ? "Accept application?" : "Reject application?"}
          message={`${application.freelancerName}'s application will be marked as ${pending.toLowerCase()}.`}
          confirmLabel={pending === APPLICATION_STATUS.ACCEPTED ? "Accept" : "Reject"}
          danger={pending === APPLICATION_STATUS.REJECTED}
          loading={saving}
          onConfirm={confirm}
          onCancel={() => setPending(null)}
        />
      )}
    </div>
  );
}
