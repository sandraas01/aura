import React, { useContext, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../Components/AuthContext';
import { ThemeContext } from '../Components/ThemeContext';
import './Navbar.css';
import logo from '../assets/logo_v2.svg';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const { theme, toggleTheme } = useContext(ThemeContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const isAuthPage = location.pathname === '/login' || location.pathname === '/register';

  return (
    <nav className="navbar navbar-expand-lg">
      <div className="navbar-container">
        <Link className="navbar-brand" to="/">
          <img src={logo} alt="AuraNote Logo" className="navbar-logo" />
          AuraNote
        </Link>

        <div className="nav-controls">
          <button className="theme-toggle" onClick={toggleTheme} aria-label="Toggle Theme">
            {theme === 'light' ? '🌙' : '☀️'}
          </button>
          <button className="navbar-toggler" onClick={toggleMenu}>
            {isMenuOpen ? '✕' : '☰'}
          </button>
        </div>

        <ul className={`navbar-nav ${isMenuOpen ? 'open' : ''}`} style={{ paddingLeft: '10px' }}>
          {user ? (
            <>
              <li className="nav-item">
                <span className="nav-user">👋 Hello, {user}</span>
              </li>
              <li className="nav-item">
                <Link className="nav-link" to="/create" onClick={() => setIsMenuOpen(false)}>New Document</Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link" to="/home" onClick={() => setIsMenuOpen(false)}>Dashboard</Link>
              </li>
              <li className="nav-item">
                <button
                  className="btn-logout"
                  onClick={() => {
                    logout();
                    navigate('/login');
                    setIsMenuOpen(false);
                  }}
                >
                  Logout
                </button>
              </li>
            </>
          ) : null}
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;
