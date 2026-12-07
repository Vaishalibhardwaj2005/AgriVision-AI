import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest, TOKEN_KEY } from '../lib/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || '');
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem(TOKEN_KEY)));

  const persistSession = useCallback((nextUser, nextToken) => {
    localStorage.setItem(TOKEN_KEY, nextToken);
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setToken('');
    setUser(null);
  }, []);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);

    apiRequest('/auth/me', { token })
      .then((res) => {
        if (!cancelled) setUser(res.data?.user ?? null);
      })
      .catch(() => {
        if (!cancelled) logout();
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [token, logout]);

  const login = useCallback(async ({ email, password }) => {
    const res = await apiRequest('/auth/login', {
      method: 'POST',
      body: { email, password },
    });
    persistSession(res.data.user, res.data.token);
    return res.data.user;
  }, [persistSession]);

  const register = useCallback(async ({ name, email, password, phone, preferredLanguage }) => {
    const body = { name, email, password };
    if (phone?.trim()) body.phone = phone.trim();
    if (preferredLanguage) body.preferredLanguage = preferredLanguage;

    const res = await apiRequest('/auth/register', {
      method: 'POST',
      body,
    });
    persistSession(res.data.user, res.data.token);
    return res.data.user;
  }, [persistSession]);

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
