import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AlertTriangle, ArrowLeft } from "lucide-react";
import FormField from "../components/FormField";
import PageHeader from "../components/PageHeader";
import { Spinner } from "../components/States";
import { useToast } from "../context/ToastContext";
import { getErrorMessage } from "../services/api";
import { createProject } from "../services/projectService";

// POST /api/projects  { title, description, budget }
export default function CreateProject() {
  const navigate = useNavigate();
  const toast = useToast();

  const [form, setForm] = useState({ title: "", description: "", budget: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = "Title is required";
    if (!form.description.trim()) e.description = "Description is required";
    if (form.budget === "") e.budget = "Budget is required";
    else if (Number.isNaN(Number(form.budget))) e.budget = "Enter a valid number";
    else if (Number(form.budget) < 0) e.budget = "Budget cannot be negative";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    setServerError("");
    if (!validate()) return;
    setLoading(true);
    try {
      const res = await createProject({
        title: form.title.trim(),
        description: form.description.trim(),
        budget: form.budget,
      });
      toast.success(res.message || "Project created successfully");
      navigate("/projects");
    } catch (err) {
      setServerError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Link to="/projects" className="back-link">
        <ArrowLeft size={16} /> Back to projects
      </Link>
      <PageHeader title="Post a new project" subtitle="Describe what you need and set your budget." />

      <div className="card form-card">
        {serverError && (
          <div className="alert alert-error" role="alert">
            <AlertTriangle size={18} /> {serverError}
          </div>
        )}
        <form onSubmit={submit} noValidate>
          <FormField label="Project title" htmlFor="title" error={errors.title}>
            <input id="title" value={form.title} onChange={set("title")} placeholder="e.g. Build a portfolio website" />
          </FormField>

          <FormField label="Description" htmlFor="description" error={errors.description}
            hint="Include scope, deliverables, and any skills you need.">
            <textarea id="description" rows={8} value={form.description} onChange={set("description")}
              placeholder="Describe the project in detail…" />
          </FormField>

          <FormField label="Budget" htmlFor="budget" error={errors.budget}>
            <input id="budget" type="number" min="0" step="any" value={form.budget} onChange={set("budget")}
              placeholder="e.g. 1500" />
          </FormField>

          <div className="form-actions">
            <Link to="/projects" className="btn btn-secondary">Cancel</Link>
            <button className="btn btn-primary" disabled={loading}>
              {loading && <Spinner size={16} />} {loading ? "Creating…" : "Create project"}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
