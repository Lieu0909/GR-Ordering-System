"use client";

import type { ReactNode } from "react";
import type { Permission } from "@/api/auth";
import { PageBody } from "@/components/layout/PageBody";
import { useApp } from "@/context/AppContext";
import { useAuth } from "@/context/AuthContext";

export function RequirePermission({
  permission,
  children,
}: {
  permission: Permission;
  children: ReactNode;
}) {
  const { hasPermission } = useAuth();
  const { translate } = useApp();
  if (!hasPermission(permission)) {
    return (
      <PageBody>
        <section className="panel">
          <p>{translate("access.denied")}</p>
        </section>
      </PageBody>
    );
  }
  return <>{children}</>;
}
