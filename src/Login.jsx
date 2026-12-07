
import { useState } from "react";
import "./Login.css";

function Login({ onLogin, onRegisterClick }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (email === "admin@firstcheck.com" && password === "admin123") {
      onLogin("admin");
    } else if (email && password) {
      onLogin("user");
    } else {
      alert("Please enter your email and password.");
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-left">
          <div className="login-brand">
            <div className="brand-icon">F</div>
            <span>FirstCheck</span>
          </div>

          <div className="login-welcome">
            <span className="welcome-tag">IDEAS START HERE</span>
            <h1>Turn your startup idea into your next big opportunity.</h1>
            <p>
              Validate your ideas, explore the market, and make
              smarter decisions with FirstCheck.
            </p>
          </div>

          <div className="login-footer">
            © 2026 FirstCheck. All rights reserved.
          </div>
        </div>

        <div className="login-right">
          <div className="login-form-wrapper">
            <h2>Welcome back</h2>
            <p className="login-subtitle">
              Sign in to continue to your account.
            </p>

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
              <div>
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
                <a href="#forgot">Forgot password?</a>
              </div>

              <button type="submit" className="login-button">
                Sign In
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
