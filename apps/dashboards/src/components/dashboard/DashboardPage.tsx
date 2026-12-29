"use client";

import { PageTitle } from "@/components/common/PageTitle";
import { PageBody } from "@/components/layout/PageBody";
import { useApp } from "@/context/AppContext";
import { useAuth } from "@/context/AuthContext";

export function DashboardPage() {
  const { translate } = useApp();
  const { user, company } = useAuth();
  return (
    <PageBody>
      <section className="panel">
        <PageTitle>{translate("dashboard.title")}</PageTitle>
        <p>{translate("dashboard.welcome", { name: user?.name || "" })}</p>
        <p>{translate("dashboard.company", { code: company?.code || "" })}</p>
      </section>
    </PageBody>
  );
}
