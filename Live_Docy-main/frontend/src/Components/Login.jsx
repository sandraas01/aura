import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from '../Components/axiosInstance';
import { AuthContext } from '../Components/AuthContext';
import './Login.css';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('/auth/login', { email, password });

      sessionStorage.setItem('token', res.data.token);
      sessionStorage.setItem('userId', res.data.user._id);
      sessionStorage.setItem('username', res.data.user.username);

      login(res.data.user.username, res.data.token);
      navigate('/home');
    } catch (err) {
      alert(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div className="auth-page">
      {/* Left Side */}
      <div className="auth-left">
        <h1 className="auth-brand">AuraNote</h1>
        <p className="auth-tagline">
          Seamless collaboration for modern teams. <br />
          Create, edit, and share in real-time.
        </p>
      </div>

      {/* Right Side */}
      <div className="auth-right">
        <div className="auth-container">
          <h2 className="auth-title">Welcome Back</h2>
          <p className="auth-subtitle">Please sign in to your account</p>

          <form className="auth-form" onSubmit={handleLogin}>
            <input
              className="input"
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <input
              className="input"
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button type="submit" className="btn">
              Sign In
            </button>
          </form>
          <div className="auth-footer">
            <p>Don't have an account? <Link to="/register" className="auth-link">Sign up</Link></p>
          </div>
        </div>
      </div>
    </div>
  );
}
