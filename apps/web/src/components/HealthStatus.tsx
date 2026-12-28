"use client";

import { useHealth } from "@/hooks/useHealth";
import { useApp } from "@/context/AppContext";

export function HealthStatus() {
  const { translate } = useApp();
  const { loading, data, error } = useHealth();

  return (
    <section className="panel">
      <h2>{translate("home.health")}</h2>
      {loading ? <p className="muted">{translate("home.checking")}</p> : null}
      {!loading && data ? (
        <p className="health-pill is-ok">
          {translate("home.healthOk")} · {data.shop_name}
        </p>
      ) : null}
      {!loading && error ? (
        <p className="health-pill is-down">
          {translate("home.healthDown")}: {error}
        </p>
      ) : null}
    </section>
  );
}
