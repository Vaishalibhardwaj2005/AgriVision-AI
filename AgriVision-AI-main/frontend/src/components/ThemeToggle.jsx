import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../context/ThemeContext.jsx';

export default function ThemeToggle({ compact = false }) {
  const { isBlack, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      className="btn btn-ghost btn-sm theme-toggle"
      onClick={toggleTheme}
      title={isBlack ? 'Switch to Light Theme' : 'Switch to Black Theme'}
      aria-label={isBlack ? 'Switch to Light Theme' : 'Switch to Black Theme'}
    >
      {isBlack ? <Sun size={15} /> : <Moon size={15} />}
      {!compact && <span>{isBlack ? 'Light' : 'Black Theme'}</span>}
    </button>
  );
}
