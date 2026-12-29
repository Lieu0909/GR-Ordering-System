"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { loginShop } from "@/api/auth";
import { markDemoLogin } from "@/utils/demoSession";
import { ButtonPrimary } from "@/components/buttons/ButtonPrimary";
import { FIELD_CLASS, FIELD_LABEL_CLASS } from "@/styles/formStyles";
import { useAuth } from "@/context/AuthContext";
import { t } from "@/utils/i18n";

export function LoginPage() {
  const router = useRouter();
  const { refresh } = useAuth();
  const [companyCode, setCompanyCode] = useState("");
  const [employeeId, setEmployeeId] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const translate = (path: string) => t("zh", path);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const session = await loginShop({ company_code: companyCode, employee_id: employeeId, password });
      if (session.user?.is_demo) markDemoLogin();
      await refresh();
      router.replace(session.must_change_password ? "/change-password" : "/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-screen">
      <form className="panel auth-card" onSubmit={(event) => void onSubmit(event)}>
        <h1>{translate("auth.loginTitle")}</h1>
        <p>{translate("auth.loginHint")}</p>
        <label className={FIELD_LABEL_CLASS}>
          {translate("auth.companyCode")}
          <input className={FIELD_CLASS} value={companyCode} onChange={(event) => setCompanyCode(event.target.value)} />
        </label>
        <label className={FIELD_LABEL_CLASS}>
          {translate("auth.employeeId")}
          <input className={FIELD_CLASS} value={employeeId} onChange={(event) => setEmployeeId(event.target.value)} />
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
        <p className="auth-note">{translate("auth.noSignup")}</p>
      </form>
    </div>
  );
}
