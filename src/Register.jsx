import { useEffect, useState } from "react";
import "./Register.css";
import { api } from "./api/client.js";
import LanguageSwitcher from "./components/LanguageSwitcher.jsx";

function Register({ onRegister, onBackToLogin, onBackToHome }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [otpStep, setOtpStep] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [loading, setLoading] = useState(false);
  const [info, setInfo] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (resendCooldown <= 0) return undefined;
    const timer = setTimeout(() => setResendCooldown((prev) => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  const validateDetails = () => {
    if (!name.trim()) {
      setError("Full name is required.");
      return false;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return false;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return false;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match!");
      return false;
    }
    return true;
  };

  const handleSendOtp = async (e) => {
    if (e) e.preventDefault();
    setError("");
    setInfo("");

    if (!validateDetails()) return;

    setLoading(true);
    try {
      await api.sendOtp(email.trim());
      setOtpStep(true);
      setOtp("");
      setResendCooldown(30);
      setInfo(`A 6-digit verification code was sent to ${email.trim()}.`);
    } catch (err) {
      setError(err.message || "Unable to send verification OTP right now.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyAndRegister = async (e) => {
    e.preventDefault();
    setError("");
    setInfo("");

    if (!validateDetails()) return;

    const cleanOtp = otp.trim();
    if (!/^\d{6}$/.test(cleanOtp)) {
      setError("Please enter the 6-digit verification OTP sent to your email.");
      return;
    }

    setLoading(true);
    try {
      await api.verifyOtp(email.trim(), cleanOtp);
      await api.register({
        fullName: name.trim(),
        email: email.trim(),
        password,
      });
      const loginRes = await api.login(email.trim(), password);
      onRegister(loginRes.user);
    } catch (err) {
      setError(err.message || "Verification or account creation failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">
      <div className="register-card">
        <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "14px" }}>
          <LanguageSwitcher variant="compact" />
        </div>
        <div className="register-brand" data-no-translate="true">
          <div className="register-logo">F</div>
          <span>FirstCheck</span>
        </div>

        <h1>{otpStep ? "Verify your email" : "Create your account"}</h1>
        <p className="register-subtitle">
          {otpStep
            ? `Enter the 6-digit OTP sent to ${email.trim()} to complete registration.`
            : "Start validating your startup ideas today with verified email access."}
        </p>

        {info && (
          <div
            style={{
              background: "#ecfdf5",
              border: "1px solid #a7f3d0",
              color: "#065f46",
              padding: "10px 12px",
              borderRadius: "8px",
              fontSize: "13px",
              marginBottom: "16px",
            }}
          >
            {info}
          </div>
        )}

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

        {!otpStep ? (
          <form onSubmit={handleSendOtp}>
            <label>Full Name</label>
            <input
              type="text"
              placeholder="Enter your full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            <label>Email Address</label>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <label>Password</label>
            <input
              type="password"
              placeholder="Create a password (min 6 characters)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <label>Confirm Password</label>
            <input
              type="password"
              placeholder="Confirm your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />

            <button type="submit" className="register-button" disabled={loading}>
              {loading ? "Sending OTP..." : "Send Verification OTP"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyAndRegister}>
            <label>6-Digit Email OTP</label>
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              placeholder="Enter 6-digit code"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
              required
              autoFocus
            />

            <button type="submit" className="register-button" disabled={loading}>
              {loading ? "Verifying & Creating..." : "Verify Email & Create Account"}
            </button>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginTop: "12px",
                fontSize: "13px",
              }}
            >
              <button
                type="button"
                onClick={handleSendOtp}
                disabled={loading || resendCooldown > 0}
                style={{
                  background: "none",
                  border: 0,
                  padding: 0,
                  color: resendCooldown > 0 ? "#9ca3af" : "#5b43d6",
                  fontWeight: 600,
                  cursor: resendCooldown > 0 ? "default" : "pointer",
                }}
              >
                {resendCooldown > 0 ? `Resend OTP in ${resendCooldown}s` : "Resend OTP"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setOtpStep(false);
                  setOtp("");
                  setInfo("");
                  setError("");
                }}
                style={{
                  background: "none",
                  border: 0,
                  padding: 0,
                  color: "#6b7085",
                  fontWeight: 500,
                  cursor: "pointer",
                }}
              >
                Change email
              </button>
            </div>
          </form>
        )}

        <p className="register-login">
          Already have an account?{" "}
          <button type="button" onClick={onBackToLogin}>
            Sign In
          </button>
          {onBackToHome && (
            <>
              {" · "}
              <button type="button" onClick={onBackToHome}>
                Home
              </button>
            </>
          )}
        </p>
      </div>
    </div>
  );
}

export default Register;
