import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Eye, EyeOff, Lock, Mail, Moon, ShieldCheck, Sun } from "lucide-react";
import usePageMeta from "../hooks/usePageMeta";
import { useData } from "../context/DataContext";
import { useTheme } from "../hooks/useTheme";

export default function LoginPage() {
  const { user, login, site } = useData();
  const { theme, toggle } = useTheme();
  const navigate = useNavigate();
  usePageMeta("Sign in", `Workspace sign in — ${site.name || "Cognexa"}`);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (user) navigate("/portal", { replace: true });
  }, [user, navigate]);

  const onSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      await login(email, password);
      navigate("/portal", { replace: true });
    } catch (err) {
      setError(err.message || "Invalid credentials.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="erp-login-page">
      <div style={{ position: "fixed", top: "1.25rem", right: "1.25rem", display: "flex", gap: "0.6rem", zIndex: 20 }}>
        <button type="button" className="icon-pill" onClick={toggle} aria-label="Toggle theme">
          {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </div>

      <div className="erp-login-grid">
        {/* Left Column: Orbital Cognexa Seal (matches erp.airil.org/login) */}
        <div className="erp-login-visual" style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
          <div className="orbit-stage" style={{ width: 350 }}>
            <div className="orbit-ring orbit-ring--1" />
            <div className="orbit-ring orbit-ring--2" />
            <div className="orbit-ring orbit-ring--3" />
            <div className="orbit-core" style={{ width: 148, height: 148 }}>
              <img src="/brand/ciki-monogram.png" alt="CIKI Seal" width="96" height="96" style={{ borderRadius: "50%" }} />
            </div>
          </div>
          <span className="badge" style={{ marginTop: "1.25rem" }}>
            <ShieldCheck size={14} /> Cognexa Lab Workspace
          </span>
          <p className="muted" style={{ maxWidth: "36ch", fontSize: "0.9rem", marginTop: "0.65rem" }}>
            Role-based portal for Principal Investigators, HR &amp; Operations, Lab Leads, Researchers, and Trainees.
          </p>
        </div>

        {/* Right Column: Elevated Sign-In Card */}
        <div>
          <Link to="/" className="btn--link" style={{ marginBottom: "1rem" }}>
            <ArrowLeft size={15} /> Back to {site.name || "Cognexa"} website
          </Link>

          <div className="erp-login-card">
            <div style={{ marginBottom: "1.6rem" }}>
              <h1 style={{ fontSize: "1.75rem", marginBottom: "0.35rem" }}>Sign in to your account</h1>
              <p className="muted" style={{ margin: 0, fontSize: "0.92rem" }}>
                Enter your credentials to access your workspace
              </p>
            </div>

            <form onSubmit={onSubmit} style={{ display: "grid", gap: "1.15rem" }}>
              <div>
                <label htmlFor="login-email" style={{ display: "block", fontSize: "0.84rem", fontWeight: 600, marginBottom: "0.4rem" }}>
                  Email address
                </label>
                <div style={{ position: "relative" }}>
                  <Mail size={16} style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "var(--text-dim)" }} />
                  <input
                    id="login-email"
                    type="email"
                    required
                    autoComplete="email"
                    className="input"
                    style={{ paddingLeft: "2.45rem" }}
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.4rem" }}>
                  <label htmlFor="login-pw" style={{ fontSize: "0.84rem", fontWeight: 600 }}>
                    Password
                  </label>
                  <span className="muted" style={{ fontSize: "0.78rem" }}>Forgot? Ask admin</span>
                </div>
                <div style={{ position: "relative" }}>
                  <Lock size={16} style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "var(--text-dim)" }} />
                  <input
                    id="login-pw"
                    type={showPw ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    className="input"
                    style={{ paddingLeft: "2.45rem", paddingRight: "2.7rem" }}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((v) => !v)}
                    aria-label={showPw ? "Hide password" : "Show password"}
                    style={{
                      position: "absolute",
                      right: 10,
                      top: "50%",
                      transform: "translateY(-50%)",
                      background: "none",
                      border: "none",
                      color: "var(--text-dim)",
                      cursor: "pointer",
                      padding: 4,
                    }}
                  >
                    {showPw ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="badge badge--rose" style={{ padding: "0.65rem 0.9rem", borderRadius: "0.7rem", fontSize: "0.84rem" }}>
                  {error}
                </div>
              )}

              <button type="submit" className="erp-submit-btn" disabled={submitting}>
                {submitting ? "Signing in..." : "Sign in to Workspace"}
              </button>
            </form>

            <p className="muted" style={{ textAlign: "center", fontSize: "0.84rem", marginTop: "1.35rem", marginBottom: 0 }}>
              Need an account? Contact your Cognexa administrator.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
