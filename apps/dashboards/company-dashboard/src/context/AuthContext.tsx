"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { getShopMe, logoutShop, type Permission, type ShopCompany, type ShopUser } from "@/api/auth";
import { clearDemoSession } from "@/utils/demoSession";

type AuthContextValue = {
  ready: boolean;
  user: ShopUser | null;
  company: ShopCompany | null;
  mustChangePassword: boolean;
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

  const refresh = useCallback(async () => {
    try {
      const session = await getShopMe();
      setUser(session.user);
      setCompany(session.company);
      setMustChangePassword(Boolean(session.must_change_password || session.user.must_change_password));
    } catch {
      setUser(null);
      setCompany(null);
      setMustChangePassword(false);
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const logout = useCallback(async () => {
    await logoutShop().catch(() => undefined);
    clearDemoSession();
    setUser(null);
    setCompany(null);
    setMustChangePassword(false);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      ready,
      user,
      company,
      mustChangePassword,
      hasPermission: (permission) => Boolean(user?.permissions?.includes(permission)),
      refresh,
      logout,
    }),
    [ready, user, company, mustChangePassword, refresh, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
