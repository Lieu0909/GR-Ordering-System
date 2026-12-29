"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { loginPlatform } from "@/api/auth";
import { ButtonPrimary } from "@/components/buttons/ButtonPrimary";
import { FIELD_CLASS, FIELD_LABEL_CLASS } from "@/styles/formStyles";
import { t } from "@/utils/i18n";

export function LoginForm() {
  const router = useRouter();
  const translate = (path: string) => t("en", path);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    document.documentElement.lang = "en";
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
        <h1>{translate("platform.loginTitle")}</h1>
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
