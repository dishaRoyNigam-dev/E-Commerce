import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { loginApi, logoutApi, registerApi, refreshApi, meApi } from '../api/authApi';
import { setAccessToken, setOnUnauthorized } from '../api/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await refreshApi();
        setAccessToken(data.accessToken);
        setUser(data.user);
      } catch {
        setUser(null);
        setAccessToken(null);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    setOnUnauthorized(() => {
      setUser(null);
      setAccessToken(null);
    });
  }, []);

  const login = useCallback(async (email, password) => {
    const { data } = await loginApi({ email: email.trim().toLowerCase(), password });
    setAccessToken(data.accessToken);
    setUser(data.user);
    return data.user;
  }, []);

  const register = useCallback(async (name, email, password) => {
    const { data } = await registerApi({ name, email: email.trim().toLowerCase(), password });
    setAccessToken(data.accessToken);
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(async () => {
    try { await logoutApi(); } catch {
      // Clear local authentication state even if the server logout fails.
    }
    setAccessToken(null);
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const { data } = await meApi();
      setUser(data.user);
    } catch {
      // Keep the current user state if refreshing profile data fails.
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, loading, isAuthenticated: !!user, login, register, logout, refreshUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be inside AuthProvider');
  return ctx;
};