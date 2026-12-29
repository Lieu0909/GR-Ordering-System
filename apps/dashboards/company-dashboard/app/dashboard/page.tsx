"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { landingPath } from "@/utils/landing";

export default function ShopDashboardPage() {
  const router = useRouter();
  const { ready, user } = useAuth();

  useEffect(() => {
    if (!ready || !user) return;
    router.replace(landingPath(user.permissions));
  }, [ready, user, router]);

  return <div className="auth-screen">Loading…</div>;
}
