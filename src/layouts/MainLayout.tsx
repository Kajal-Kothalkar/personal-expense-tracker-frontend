import {
  LayoutDashboard,
  History,
  Target,
  Receipt,
  PiggyBank,
  Landmark,
  Settings,
  LogOut,
  Menu,
  Wallet,
} from 'lucide-react';
import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { ToastContainer } from '../components/ui/ToastContainer';
import { AppBootstrapSkeleton } from '../components/ui/AppBootstrapSkeleton';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/transactions', label: 'Transaction History', icon: History },
  { to: '/future-plans', label: 'Future Plans', icon: Target },
  { to: '/expenses', label: 'Expenses', icon: Receipt },
  { to: '/savings', label: 'Savings', icon: PiggyBank },
  { to: '/statutory', label: 'PF & ESI', icon: Landmark },
  { to: '/settings', label: 'Settings', icon: Settings },
];

function userInitials(name: string): string {
  return name
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export function MainLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout, isBootstrapping } = useApp();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="app-shell">
      <div
        className={`sidebar-backdrop ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
        aria-hidden="true"
      />
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <div className="sidebar-brand-mark" aria-hidden>
            <Wallet size={22} color="#0B1B32" strokeWidth={2.25} />
          </div>
          <div className="sidebar-brand-text">
            <span className="sidebar-brand-title">FinVault</span>
            <span className="sidebar-brand-tagline">Personal finance</span>
          </div>
        </div>
        <span className="sidebar-nav-label">Navigation</span>
        <nav className="sidebar-nav" aria-label="Main">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              <Icon size={18} strokeWidth={2} />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div className="user-chip">
            <div className="user-avatar" aria-hidden>
              {userInitials(user.name)}
            </div>
            <div className="user-chip-meta">
              <div className="user-chip-name">{user.name}</div>
              <div className="user-chip-email">{user.email}</div>
            </div>
          </div>
          <button type="button" className="btn btn-ghost btn-logout" onClick={handleLogout}>
            <LogOut size={16} />
            Log out
          </button>
        </div>
      </aside>

      <div className="main-content">
        <header className="topbar">
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open menu"
          >
            <Menu size={22} />
          </button>
          <span className="topbar-brand">FinVault</span>
          <span />
        </header>
        <main className="page-container">
          {isBootstrapping ? <AppBootstrapSkeleton /> : <Outlet />}
        </main>
      </div>
      <ToastContainer />
    </div>
  );
}