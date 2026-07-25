import { Lock, Mail } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const formData = new FormData();
      // OAuth2 spec requires the field to be named "username" even if we send an email
      formData.append("username", email);
      formData.append("password", password);

      const res = await api.login(formData);
      login(res.access_token);
      navigate("/");
    } catch (err: any) {
      setError(err.message || "Invalid credentials");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-shell">
      <div className="login-card">
        <div className="login-header">
          <img src="/orient-logo.svg" alt="Orient" style={{ height: '48px', margin: '0 auto 16px', display: 'block' }} />
          <h2>Reviewer Workspace</h2>
          <p>Sign in to your account</p>
        </div>

        {error && <div className="alert error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <label>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Mail size={14} /> Email Address</span>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@smartclaim.ai"
            />
          </label>

          <label>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Lock size={14} /> Password</span>
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </label>

          <button className="primary-btn" type="submit" disabled={loading} style={{ marginTop: 8 }}>
            <Lock size={16} />
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>
      </div>
    </div>
  );
}

