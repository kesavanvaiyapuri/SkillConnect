import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AlertTriangle, CheckCircle2, Eye, EyeOff, Lock, Mail } from "lucide-react";
import FormField from "../components/FormField";
import { Spinner } from "../components/States";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../services/api";
import { isEmail } from "../utils/validators";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state || {};

  const [form, setForm] = useState({ email: state.email || "", password: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const validate = () => {
    const e = {};
    if (!form.email.trim()) e.email = "Email is required";
    else if (!isEmail(form.email)) e.email = "Enter a valid email address";
    if (!form.password) e.password = "Password is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    setServerError("");
    if (!validate()) return;
    setLoading(true);
    try {
      await login({ email: form.email.trim(), password: form.password });
      navigate(state.from?.pathname || "/dashboard", { replace: true });
    } catch (err) {
      setServerError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-card">
      <h1>Welcome back</h1>
      <p className="muted">Sign in to continue to SkillConnect.</p>

      {state.registered && (
        <div className="alert alert-success">
          <CheckCircle2 size={18} /> Account created. Please sign in.
        </div>
      )}
      {state.expired && !serverError && (
        <div className="alert alert-warning">
          <AlertTriangle size={18} /> Your session has expired. Please sign in again.
        </div>
      )}
      {serverError && (
        <div className="alert alert-error" role="alert">
          <AlertTriangle size={18} /> {serverError}
        </div>
      )}

      <form onSubmit={submit} noValidate>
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
            <input id="password" type={showPassword ? "text" : "password"} autoComplete="current-password"
              placeholder="Your password" value={form.password} onChange={set("password")} />
            <button type="button" className="icon-btn" onClick={() => setShowPassword((s) => !s)}
              aria-label={showPassword ? "Hide password" : "Show password"}>
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
        </FormField>

        <button className="btn btn-primary btn-block btn-lg" disabled={loading}>
          {loading && <Spinner size={18} />} {loading ? "Signing in…" : "Sign in"}
        </button>
      </form>

      <p className="auth-switch">
        New to SkillConnect? <Link to="/register" className="link">Create an account</Link>
      </p>
    </div>
  );
}
