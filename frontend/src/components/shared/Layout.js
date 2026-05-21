import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Layout.css';

const icons = {
  dashboard: '⊞',
  projects: '◫',
  logout: '⇤',
  menu: '☰',
};

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const initials = user?.first_name
    ? user.first_name[0] + (user.last_name?.[0] || '')
    : user?.username?.[0]?.toUpperCase();

  return (
    <div className={`layout ${collapsed ? 'collapsed' : ''}`}>
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="logo">
            <span className="logo-icon">◈</span>
            {!collapsed && <span className="logo-text">NestBoard</span>}
          </div>
          <button className="btn-icon collapse-btn" onClick={() => setCollapsed(!collapsed)}>
            {icons.menu}
          </button>
        </div>

        <nav className="sidebar-nav">
          <NavLink to="/dashboard" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <span className="nav-icon">{icons.dashboard}</span>
            {!collapsed && <span>Dashboard</span>}
          </NavLink>
          <NavLink to="/projects" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <span className="nav-icon">{icons.projects}</span>
            {!collapsed && <span>Projects</span>}
          </NavLink>
        </nav>

        <div className="sidebar-footer">
          <div className="user-info">
            <div className="avatar">{initials}</div>
            {!collapsed && (
              <div className="user-details">
                <div className="user-name">{user?.first_name || user?.username}</div>
                <span className={`badge badge-${user?.role}`}>{user?.role}</span>
              </div>
            )}
          </div>
          <button className="btn-icon logout-btn" onClick={handleLogout} title="Logout">
            {icons.logout}
          </button>
        </div>
      </aside>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
