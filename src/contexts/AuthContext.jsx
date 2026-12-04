import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { authService, SESSION_STORAGE_KEY } from '../services/authService';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => authService.getSession());

  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key === SESSION_STORAGE_KEY || event.key === null) {
        setSession(authService.getSession());
      }
    };

    const handleUnauthorized = () => {
      authService.logout();
      setSession(null);
    };

    window.addEventListener('storage', handleStorage);
    window.addEventListener('mesaplus:unauthorized', handleUnauthorized);

    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('mesaplus:unauthorized', handleUnauthorized);
    };
  }, []);

  const login = useCallback(async (credentials) => {
    const nextSession = await authService.login(credentials);
    setSession(nextSession);
    return nextSession;
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();
    setSession(null);
  }, []);

  const updateUser = useCallback((nextUser) => {
    const updatedSession = authService.updateSessionUser(nextUser);
    setSession(updatedSession);
    return updatedSession;
  }, []);

  const value = useMemo(() => {
    const user = session?.user ?? null;
    const token = session?.token ?? null;
    const role = user?.tipo ?? null;
    const isAuthenticated = Boolean(token && user);

    return {
      user,
      token,
      role,
      isAuthenticated,
      login,
      logout,
      updateUser,
    };
  }, [session, login, logout, updateUser]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
