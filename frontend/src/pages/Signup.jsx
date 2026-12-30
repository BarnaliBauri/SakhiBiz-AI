
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";

const signupImage =
  "https://plus.unsplash.com/premium_photo-1661889310376-902e024acddc?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D";

function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    password: "",
  });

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
      await signup(form);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(err.message || "Unable to create your account. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-shell">
      <section className="auth-visual">
        <img src={signupImage} alt="Indian woman entrepreneur in her clothing boutique" />
        <div className="auth-image-overlay" />

        <Link to="/" className="auth-image-brand">
          <span className="logo-mark">S</span> SakhiBiz AI
        </Link>

        <div className="auth-visual-copy">
          <span className="section-kicker">A NEW BEGINNING</span>
          <h2>Every big business<br />starts with one small step.</h2>
          <p>
            Your idea matters. Your hard work matters. Let's give your
            business the tools and clarity it deserves.
          </p>
        </div>

        <span className="auth-image-bottom">
          DREAM IT. BUILD IT. GROW IT.
        </span>
      </section>

      <section className="auth-panel">
        <div className="auth-panel-top">
          <Link to="/" className="auth-mobile-brand">
            <span className="logo-mark">S</span> SakhiBiz AI
          </Link>
          <span>Already a member? <Link to="/login">Log in</Link></span>
        </div>

        <div className="auth-form-wrap">
          <span className="form-kicker">LET'S GET STARTED</span>
          <h1>Create your account.</h1>
          <p className="auth-subtitle">
            Join SakhiBiz AI and take the next step for your business.
          </p>

          <form onSubmit={handleSubmit} className="premium-form">
            <label htmlFor="signup-name">Your full name</label>
            <input
              id="signup-name"
              type="text"
              name="full_name"
              value={form.full_name}
              onChange={handleChange}
              placeholder="Enter your name"
              autoComplete="name"
              minLength={2}
              maxLength={150}
              required
            />

            <label htmlFor="signup-email">Email address</label>
            <input
              id="signup-email"
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="you@example.com"
              autoComplete="email"
              required
            />

            <label htmlFor="signup-password">Create a password</label>
            <div className="password-field">
              <input
                id="signup-password"
                type={showPassword ? "text" : "password"}
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Minimum 8 characters"
                autoComplete="new-password"
                minLength={8}
                maxLength={128}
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
              {loading ? "Creating your account..." : "Create my account"}
              {!loading && <span>→</span>}
            </button>
          </form>

          <p className="signup-terms">
            By creating an account, you agree to use SakhiBiz AI
            responsibly to manage your business information.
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

export default Signup;