import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import * as authService from "../services/authService";
import { getProfile } from "../services/profileService";
import { AUTH_EXPIRED_EVENT, USER_KEY, tokenStorage } from "../services/api";

const AuthContext = createContext(null);

function readStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const hasToken = Boolean(tokenStorage.get());
  const [user, setUser] = useState(() => (hasToken ? readStoredUser() : null));
  // Only block rendering when we have a token but nothing to show yet
  const [ready, setReady] = useState(() => !hasToken || Boolean(readStoredUser()));
  const [sessionExpired, setSessionExpired] = useState(false);

  const saveUser = useCallback((u) => {
    localStorage.setItem(USER_KEY, JSON.stringify(u));
    setUser(u);
  }, []);

  const login = useCallback(
    async (credentials) => {
      const data = await authService.login(credentials);
      tokenStorage.set(data.token);
      saveUser(data.user);
      setSessionExpired(false);
      return data.user;
    },
    [saveUser]
  );

  const register = useCallback((payload) => authService.register(payload), []);

  const logout = useCallback(() => {
    tokenStorage.clear();
    setUser(null);
    setSessionExpired(false);
  }, []);

  // Fired by the axios interceptor when the backend rejects the token
  useEffect(() => {
    const onExpired = () => {
      setUser(null);
      setSessionExpired(true);
    };
    window.addEventListener(AUTH_EXPIRED_EVENT, onExpired);
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, onExpired);
  }, []);

  // On first load, confirm the stored token is still valid (GET /api/profile)
  useEffect(() => {
    if (!tokenStorage.get()) return;
    let cancelled = false;
    getProfile()
      .then((profile) => {
        if (!cancelled) saveUser(profile);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, [saveUser]);

  const value = useMemo(
    () => ({
      user,
      ready,
      sessionExpired,
      isAuthenticated: Boolean(user),
      login,
      register,
      logout,
    }),
    [user, ready, sessionExpired, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
