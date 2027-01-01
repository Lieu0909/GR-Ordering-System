"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { ROUTES } from "@/constants";
import { useAuth } from "@/context/AuthContext";
import { landingPath } from "@/utils/landing";
import { loginPathWithExpiry } from "@/utils/sessionExpiry";

const PUBLIC_PATHS = new Set<string>([ROUTES.login]);

export function AuthGate({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { ready, user, mustChangePassword, sessionExpired } = useAuth();
  const isPublic = PUBLIC_PATHS.has(pathname);

  useEffect(() => {
    if (!ready) return;
    if (!user && pathname !== ROUTES.login) {
      router.replace(sessionExpired ? loginPathWithExpiry(ROUTES.login) : ROUTES.login);
      return;
    }
    if (user && mustChangePassword && pathname !== ROUTES.changePassword) {
      router.replace(ROUTES.changePassword);
      return;
    }
    if (user && !mustChangePassword && (pathname === ROUTES.login || pathname === ROUTES.changePassword)) {
      router.replace(landingPath(user.permissions));
    }
  }, [ready, user, mustChangePassword, pathname, router, sessionExpired]);

  if (!ready && !isPublic) {
    return <div className="auth-screen">Loading…</div>;
  }

  if (pathname === ROUTES.login || pathname === ROUTES.changePassword) {
    return <>{children}</>;
  }

  if (!user) {
    return <div className="auth-screen">Loading…</div>;
  }

  return <AppShell>{children}</AppShell>;
}
