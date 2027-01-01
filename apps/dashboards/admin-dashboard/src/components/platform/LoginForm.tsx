"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { loginPlatform } from "@/api/auth";
import { ButtonPrimary } from "@/components/buttons/ButtonPrimary";
import { FIELD_CLASS, FIELD_LABEL_CLASS } from "@/styles/formStyles";
import { t } from "@/utils/i18n";
import { SESSION_EXPIRED_EVENT, hasSessionExpiredReason } from "@/utils/sessionExpiry";

export function LoginForm() {
  const router = useRouter();
  const translate = (path: string) => t("en", path);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    document.documentElement.lang = "en";
    function showExpired(event?: Event) {
      const code = event && "detail" in event ? (event as CustomEvent<{ code?: string }>).detail?.code : undefined;
      if (code === "SESSION_EXPIRED" || hasSessionExpiredReason(window.location.search)) {
        setError(t("en", "auth.sessionExpired"));
      }
    }
    showExpired();
    window.addEventListener(SESSION_EXPIRED_EVENT, showExpired);
    window.addEventListener("popstate", showExpired);
    return () => {
      window.removeEventListener(SESSION_EXPIRED_EVENT, showExpired);
      window.removeEventListener("popstate", showExpired);
    };
  }, []);

  async function onLogin(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      await loginPlatform({ username, password });
      router.replace("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-screen">
      <form className="panel auth-card" onSubmit={(event) => void onLogin(event)}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="auth-logo" src="/admin/gdigital-pos-logo.png" alt="GDigital POS System" />
        <label className={FIELD_LABEL_CLASS}>
          {translate("platform.username")}
          <input className={FIELD_CLASS} value={username} onChange={(event) => setUsername(event.target.value)} />
        </label>
        <label className={FIELD_LABEL_CLASS}>
          {translate("auth.password")}
          <input
            className={FIELD_CLASS}
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </label>
        {error ? <p className="auth-error">{error}</p> : null}
        <ButtonPrimary type="submit" loading={loading}>
          {translate("auth.signIn")}
        </ButtonPrimary>
      </form>
    </div>
  );
}
