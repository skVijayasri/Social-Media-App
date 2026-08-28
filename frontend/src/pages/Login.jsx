import React, {
  useState,
} from "react";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import axios from "axios";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] =
    useState("");

  const [password, setPassword] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email || !password) {
      alert(
        "Please enter email and password."
      );
      return;
    }

    try {
      setLoading(true);

      const response =
        await axios.post(
          "https://social-media-app-0rlk.onrender.com/api/auth/login",
          {
            email,
            password,
          }
        );

      const data = response.data;

      const token =
        data.token ||
        data.accessToken;

      const user =
        data.user ||
        data.data?.user;

      if (!token) {
        alert(
          "Login successful but token was not received."
        );
        return;
      }

      localStorage.setItem(
        "token",
        token
      );

      if (user) {
        localStorage.setItem(
          "user",
          JSON.stringify(user)
        );
      }

      navigate("/");
      window.location.reload();

    } catch (error) {
      console.error(error);

      alert(
        error.response?.data?.message ||
          "Invalid email or password."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">

      <div className="auth-card">

        <div className="auth-icon">
          👋
        </div>

        <h1>
          Welcome Back
        </h1>

        <p className="auth-subtitle">
          Login to continue to SocialConnect
        </p>

        <form
          onSubmit={handleSubmit}
          className="auth-form"
        >

          <label>
            Email
          </label>

          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) =>
              setEmail(e.target.value)
            }
          />

          <label>
            Password
          </label>

          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) =>
              setPassword(e.target.value)
            }
          />

          <button
            type="submit"
            className="primary-button full-width"
            disabled={loading}
          >
            {loading
              ? "Logging in..."
              : "Login"}
          </button>

        </form>

        <p className="auth-footer">
          Don't have an account?{" "}
          <Link to="/register">
            Create Account
          </Link>
        </p>

      </div>

    </main>
  );
}

export default Login;