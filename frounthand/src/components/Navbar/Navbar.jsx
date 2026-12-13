import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Rocket, Home, Wrench, GraduationCap, Layers, LogOut, User, Sparkles } from 'lucide-react';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  if (!user || location.pathname === '/login') {
    return null;
  }

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { path: '/',           label: 'Home',         icon: <Home size={18} /> },
    { path: '/builder',    label: 'Builder',      icon: <Wrench size={18} /> },
    { path: '/build-with-ai', label: 'Build with AI', icon: <Sparkles size={18} />, badge: 'AI' },
    { path: '/components', label: 'Components',   icon: <Layers size={18} /> },
    { path: '/learn',      label: 'Learn',        icon: <GraduationCap size={18} /> },
  ];

  return (
    <nav className="navbar glass">
      <div className="navbar-brand" onClick={() => navigate('/')}>
        <Rocket className="navbar-logo-icon" size={24} />
        <span className="navbar-title">Aero<span className="accent">Launch</span></span>
      </div>
      <div className="navbar-links">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link 
              key={item.path} 
              to={item.path} 
              className={`navbar-link ${isActive ? 'active' : ''}`}
            >
              {item.icon}
              <span className="navbar-link-label">{item.label}</span>
              {item.badge && <span className="nav-ai-pill">{item.badge}</span>}
            </Link>
          );
        })}
      </div>
      <div className="navbar-profile">
        <div className="profile-badge">
          <User size={14} />
          <span className="profile-name">{user.username ? (user.username.replace(/pilot/gi, '').trim() || 'Commander') : 'Commander'}</span>
          <span className="profile-xp">{user.xp} XP</span>
        </div>
        <button className="logout-btn" onClick={handleLogout} title="Log Out">
          <LogOut size={16} />
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
