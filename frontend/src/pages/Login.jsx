
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";

const loginImage =
  "https://images.ctfassets.net/3h69mkdgxn20/p71qyQ7T8um0aRHkLhveu/8680bd83bb9ed02c73c5694a6f1962d1/Stock-Image.png?fm=jpg&q=80";

function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login(form);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(err.message || "Unable to log in. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-shell">
      <section className="auth-visual">
        <img src={loginImage} alt="Indian woman entrepreneur in her business" />
        <div className="auth-image-overlay" />

        <Link to="/" className="auth-image-brand">
          <span className="logo-mark">S</span> SakhiBiz AI
        </Link>

        <div className="auth-visual-copy">
          <span className="section-kicker">WELCOME BACK</span>
          <h2>Your business journey<br />is worth every step.</h2>
          <p>
            Your records, your insights and your next opportunity —
            everything is right where you left it.
          </p>
        </div>

        <span className="auth-image-bottom">
          YOUR BUSINESS. YOUR DREAM. YOUR WAY.
        </span>
      </section>

      <section className="auth-panel">
        <div className="auth-panel-top">
          <Link to="/" className="auth-mobile-brand">
            <span className="logo-mark">S</span> SakhiBiz AI
          </Link>
          <span>New to SakhiBiz? <Link to="/signup">Create an account</Link></span>
        </div>

        <div className="auth-form-wrap">
          <span className="form-kicker">YOUR BUSINESS SPACE</span>
          <h1>Welcome back.</h1>
          <p className="auth-subtitle">
            Log in to continue building your business with confidence.
          </p>

          <form onSubmit={handleSubmit} className="premium-form">
            <label htmlFor="login-email">Email address</label>
            <input
              id="login-email"
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="you@example.com"
              autoComplete="email"
              required
            />

            <div className="password-label-row">
              <label htmlFor="login-password">Password</label>
            </div>

            <div className="password-field">
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Enter your password"
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            {error && <div className="auth-error">{error}</div>}

            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading ? "Logging you in..." : "Log in to your account"}
              {!loading && <span>→</span>}
            </button>
          </form>

          <div className="auth-divider"><span>MADE FOR YOUR BUSINESS</span></div>

          <p className="auth-bottom-note">
            A simpler way to manage your business, understand your numbers
            and take your next step.
          </p>
        </div>

        <div className="auth-panel-footer">
          <Link to="/">← Back to home</Link>
          <span>© 2026 SakhiBiz AI</span>
        </div>
      </section>
    </main>
  );
}

export default Login;