"use client";

import { useHealth } from "@/hooks/useHealth";
import { t, type Locale } from "@/utils/i18n";

export function HealthStatus({ locale = "zh" }: { locale?: Locale }) {
  const { loading, data, error } = useHealth();

  return (
    <section className="card">
      <h2>{t(locale, "home.health")}</h2>
      {loading ? <p className="muted">{t(locale, "home.checking")}</p> : null}
      {!loading && data ? (
        <p className="status-ok">
          {t(locale, "home.healthOk")} · {data.shop_name}
        </p>
      ) : null}
      {!loading && error ? (
        <p className="status-down">
          {t(locale, "home.healthDown")}: {error}
        </p>
      ) : null}
    </section>
  );
}
