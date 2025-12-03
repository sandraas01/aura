import React, { useState, useContext } from "react";
import axios from "../Components/axiosInstance";
import { useNavigate, Link } from "react-router-dom";
import { AuthContext } from "../Components/AuthContext";
import './Login.css'; // Reuse styles

const Register = () => {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post("/auth/register", form);

      sessionStorage.setItem("token", res.data.token);
      sessionStorage.setItem("userId", res.data.user._id);
      sessionStorage.setItem("username", res.data.user.username);

      login(res.data.user.username, res.data.token);
      navigate("/");
    } catch (err) {
      console.error("Registration error:", err);
      alert(err.response?.data?.message || "Registration failed. Please try again.");
    }
  };

  return (
    <div className="auth-page">
      {/* Left Side */}
      <div className="auth-left">
        <h1 className="auth-brand">AuraNote</h1>
        <p className="auth-tagline">
          Join the future of documentation. <br />
          Start your journey with us today.
        </p>
      </div>

      {/* Right Side */}
      <div className="auth-right">
        <div className="auth-container">
          <h2 className="auth-title">Create Account</h2>
          <p className="auth-subtitle">Get started with your free account</p>

          <form className="auth-form" onSubmit={handleRegister}>
            <input
              className="input"
              placeholder="Full Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
            <input
              className="input"
              placeholder="Email Address"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
            <input
              className="input"
              placeholder="Password"
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />
            <button type="submit" className="btn">
              Create Account
            </button>
          </form>
          <div className="auth-footer">
            <p>Already have an account? <Link to="/login" className="auth-link">Sign in</Link></p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
