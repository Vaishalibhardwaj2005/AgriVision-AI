import { Link, NavLink } from 'react-router-dom';
import { ChevronDown, LogOut } from 'lucide-react';
import Logo from './Logo.jsx';
import ThemeToggle from './ThemeToggle.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/features', label: 'Features' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export default function PublicNav() {
  const { user, logout } = useAuth();
  const dashboardPath = user?.role === 'admin' ? '/admin' : '/dashboard';

  return (
    <header className="nav-top">
      <Logo to="/" />
      <nav className="nav-links" aria-label="Primary navigation">
        {LINKS.map(({ to, label, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) => (isActive ? 'active' : '')}
          >
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="nav-actions">
        <ThemeToggle />
        <button type="button" className="lang">EN <ChevronDown size={14} /></button>
        {user ? (
          <>
            <Link to={dashboardPath} className="btn btn-primary btn-sm">Dashboard</Link>
            <button type="button" className="btn btn-ghost btn-sm" onClick={logout}>
              <LogOut size={14} /> Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="btn btn-ghost btn-sm">Login</Link>
            <Link to="/signup" className="btn btn-primary btn-sm">Sign Up</Link>
          </>
        )}
      </div>
    </header>
  );
}
