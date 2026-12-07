
import "./Settings.css";
import { useState } from "react";
import { User, Bell, Lock, Palette, Save } from "lucide-react";

const defaultSettings = {
  name: "FirstCheck User",
  email: "user@example.com",
  notifications: true,
  theme: "Light"
};

export default function Settings() {
  const [settings, setSettings] = useState(() => {
    try {
      const saved = localStorage.getItem("firstcheckSettings");
      return saved
        ? { ...defaultSettings, ...JSON.parse(saved) }
        : defaultSettings;
    } catch {
      return defaultSettings;
    }
  });

  const updateSetting = (field, value) => {
    setSettings((previous) => ({
      ...previous,
      [field]: value
    }));
  };

  const handleSave = () => {
  localStorage.setItem(
    "firstcheckSettings",
    JSON.stringify(settings)
  );

  document.body.classList.toggle(
    "dark-theme",
    settings.theme === "Dark"
  );

  alert("Settings saved successfully!");
};
  useState(() => {
  const saved = localStorage.getItem("firstcheckSettings");

  if (saved) {
    const parsed = JSON.parse(saved);
    document.body.classList.toggle(
      "dark-theme",
      parsed.theme === "Dark"
    );
  }
});

  return (
    <div className="settings-page">
      <div className="eyebrow">PREFERENCES</div>
      <h1>Settings</h1>
      <p className="settings-subtitle">
        Manage your account and application preferences.
      </p>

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
            value={settings.name}
            onChange={(e) => updateSetting("name", e.target.value)}
          />

          <label>Email Address</label>
          <input
            type="email"
            value={settings.email}
            onChange={(e) => updateSetting("email", e.target.value)}
          />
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
            checked={settings.notifications}
            onChange={(e) =>
              updateSetting("notifications", e.target.checked)
            }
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
          <Lock />
          <div>
            <h2>Security</h2>
            <p>Manage your account security.</p>
          </div>
        </div>

        <p className="settings-security-note">
          Password management will be available after backend integration.
        </p>
      </div>

      <button className="settings-save-button" onClick={handleSave}>
        <Save size={18} /> Save Changes
      </button>
    </div>
  );
}
