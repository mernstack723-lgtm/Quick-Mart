
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api"
import "./UserProfile.css";

const UserProfile = () => {
  const navigate = useNavigate();

  const [profile, setProfile] = useState({
    name: "",
    email: "",
    phone: "",
    role: "",
  });

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
  });

  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showPasswordForm, setShowPasswordForm] = useState(false);

  // GET PROFILE
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await api.get("/users/profile");

        setProfile(response.data.user);
        setForm({
          name: response.data.user.name || "",
          email: response.data.user.email || "",
          phone: response.data.user.phone || "",
        });
      } catch (error) {
        setMessage(
          error.response?.data?.message || "Failed to load profile"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  // INPUT CHANGE
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // UPDATE PROFILE
  const handleUpdate = async (e) => {
    e.preventDefault();

    try {
      const response = await api.put("/users/profile", form);

      setProfile(response.data.user);
      setForm({
        name: response.data.user.name || "",
        email: response.data.user.email || "",
        phone: response.data.user.phone || "",
      });

      const storedUser = JSON.parse(
        localStorage.getItem("currentUser") || "{}"
      );

      localStorage.setItem(
        "currentUser",
        JSON.stringify({
          ...storedUser,
          ...response.data.user,
        })
      );

      setEditing(false);
      setMessage("Profile updated successfully!");
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Profile update failed"
      );
    }
  };

  // PASSWORD INPUT
  const handlePasswordChange = (e) => {
    setPasswordForm({
      ...passwordForm,
      [e.target.name]: e.target.value,
    });
  };

  // CHANGE PASSWORD
  const handleChangePassword = async (e) => {
    e.preventDefault();

    try {
      const response = await api.put(
        "/users/change-password",
        passwordForm
      );

      setMessage(response.data.message);

      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      setShowPasswordForm(false);
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Password change failed"
      );
    }
  };

  if (loading) {
    return <h2 className="profile-loading">Loading Profile...</h2>;
  }

  return (
    <div className="profile-page">
      <div className="profile-container">

        <button
          className="profile-back"
          onClick={() => navigate("/home")}
        >
          ← Back to Home
        </button>

        <div className="profile-heading">
          <div className="profile-avatar">
            {profile.name?.charAt(0)?.toUpperCase() ||
              profile.email?.charAt(0)?.toUpperCase() || "U"}
          </div>

          <div>
            <h2>My Profile</h2>
            <p>Manage your QuickMart account</p>
          </div>
        </div>

        {message && (
          <p className="profile-message">{message}</p>
        )}

        {/* PROFILE DETAILS */}
        <div className="profile-card">
          <div className="profile-card-heading">
            <h3>Personal Information</h3>

            {!editing && (
              <button
                className="edit-profile-btn"
                onClick={() => {
                  setMessage("");
                  setEditing(true);
                }}
              >
                ✏️ Edit Profile
              </button>
            )}
          </div>

          {editing ? (
            <form onSubmit={handleUpdate}>
              <label>Full Name</label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                required
              />

              <label>Email Address</label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                required
              />

              <label>Phone Number</label>
              <input
                name="phone"
                value={form.phone}
                onChange={handleChange}
                required
              />

              <div className="profile-actions">
                <button type="submit" className="save-btn">
                  Save Changes
                </button>

                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => {
                    setForm({
                      name: profile.name || "",
                      email: profile.email || "",
                      phone: profile.phone || "",
                    });
                    setEditing(false);
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <div className="profile-details">
              <div>
                <small>Full Name</small>
                <strong>{profile.name || "Not added"}</strong>
              </div>

              <div>
                <small>Email Address</small>
                <strong>{profile.email}</strong>
              </div>

              <div>
                <small>Phone Number</small>
                <strong>{profile.phone}</strong>
              </div>

              <div>
                <small>Account Role</small>
                <strong>{profile.role}</strong>
              </div>
            </div>
          )}
        </div>

        {/* PASSWORD SECTION */}
        <div className="profile-card password-card">
          <div className="profile-card-heading">
            <h3>🔒 Security & Password</h3>

            <button
              className="edit-profile-btn"
              onClick={() => {
                setMessage("");
                setShowPasswordForm(!showPasswordForm);
              }}
            >
              {showPasswordForm ? "Cancel" : "Change Password"}
            </button>
          </div>

          {showPasswordForm && (
            <form onSubmit={handleChangePassword}>
              <label>Current Password</label>
              <input
                type="password"
                name="currentPassword"
                value={passwordForm.currentPassword}
                onChange={handlePasswordChange}
                required
              />

              <label>New Password</label>
              <input
                type="password"
                name="newPassword"
                value={passwordForm.newPassword}
                onChange={handlePasswordChange}
                minLength={6}
                required
              />

              <label>Confirm New Password</label>
              <input
                type="password"
                name="confirmPassword"
                value={passwordForm.confirmPassword}
                onChange={handlePasswordChange}
                minLength={6}
                required
              />

              <button type="submit" className="save-btn">
                Update Password
              </button>
            </form>
          )}
        </div>

      </div>
    </div>
  );
};

export default UserProfile;
