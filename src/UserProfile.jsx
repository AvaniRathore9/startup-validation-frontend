import "./UserProfile.css";
import { useEffect, useState } from "react";
import { User, Camera, Save } from "lucide-react";
import { api } from "./api/client.js";

export default function UserProfile({ onUserUpdated }) {
  const [profile, setProfile] = useState({
    fullName: "",
    email: "",
    phone: "",
    role: "USER",
    bio: "",
    profilePhoto: "",
  });
  const [savedProfile, setSavedProfile] = useState(null);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .getProfile()
      .then((res) => {
        if (res?.user) {
          setProfile(res.user);
          setSavedProfile(res.user);
        }
      })
      .catch((err) => setError(err.message || "Could not load profile."))
      .finally(() => setLoading(false));
  }, []);

  const updateProfile = (field, value) => {
    setProfile((prev) => ({ ...prev, [field]: value }));
  };

  const handlePhoto = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please select an image file.");
      return;
    }
    if (file.size > 1024 * 1024) {
      setError("Please select an image smaller than 1 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => updateProfile("profilePhoto", reader.result);
    reader.readAsDataURL(file);
  };

  const saveProfile = async () => {
    setError("");
    setMsg("");
    try {
      const res = await api.updateProfile({
        fullName: profile.fullName,
        phone: profile.phone,
        bio: profile.bio,
        profilePhoto: profile.profilePhoto,
      });
      if (res?.user) {
        setProfile(res.user);
        setSavedProfile(res.user);
        if (onUserUpdated) onUserUpdated(res.user);
      }
      setEditing(false);
      setMsg("Profile saved to database.");
    } catch (err) {
      setError(err.message || "Failed to save profile.");
    }
  };

  if (loading) {
    return (
      <div className="profile-page">
        <h1>My Profile</h1>
        <p>Loading profile...</p>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className="profile-header">
        <div>
          <h1>My Profile</h1>
          <p>Manage your personal information</p>
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          {editing && (
            <button
              type="button"
              className="report-view-button"
              onClick={() => {
                if (savedProfile) setProfile(savedProfile);
                setError("");
                setMsg("");
                setEditing(false);
              }}
            >
              Cancel
            </button>
          )}
          <button
            className="profile-edit-btn"
            onClick={() => {
              if (editing) {
                saveProfile();
              } else {
                setSavedProfile(profile);
                setEditing(true);
              }
            }}
          >
            {editing ? (
              <>
                <Save size={16} /> Save Profile
              </>
            ) : (
              "Edit Profile"
            )}
          </button>
        </div>
      </div>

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

      <div className="profile-card">
        <div className="profile-avatar">
          {profile.profilePhoto ? (
            <img src={profile.profilePhoto} alt="Profile" />
          ) : (
            <User size={48} />
          )}
        </div>

        {editing && (
          <label className="photo-upload">
            <Camera size={16} /> Change Profile Photo
            <input type="file" accept="image/*" onChange={handlePhoto} hidden />
          </label>
        )}

        <h2>{profile.fullName || "Founder"}</h2>
        <p>{profile.role || "USER"}</p>

        <div className="profile-form">
          <label>Full Name</label>
          <input
            value={profile.fullName || ""}
            disabled={!editing}
            onChange={(e) => updateProfile("fullName", e.target.value)}
          />

          <label>Email Address</label>
          <input type="email" value={profile.email || ""} disabled />

          <label>Phone Number</label>
          <input
            value={profile.phone || ""}
            disabled={!editing}
            placeholder="Enter phone number"
            onChange={(e) => updateProfile("phone", e.target.value)}
          />

          <label>About Me</label>
          <textarea
            value={profile.bio || ""}
            disabled={!editing}
            placeholder="Write something about yourself..."
            onChange={(e) => updateProfile("bio", e.target.value)}
          />
        </div>
      </div>
    </div>
  );
}
