import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Activity as ActivityIcon, User as UserIcon, LogOut, Zap } from 'lucide-react';

const Navbar = ({ user, onLogout }) => {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <Zap className="text-gradient" size={28} />
        <div>
          <h1 className="text-gradient">FitPulse</h1>
          <span>AI Fitness Tracker</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        <NavLink to="/dashboard" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          <LayoutDashboard size={20} className="nav-icon" />
          Dashboard
        </NavLink>
        <NavLink to="/activities" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          <ActivityIcon size={20} className="nav-icon" />
          Activities
        </NavLink>
        <NavLink to="/profile" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          <UserIcon size={20} className="nav-icon" />
          Profile
        </NavLink>
      </nav>

      {user && (
        <div className="sidebar-footer">
          <div className="user-card glass" style={{ background: 'transparent' }}>
            <div className="user-avatar">
              {user.given_name ? user.given_name[0] : user.email ? user.email[0].toUpperCase() : 'U'}
            </div>
            <div className="user-info">
              <div className="name">{user.given_name} {user.family_name}</div>
              <div className="email">{user.email}</div>
            </div>
            <button className="logout-btn" onClick={onLogout} title="Logout">
              <LogOut size={18} />
            </button>
          </div>
        </div>
      )}
    </aside>
  );
};

export default Navbar;
