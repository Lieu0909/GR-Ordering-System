"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { ROUTES } from "@/constants";
import { useAuth } from "@/context/AuthContext";

const PUBLIC_PATHS = new Set<string>([ROUTES.login, ROUTES.platformLogin]);

export function AuthGate({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { ready, user, mustChangePassword } = useAuth();
  const isPlatform = pathname.startsWith("/platform");
  const isPublic = PUBLIC_PATHS.has(pathname) || isPlatform;

  useEffect(() => {
    if (!ready || isPlatform) return;
    if (!user && pathname !== ROUTES.login) {
      router.replace(ROUTES.login);
      return;
    }
    if (user && mustChangePassword && pathname !== ROUTES.changePassword) {
      router.replace(ROUTES.changePassword);
      return;
    }
    if (user && !mustChangePassword && (pathname === ROUTES.login || pathname === ROUTES.changePassword)) {
      router.replace(ROUTES.dashboard);
    }
  }, [ready, user, mustChangePassword, pathname, router, isPlatform]);

  if (!ready && !isPublic) {
    return <div className="auth-screen">Loading…</div>;
  }

  if (isPlatform || pathname === ROUTES.login || pathname === ROUTES.changePassword) {
    return <>{children}</>;
  }

  if (!user) {
    return <div className="auth-screen">Loading…</div>;
  }

  return <AppShell>{children}</AppShell>;
}
