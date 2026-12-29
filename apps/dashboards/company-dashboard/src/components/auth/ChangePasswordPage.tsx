"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { changePassword } from "@/api/auth";
import { ButtonPrimary } from "@/components/buttons/ButtonPrimary";
import { FIELD_CLASS, FIELD_LABEL_CLASS } from "@/styles/formStyles";
import { useAuth } from "@/context/AuthContext";
import { t } from "@/utils/i18n";
import { landingPath } from "@/utils/landing";

export function ChangePasswordPage() {
  const router = useRouter();
  const { refresh } = useAuth();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const translate = (path: string) => t("en", path);

  useEffect(() => {
    document.documentElement.lang = "en";
  }, []);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (newPassword !== confirmPassword) {
      setError(translate("auth.mismatch"));
      return;
    }
    setLoading(true);
    setError("");
    try {
      const session = await changePassword({ current_password: currentPassword, new_password: newPassword });
      await refresh();
      router.replace(landingPath(session.user.permissions));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to change password");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-screen">
      <form className="panel auth-card" onSubmit={(event) => void onSubmit(event)}>
        <h1>{translate("auth.changeTitle")}</h1>
        <p>{translate("auth.changeHint")}</p>
        <label className={FIELD_LABEL_CLASS}>
          {translate("auth.currentPassword")}
          <input
            className={FIELD_CLASS}
            type="password"
            value={currentPassword}
            onChange={(event) => setCurrentPassword(event.target.value)}
          />
        </label>
        <label className={FIELD_LABEL_CLASS}>
          {translate("auth.newPassword")}
          <input
            className={FIELD_CLASS}
            type="password"
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
          />
        </label>
        <label className={FIELD_LABEL_CLASS}>
          {translate("auth.confirmPassword")}
          <input
            className={FIELD_CLASS}
            type="password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
          />
        </label>
        {error ? <p className="auth-error">{error}</p> : null}
        <ButtonPrimary type="submit" loading={loading}>
          {translate("auth.changePassword")}
        </ButtonPrimary>
      </form>
    </div>
  );
}
