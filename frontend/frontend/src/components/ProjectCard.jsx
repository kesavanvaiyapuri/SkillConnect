import { Link } from "react-router-dom";
import { Calendar, Wallet } from "lucide-react";
import StatusBadge from "./StatusBadge";
import { formatDate, formatMoney } from "../utils/format";

export default function ProjectCard({ project, isMine }) {
  return (
    <Link to={`/projects/${project.id}`} className="card project-card">
      <div className="project-card-top">
        <StatusBadge status={project.status} />
        {isMine && <span className="badge badge-purple">Yours</span>}
      </div>
      <h3>{project.title}</h3>
      <p className="clamp">{project.description}</p>
      <div className="project-meta">
        <span>
          <Wallet size={15} /> {formatMoney(project.budget)}
        </span>
        <span>
          <Calendar size={15} /> {formatDate(project.createdAt)}
        </span>
      </div>
    </Link>
  );
}
