import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { login as apiLogin, TOKEN_KEY, USER_KEY } from '../api';

const AuthContext = createContext(null);

export const ROLE_HOME_PATH = {
  learner: '/learner',
  office: '/office',
  instructor: '/instructor',
  parent: '/parent',
  owner: '/owner',
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || null);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    const handleUnauth = () => logout();
    window.addEventListener('firstgear:unauthorized', handleUnauth);
    return () => window.removeEventListener('firstgear:unauthorized', handleUnauth);
  }, [logout]);

  const signIn = useCallback(async (credentials) => {
    const result = await apiLogin(credentials);
    localStorage.setItem(TOKEN_KEY, result.token);
    localStorage.setItem(USER_KEY, JSON.stringify(result.user));
    setToken(result.token);
    setUser(result.user);
    return result.user;
  }, []);

  const value = {
    user,
    token,
    isAuthenticated: Boolean(user && token),
    signIn,
    logout,
    homePath: user ? ROLE_HOME_PATH[user.role] || '/login' : '/login',
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
