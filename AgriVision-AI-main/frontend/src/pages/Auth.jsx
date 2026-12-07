import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ArrowLeft, LogIn, UserPlus } from 'lucide-react';
import Logo from '../components/Logo.jsx';
import ThemeToggle from '../components/ThemeToggle.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const INITIAL_FORM = {
  name: '',
  email: '',
  phone: '',
  preferredLanguage: 'en',
  password: '',
  confirmPassword: '',
};

const LANGUAGES = [
  { value: 'en', label: 'English (EN)' },
  { value: 'hi', label: 'Hindi (HI)' },
  { value: 'mr', label: 'Marathi (MR)' },
  { value: 'ta', label: 'Tamil (TA)' },
  { value: 'te', label: 'Telugu (TE)' },
];

export default function Auth({ mode = 'login' }) {
  const isSignup = mode === 'signup';
  const navigate = useNavigate();
  const location = useLocation();
  const { user, loading: sessionLoading, login, register } = useAuth();

  const [form, setForm] = useState(INITIAL_FORM);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState([]);

  useEffect(() => {
    setError('');
    setFieldErrors([]);
  }, [mode]);

  useEffect(() => {
    if (!sessionLoading && user) {
      const target = location.state?.from?.pathname || (user.role === 'admin' ? '/admin' : '/dashboard');
      navigate(target, { replace: true });
    }
  }, [user, sessionLoading, navigate, location.state]);

  const updateField = (key) => (e) => {
    setForm((prev) => ({ ...prev, [key]: e.target.value }));
  };

  const validateClient = () => {
    if (!form.email.trim()) return 'Please enter your email address.';
    if (!form.password) return 'Please enter your password.';
    if (!isSignup) return '';

    if (form.name.trim().length < 2) return 'Full name must be at least 2 characters.';
    if (form.password.length < 8) return 'Password must be at least 8 characters.';
    if (!/[A-Za-z]/.test(form.password) || !/\d/.test(form.password)) {
      return 'Password must contain at least one letter and one number.';
    }
    if (form.password !== form.confirmPassword) return 'Passwords do not match.';
    if (form.phone.trim() && !/^\+?[0-9\s-]{7,15}$/.test(form.phone.trim())) {
      return 'Enter a valid phone number (7 to 15 digits).';
    }
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setFieldErrors([]);

    const clientError = validateClient();
    if (clientError) {
      setError(clientError);
      return;
    }

    setSubmitting(true);
    try {
      const loggedInUser = isSignup
        ? await register({
            name: form.name.trim(),
            email: form.email.trim(),
            password: form.password,
            phone: form.phone.trim(),
            preferredLanguage: form.preferredLanguage,
          })
        : await login({
            email: form.email.trim(),
            password: form.password,
          });

      const fromPath = location.state?.from?.pathname;
      const defaultPath = loggedInUser?.role === 'admin' ? '/admin' : '/dashboard';
      navigate(fromPath || defaultPath, { replace: true });
    } catch (err) {
      setError(err.message || 'Authentication failed. Please try again.');
      setFieldErrors(Array.isArray(err.errors) ? err.errors : []);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <header className="nav-top">
        <Logo to="/" />
        <div className="nav-actions">
          <ThemeToggle />
          <Link to="/" className="btn btn-ghost btn-sm">
            <ArrowLeft size={14} /> Back to Home
          </Link>
        </div>
      </header>

      <div className="auth-wrap">
        <div className="card auth-card">
          <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
            <Link to="/login" className={!isSignup ? 'active' : ''}>Login</Link>
            <Link to="/signup" className={isSignup ? 'active' : ''}>Sign Up</Link>
          </div>

          <div className="auth-head">
            <h1>{isSignup ? 'Create your account' : 'Welcome back'}</h1>
            <p>
              {isSignup
                ? 'Start monitoring crop health and detecting leaf diseases with AI.'
                : 'Sign in to access your farms, crop scans, and advisories.'}
            </p>
          </div>

          {error && (
            <div className="auth-alert" role="alert">
              <strong>{error}</strong>
              {fieldErrors.length > 0 && (
                <ul>
                  {fieldErrors.map((fe, idx) => (
                    <li key={`${fe.field || 'err'}-${idx}`}>
                      {fe.field ? `${fe.field}: ` : ''}{fe.message}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            {isSignup && (
              <div className="field">
                <label htmlFor="auth-name">Full Name</label>
                <input
                  id="auth-name"
                  className="input"
                  type="text"
                  placeholder="vaishali Bhardwaj"
                  autoComplete="name"
                  value={form.name}
                  onChange={updateField('name')}
                  required
                />
              </div>
            )}

            <div className="field">
              <label htmlFor="auth-email">Email Address</label>
              <input
                id="auth-email"
                className="input"
                type="email"
                placeholder="vaishalibhardwaj@gmail.com"
                autoComplete="email"
                value={form.email}
                onChange={updateField('email')}
                required
              />
            </div>

            {isSignup && (
              <div className="auth-row-2">
                <div className="field">
                  <label htmlFor="auth-phone">Phone (optional)</label>
                  <input
                    id="auth-phone"
                    className="input"
                    type="tel"
                    placeholder="+91 9354081659"
                    autoComplete="tel"
                    value={form.phone}
                    onChange={updateField('phone')}
                  />
                </div>
                <div className="field">
                  <label htmlFor="auth-lang">Preferred Language</label>
                  <select
                    id="auth-lang"
                    className="select"
                    value={form.preferredLanguage}
                    onChange={updateField('preferredLanguage')}
                  >
                    {LANGUAGES.map((lang) => (
                      <option key={lang.value} value={lang.value}>{lang.label}</option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            <div className="field">
              <label htmlFor="auth-password">Password</label>
              <div className="pw-wrap">
                <input
                  id="auth-password"
                  className="input"
                  type={showPassword ? 'text' : 'password'}
                  placeholder={isSignup ? 'At least 8 chars with letter & number' : 'Enter your password'}
                  autoComplete={isSignup ? 'new-password' : 'current-password'}
                  value={form.password}
                  onChange={updateField('password')}
                  required
                />
                <button
                  type="button"
                  className="pw-toggle"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {isSignup && (
              <div className="field">
                <label htmlFor="auth-confirm">Confirm Password</label>
                <input
                  id="auth-confirm"
                  className="input"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Re-enter your password"
                  autoComplete="new-password"
                  value={form.confirmPassword}
                  onChange={updateField('confirmPassword')}
                  required
                />
              </div>
            )}

            <button className="btn btn-primary btn-block" type="submit" disabled={submitting}>
              {isSignup ? <UserPlus size={16} /> : <LogIn size={16} />}
              {submitting ? (isSignup ? 'Creating account...' : 'Signing in...') : (isSignup ? 'Sign Up' : 'Login')}
            </button>
          </form>

          <p className="auth-switch">
            {isSignup ? 'Already have an account? ' : "Don't have an account? "}
            <Link to={isSignup ? '/login' : '/signup'}>
              {isSignup ? 'Login' : 'Sign Up'}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
