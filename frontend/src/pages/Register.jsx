import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AlertTriangle, Eye, EyeOff, Lock, Mail, UserRound } from "lucide-react";
import FormField from "../components/FormField";
import { Spinner } from "../components/States";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../services/api";
import { ROLES } from "../utils/constants";
import { isEmail } from "../utils/validators";

const ROLE_OPTIONS = [
  { value: ROLES.FREELANCER, title: "Freelancer", text: "Find projects and apply" },
  { value: ROLES.CLIENT, title: "Client", text: "Post projects and hire" },
];

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: "", email: "", password: "", role: ROLES.FREELANCER });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Name is required";
    if (!form.email.trim()) e.email = "Email is required";
    else if (!isEmail(form.email)) e.email = "Enter a valid email address";
    if (!form.password) e.password = "Password is required";
    else if (form.password.length < 6) e.password = "Use at least 6 characters";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    setServerError("");
    if (!validate()) return;
    setLoading(true);
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role,
      });
      navigate("/login", { replace: true, state: { registered: true, email: form.email.trim() } });
    } catch (err) {
      // 409 -> "Email already exists" is shown on the email field
      if (err.status === 409) setErrors((e) => ({ ...e, email: getErrorMessage(err) }));
      else setServerError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-card">
      <h1>Create your account</h1>
      <p className="muted">Join SkillConnect in less than a minute.</p>

      {serverError && (
        <div className="alert alert-error" role="alert">
          <AlertTriangle size={18} /> {serverError}
        </div>
      )}

      <form onSubmit={submit} noValidate>
        <FormField label="I want to join as">
          <div className="role-picker">
            {ROLE_OPTIONS.map((r) => (
              <label key={r.value} className={`role-option ${form.role === r.value ? "selected" : ""}`}>
                <input type="radio" name="role" value={r.value} checked={form.role === r.value} onChange={set("role")} />
                <strong>{r.title}</strong>
                <span>{r.text}</span>
              </label>
            ))}
          </div>
        </FormField>

        <FormField label="Full name" htmlFor="name" error={errors.name}>
          <div className="input-wrap">
            <UserRound size={17} />
            <input id="name" autoComplete="name" placeholder="Your name" value={form.name} onChange={set("name")} />
          </div>
        </FormField>

        <FormField label="Email" htmlFor="email" error={errors.email}>
          <div className="input-wrap">
            <Mail size={17} />
            <input id="email" type="email" autoComplete="email" placeholder="you@example.com"
              value={form.email} onChange={set("email")} />
          </div>
        </FormField>

        <FormField label="Password" htmlFor="password" error={errors.password}>
          <div className="input-wrap">
            <Lock size={17} />
            <input id="password" type={showPassword ? "text" : "password"} autoComplete="new-password"
              placeholder="At least 6 characters" value={form.password} onChange={set("password")} />
            <button type="button" className="icon-btn" onClick={() => setShowPassword((s) => !s)}
              aria-label={showPassword ? "Hide password" : "Show password"}>
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
        </FormField>

        <button className="btn btn-primary btn-block btn-lg" disabled={loading}>
          {loading && <Spinner size={18} />} {loading ? "Creating account…" : "Create account"}
        </button>
      </form>

      <p className="auth-switch">
        Already have an account? <Link to="/login" className="link">Sign in</Link>
      </p>
    </div>
  );
}
