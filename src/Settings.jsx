import "./Settings.css";
import { useEffect, useState } from "react";
import { User, Bell, Palette, Save, Lock, Globe } from "lucide-react";
import { api } from "./api/client.js";
import { useLanguage } from "./i18n/LanguageContext.jsx";

export default function Settings({ onUserUpdated }) {
  const { language, languages, setLanguage } = useLanguage();
  const [settings, setSettings] = useState({
    fullName: "",
    email: "",
    notificationsEnabled: true,
    theme: "Light",
  });
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [pwMsg, setPwMsg] = useState("");
  const [pwError, setPwError] = useState("");

  useEffect(() => {
    api
      .getProfile()
      .then((res) => {
        if (res?.user) {
          setSettings({
            fullName: res.user.fullName || "",
            email: res.user.email || "",
            notificationsEnabled: res.user.notificationsEnabled !== false,
            theme: res.user.theme || "Light",
          });
          document.body.classList.toggle("dark-theme", res.user.theme === "Dark");
        }
      })
      .catch(() => {});
  }, []);

  const updateSetting = (field, value) => {
    setSettings((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    setError("");
    setMsg("");
    try {
      const res = await api.updateProfile({
        fullName: settings.fullName,
        notificationsEnabled: settings.notificationsEnabled,
        theme: settings.theme,
        preferredLanguage: language,
      });
      document.body.classList.toggle("dark-theme", settings.theme === "Dark");
      if (res?.user && onUserUpdated) onUserUpdated(res.user);
      setMsg("Settings saved successfully!");
    } catch (err) {
      setError(err.message || "Failed to save settings.");
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPwError("");
    setPwMsg("");
    if (!currentPassword || newPassword.length < 6) {
      setPwError("Enter your current password and a new password (min 6 characters).");
      return;
    }
    try {
      const res = await api.changePassword(currentPassword, newPassword);
      setPwMsg(res.message || "Password updated successfully.");
      setCurrentPassword("");
      setNewPassword("");
    } catch (err) {
      setPwError(err.message || "Could not update password.");
    }
  };

  return (
    <div className="settings-page">
      <div className="eyebrow">PREFERENCES</div>
      <h1>Settings</h1>
      <p className="settings-subtitle">
        Manage your account and application preferences.
      </p>

      {msg && (
        <div style={{ marginBottom: 14, padding: 10, borderRadius: 8, background: "#ecfdf5", color: "#065f46", fontSize: 13 }}>
          {msg}
        </div>
      )}
      {error && (
        <div style={{ marginBottom: 14, padding: 10, borderRadius: 8, background: "#fef2f2", color: "#b91c1c", fontSize: 13 }}>
          {error}
        </div>
      )}

      <div className="settings-section">
        <div className="settings-section-heading">
          <User />
          <div>
            <h2>Profile Information</h2>
            <p>Update your personal details.</p>
          </div>
        </div>

        <div className="settings-form">
          <label>Full Name</label>
          <input
            value={settings.fullName}
            onChange={(e) => updateSetting("fullName", e.target.value)}
          />

          <label>Email Address</label>
          <input type="email" value={settings.email} disabled />
        </div>
      </div>

      <div className="settings-section">
        <div className="settings-section-heading">
          <Bell />
          <div>
            <h2>Notifications</h2>
            <p>Control your notification preferences.</p>
          </div>
        </div>

        <label className="settings-toggle">
          <span>Email notifications</span>
          <input
            type="checkbox"
            checked={settings.notificationsEnabled}
            onChange={(e) => updateSetting("notificationsEnabled", e.target.checked)}
          />
        </label>
      </div>

      <div className="settings-section">
        <div className="settings-section-heading">
          <Palette />
          <div>
            <h2>Appearance</h2>
            <p>Choose your preferred display theme.</p>
          </div>
        </div>

        <select
          value={settings.theme}
          onChange={(e) => updateSetting("theme", e.target.value)}
        >
          <option>Light</option>
          <option>Dark</option>
        </select>
      </div>

      <div className="settings-section">
        <div className="settings-section-heading">
          <Globe />
          <div>
            <h2>Language</h2>
            <p>Translate the entire website into your preferred language.</p>
          </div>
        </div>

        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          data-no-translate="true"
        >
          {languages.map((lang) => (
            <option key={lang.code} value={lang.code} data-no-translate="true">
              {lang.nativeName} ({lang.name})
            </option>
          ))}
        </select>
      </div>

      <button className="settings-save-button" onClick={handleSave} style={{ marginBottom: 24 }}>
        <Save size={18} /> Save Preferences
      </button>

      <div className="settings-section">
        <div className="settings-section-heading">
          <Lock />
          <div>
            <h2>Security & Password</h2>
            <p>Update your account password.</p>
          </div>
        </div>

        {pwMsg && (
          <div style={{ marginBottom: 12, padding: 10, borderRadius: 8, background: "#ecfdf5", color: "#065f46", fontSize: 13 }}>
            {pwMsg}
          </div>
        )}
        {pwError && (
          <div style={{ marginBottom: 12, padding: 10, borderRadius: 8, background: "#fef2f2", color: "#b91c1c", fontSize: 13 }}>
            {pwError}
          </div>
        )}

        <form className="settings-form" onSubmit={handlePasswordChange}>
          <label>Current Password</label>
          <input
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="Enter current password"
          />

          <label>New Password</label>
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Min 6 characters"
          />

          <button type="submit" className="settings-save-button" style={{ marginTop: 8 }}>
            <Lock size={16} /> Update Password
          </button>
        </form>
      </div>
    </div>
  );
}
