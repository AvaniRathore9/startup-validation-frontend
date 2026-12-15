import { useState } from "react";
import "./Login.css";
import { api } from "./api/client.js";
import LanguageSwitcher from "./components/LanguageSwitcher.jsx";

function Login({ onLogin, onRegisterClick, onBackToHome }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    setLoading(true);
    try {
      const res = await api.login(email.trim(), password);
      onLogin(res.user);
    } catch (err) {
      setError(err.message || "Invalid email or password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-left">
          <div className="login-brand" data-no-translate="true">
            <div className="brand-icon">F</div>
            <span>FirstCheck</span>
          </div>

          <div className="login-welcome">
            <span className="welcome-tag">IDEAS START HERE</span>
            <h1>Turn your startup idea into your next big opportunity.</h1>
            <p>
              Validate your ideas, discover real local competitors within 2 km,
              and track online competition in real time with FirstCheck.
            </p>
          </div>

          <div className="login-footer">
            © 2026 FirstCheck. All rights reserved.
          </div>
        </div>

        <div className="login-right">
          <div className="login-form-wrapper">
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: onBackToHome ? "space-between" : "flex-end",
                gap: "12px",
                marginBottom: "14px",
              }}
            >
              {onBackToHome && (
                <button
                  type="button"
                  onClick={onBackToHome}
                  style={{
                    background: "none",
                    border: "none",
                    padding: 0,
                    color: "#5b43d6",
                    fontSize: "13px",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  <span aria-hidden="true" data-no-translate="true">←</span> Back to home
                </button>
              )}
              <LanguageSwitcher variant="compact" />
            </div>
            <h2>Welcome back</h2>
            <p className="login-subtitle">
              Sign in to continue to your account.
            </p>

            {error && (
              <div
                style={{
                  background: "#fef2f2",
                  border: "1px solid #fecaca",
                  color: "#b91c1c",
                  padding: "10px 12px",
                  borderRadius: "8px",
                  fontSize: "13px",
                  marginBottom: "16px",
                }}
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <label>Email address</label>
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <label>Password</label>
              <div className="password-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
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

              <div className="login-options">
                <label className="remember-label">
                  <input type="checkbox" />
                  Remember me
                </label>
              </div>

              <button type="submit" className="login-button" disabled={loading}>
                {loading ? "Signing in..." : "Sign In"}
              </button>
            </form>

            <p className="login-register">
              Don't have an account?{" "}
              <button type="button" onClick={onRegisterClick}>
                Create account
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
