import { Bell, ChevronDown } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import ThemeToggle from './ThemeToggle.jsx';

export default function Topbar({ title, subtitle, user, initial, admin = false, children }) {
  const { user: authUser } = useAuth();
  const displayUser = user === undefined ? authUser?.name : user;
  const displayInitial = initial || (displayUser ? displayUser.trim().charAt(0).toUpperCase() : 'U');

  return (
    <header className="topbar">
      <div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      <div className="topbar-right">
        {children}
        <ThemeToggle />
        {(displayUser || admin) && <Bell size={20} color="var(--muted)" />}
        {displayUser && (
          <div className="avatar">
            <span className="dot">{displayInitial}</span>
            {displayUser}
            {admin && <ChevronDown size={14} />}
          </div>
        )}
      </div>
    </header>
  );
}
