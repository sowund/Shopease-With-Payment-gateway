import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { loginUser } from "../services/api";
import "../styles/Auth.css";

function Login() {
  const { setSession } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const data = await loginUser({ email, password });
      setSession(data.token, data.user);
      if (redirectTo) {
        navigate(redirectTo, { replace: true });
      } else {
        navigate(data.user.role === "admin" ? "/admin" : "/my-orders", {
          replace: true,
        });
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Invalid credentials. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoCredentials = (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError("");
  };

  return (
    <section className="auth-section">
      <div className="container">
        <div className="auth-card">
          <h1 className="auth-title">Welcome back</h1>
          <p className="auth-subtitle">
            Sign in to view your orders or manage the ShopEase store.
          </p>

          {error && (
            <div className="auth-error" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="auth-field">
              <label htmlFor="login-email">Email Address</label>
              <input
                id="login-email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="auth-field">
              <label htmlFor="login-password">Password</label>
              <input
                id="login-password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary auth-submit-btn"
              disabled={submitting}
            >
              {submitting ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <p className="auth-switch">
            New to ShopEase? <Link to="/register">Create an account</Link>
          </p>

          <div className="demo-box">
            <p className="demo-title">Quick Demo Credentials</p>
            <div className="demo-actions">
              <button
                type="button"
                className="demo-btn"
                onClick={() =>
                  fillDemoCredentials("customer@shopease.com", "Customer@123")
                }
              >
                Demo Customer
              </button>
              <button
                type="button"
                className="demo-btn"
                onClick={() =>
                  fillDemoCredentials("admin@shopease.com", "Admin@123")
                }
              >
                Demo Admin
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Login;
