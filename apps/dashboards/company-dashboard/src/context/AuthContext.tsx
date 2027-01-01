"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { getShopMe, logoutShop, type Permission, type ShopCompany, type ShopUser } from "@/api/auth";
import { clearDemoSession } from "@/utils/demoSession";
import {
  SESSION_EXPIRED_CODE,
  SESSION_EXPIRED_EVENT,
  shouldAnnounceSessionExpiry,
} from "@/utils/sessionExpiry";

type AuthContextValue = {
  ready: boolean;
  user: ShopUser | null;
  company: ShopCompany | null;
  mustChangePassword: boolean;
  sessionExpired: boolean;
  hasPermission: (permission: Permission) => boolean;
  refresh: () => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<ShopUser | null>(null);
  const [company, setCompany] = useState<ShopCompany | null>(null);
  const [mustChangePassword, setMustChangePassword] = useState(false);
  const [sessionExpired, setSessionExpired] = useState(false);

  const clearLocalAuth = useCallback((expired: boolean) => {
    clearDemoSession();
    setUser(null);
    setCompany(null);
    setMustChangePassword(false);
    setSessionExpired(expired);
  }, []);

  const refresh = useCallback(async () => {
    try {
      const session = await getShopMe();
      setUser(session.user);
      setCompany(session.company);
      setMustChangePassword(Boolean(session.must_change_password || session.user.must_change_password));
      setSessionExpired(false);
    } catch (error) {
      const code = error && typeof error === "object" && "code" in error ? String(error.code) : undefined;
      clearLocalAuth(code === SESSION_EXPIRED_CODE);
    } finally {
      setReady(true);
    }
  }, [clearLocalAuth]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    function onSessionExpired(event: Event) {
      const detail = (event as CustomEvent<{ code?: string }>).detail;
      setUser((current) => {
        const expired = shouldAnnounceSessionExpiry(detail?.code, Boolean(current));
        clearDemoSession();
        setCompany(null);
        setMustChangePassword(false);
        setSessionExpired(expired);
        return null;
      });
    }
    window.addEventListener(SESSION_EXPIRED_EVENT, onSessionExpired);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, onSessionExpired);
  }, []);

  const logout = useCallback(async () => {
    await logoutShop().catch(() => undefined);
    clearLocalAuth(false);
  }, [clearLocalAuth]);

  const value = useMemo<AuthContextValue>(
    () => ({
      ready,
      user,
      company,
      mustChangePassword,
      sessionExpired,
      hasPermission: (permission) => Boolean(user?.permissions?.includes(permission)),
      refresh,
      logout,
    }),
    [ready, user, company, mustChangePassword, sessionExpired, refresh, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
