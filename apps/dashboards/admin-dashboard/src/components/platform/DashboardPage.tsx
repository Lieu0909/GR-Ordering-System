"use client";

import { useEffect, useState } from "react";
import { getPlatformMetrics, type PlatformMetrics } from "@/api/auth";
import { RingChart } from "@/components/platform/RingChart";
import { useAdminLocale } from "@/components/platform/AdminShell";
import { t } from "@/utils/i18n";

export function DashboardPage() {
  const locale = useAdminLocale();
  const translate = (path: string) => t(locale, path);
  const [metrics, setMetrics] = useState<PlatformMetrics | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    void getPlatformMetrics()
      .then(setMetrics)
      .catch((err) => setError(err instanceof Error ? err.message : "Unable to load metrics"));
  }, []);

  return (
    <section className="admin-page">
      <h1>{translate("nav.dashboard")}</h1>
      {error ? <p className="auth-error">{error}</p> : null}
      <div className="metric-grid">
        <article className="panel metric-card">
          <h2>{translate("nav.company")}</h2>
          {metrics ? (
            <RingChart
              active={metrics.companies.active}
              inactive={metrics.companies.inactive}
              suspended={metrics.companies.suspended}
              labels={{
                active: translate("status.active"),
                inactive: translate("status.inactive"),
                suspended: translate("status.suspended"),
              }}
            />
          ) : (
            <p>{translate("common.loading")}</p>
          )}
        </article>
        <article className="panel metric-card">
          <h2>{translate("nav.employee")}</h2>
          <p>
            {translate("metrics.thisWeek")}: <strong>{metrics?.employees.this_week ?? "—"}</strong>
          </p>
          <p>
            {translate("metrics.thisMonth")}: <strong>{metrics?.employees.this_month ?? "—"}</strong>
          </p>
        </article>
      </div>
    </section>
  );
}
