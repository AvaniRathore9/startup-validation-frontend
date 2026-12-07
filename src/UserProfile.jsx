
import "./UserProfile.css";
import { useState } from "react";
import { User, Camera, Save } from "lucide-react";

const defaultProfile = {
  name: "FirstCheck User",
  email: "user@example.com",
  phone: "",
  role: "User",
  bio: "",
  photo: ""
};

export default function UserProfile() {
  const [profile, setProfile] = useState(() => {
    try {
      const saved = localStorage.getItem("firstcheckProfile");
      return saved
        ? { ...defaultProfile, ...JSON.parse(saved) }
        : defaultProfile;
    } catch {
      return defaultProfile;
    }
  });

  const [editing, setEditing] = useState(false);

  const updateProfile = (field, value) => {
    setProfile((previous) => ({
      ...previous,
      [field]: value
    }));
  };

  const handlePhoto = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image file.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert("Please select an image smaller than 2 MB.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      updateProfile("photo", reader.result);
    };

    reader.readAsDataURL(file);
  };

  const saveProfile = () => {
    try {
      localStorage.setItem(
        "firstcheckProfile",
        JSON.stringify(profile)
      );

      setEditing(false);
      alert("Profile saved successfully!");
    } catch {
      alert("Unable to save. Please try a smaller photo.");
    }
  };

  return (
    <div className="profile-page">
      <div className="profile-header">
        <div>
          <h1>My Profile</h1>
          <p>Manage your personal information</p>
        </div>

        <button
          className="profile-edit-btn"
          onClick={() =>
            editing ? saveProfile() : setEditing(true)
          }
        >
          {editing ? <><Save size={16} /> Save Profile</> : "Edit Profile"}
        </button>
      </div>

      <div className="profile-card">
        <div className="profile-avatar">
          {profile.photo ? (
            <img src={profile.photo} alt="Profile" />
          ) : (
            <User size={48} />
          )}
        </div>

        {editing && (
          <label className="photo-upload">
            <Camera size={16} /> Change Profile Photo
            <input
              type="file"
              accept="image/*"
              onChange={handlePhoto}
              hidden
            />
          </label>
        )}

        <h2>{profile.name}</h2>
        <p>{profile.role}</p>

        <div className="profile-form">
          <label>Full Name</label>
          <input
            value={profile.name}
            disabled={!editing}
            onChange={(e) =>
              updateProfile("name", e.target.value)
            }
          />

          <label>Email Address</label>
          <input
            type="email"
            value={profile.email}
            disabled={!editing}
            onChange={(e) =>
              updateProfile("email", e.target.value)
            }
          />

          <label>Phone Number</label>
          <input
            value={profile.phone}
            disabled={!editing}
            placeholder="Enter phone number"
            onChange={(e) =>
              updateProfile("phone", e.target.value)
            }
          />

          <label>About Me</label>
          <textarea
            value={profile.bio}
            disabled={!editing}
            placeholder="Write something about yourself..."
            onChange={(e) =>
              updateProfile("bio", e.target.value)
            }
          />
        </div>
      </div>
    </div>
  );
}
