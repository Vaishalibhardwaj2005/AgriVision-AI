import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Sprout, ScanLine, History, BookOpen, Cloud, MessageSquare,
  Users, BarChart3, Settings, LogOut,
} from 'lucide-react';
import Logo from './Logo.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export const userNav = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/farms', label: 'My Farms', icon: Sprout },
  { to: '/scan', label: 'Scan Crop', icon: ScanLine },
  { to: '/history', label: 'Scan History', icon: History },
  { to: '/advisory', label: 'Advisory', icon: BookOpen },
  { to: '/weather', label: 'Weather', icon: Cloud },
  { to: '/feedback', label: 'Feedback', icon: MessageSquare },
];

export const adminNav = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/farms', label: 'Farms', icon: Sprout },
  { to: '/admin/scans', label: 'Scan Records', icon: ScanLine },
  { to: '/admin/advisories', label: 'Advisories', icon: BookOpen },
  { to: '/admin/feedback', label: 'Feedback', icon: MessageSquare },
  { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ items = userNav, activePath }) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <aside className="sidebar">
      <Logo to="/" />
      <nav className="nav">
        {items.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end
            className={() => (to === activePath ? 'active' : '')}
          >
            <Icon size={18} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
      <button type="button" className="sidebar-logout" onClick={handleLogout}>
        <LogOut size={18} />
        <span>Logout</span>
      </button>
    </aside>
  );
}
