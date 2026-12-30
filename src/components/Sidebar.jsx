import { NavLink, useNavigate } from 'react-router-dom';
import { FaChartPie, FaListUl, FaTags, FaHome } from 'react-icons/fa';
import { DollarSign, Sun, Moon, PiggyBank, Target, LogOut, User, Menu, X } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useState, useEffect } from 'react';
import './Sidebar.css';

const links = [
  { to: '/', label: 'Dashboard', icon: <FaHome /> },
  { to: '/transactions', label: 'Transactions', icon: <FaListUl /> },
  { to: '/budgets', label: 'Budgets', icon: <PiggyBank size={16} /> },
  { to: '/targets', label: 'Targets', icon: <Target size={16} /> },
  { to: '/categories', label: 'Categories', icon: <FaTags /> },
  { to: '/analytics', label: 'Analytics', icon: <FaChartPie /> },
  { to: '/profile', label: 'Profile', icon: <User size={16} /> },
];

export default function Sidebar() {
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  // Close mobile sidebar on route change
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 768) setMobileOpen(false);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      {/* Mobile hamburger */}
      <button className="sidebar-hamburger" onClick={() => setMobileOpen(!mobileOpen)}>
        {mobileOpen ? <X size={22} /> : <Menu size={22} />}
      </button>

      {/* Mobile overlay */}
      {mobileOpen && <div className="sidebar-overlay" onClick={() => setMobileOpen(false)} />}

      <aside className={`sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
        <div className="sidebar-brand">
          <span className="brand-icon"><DollarSign size={24} /></span>
          {!collapsed && <span className="brand-text">Spendly</span>}
        </div>

        <button
          className="sidebar-collapse-btn"
          onClick={() => setCollapsed(!collapsed)}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <FaHome size={14} /> : <X size={14} />}
        </button>

        <nav className="sidebar-nav">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/'}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              onClick={() => setMobileOpen(false)}
              title={collapsed ? l.label : undefined}
            >
              <span className="sidebar-icon">{l.icon}</span>
              {!collapsed && <span className="sidebar-label">{l.label}</span>}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          {user && !collapsed && (
            <div className="sidebar-user">
              <div className="user-avatar">{user.name?.charAt(0)?.toUpperCase() || '?'}</div>
              <div className="user-info">
                <span className="user-name">{user.name}</span>
                <span className="user-email">{user.email}</span>
              </div>
            </div>
          )}
          <button className="theme-toggle" onClick={toggleTheme} title="Toggle theme">
            {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
            {!collapsed && <span>{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>}
          </button>
          {user && (
            <button className="logout-btn" onClick={handleLogout} title="Sign out">
              <LogOut size={16} />
              {!collapsed && <span>Sign Out</span>}
            </button>
          )}
          {!collapsed && (
            <div className="sidebar-footer">
              <p>Spendly v1.0</p>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
