import { Link } from "react-router-dom";
import { Compass } from "lucide-react";
import { EmptyState } from "../components/States";

export default function NotFound() {
  return (
    <EmptyState
      icon={Compass}
      title="Page not found"
      message="The page you're looking for doesn't exist."
      action={<Link to="/dashboard" className="btn btn-primary">Go to dashboard</Link>}
    />
  );
}
