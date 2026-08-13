import React from "react";

import {
  Link,
  useNavigate,
} from "react-router-dom";

function Profile() {
  const navigate = useNavigate();

  const token =
    localStorage.getItem("token");

  const user = JSON.parse(
    localStorage.getItem("user") || "null"
  );

  if (!token || !user) {
    return (
      <main className="auth-page">

        <div className="auth-card">

          <div className="auth-icon">
            🔐
          </div>

          <h1>
            Login Required
          </h1>

          <p className="auth-subtitle">
            Please login to view your profile.
          </p>

          <Link
            to="/login"
            className="primary-button full-width"
          >
            Login
          </Link>

        </div>

      </main>
    );
  }

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/login");
    window.location.reload();
  };

  const name =
    user.name || "User";

  const email =
    user.email || "";

  return (
    <main className="profile-page">

      <div className="profile-cover"></div>

      <div className="profile-card">

        <div className="profile-avatar-large">
          {name
            .charAt(0)
            .toUpperCase()}
        </div>

        <h1>
          {name}
        </h1>

        <p className="profile-email">
          {email}
        </p>

        <div className="profile-details">

          <div>
            <span>
              Full Name
            </span>

            <strong>
              {name}
            </strong>
          </div>

          <div>
            <span>
              Email
            </span>

            <strong>
              {email}
            </strong>
          </div>

          <div>
            <span>
              Account Type
            </span>

            <strong>
              {user.role || "User"}
            </strong>
          </div>

        </div>

        <div className="profile-actions">

          <Link
            to="/"
            className="secondary-button"
          >
            Back Home
          </Link>

          <button
            className="danger-button"
            onClick={logout}
          >
            Logout
          </button>

        </div>

      </div>

    </main>
  );
}

export default Profile;