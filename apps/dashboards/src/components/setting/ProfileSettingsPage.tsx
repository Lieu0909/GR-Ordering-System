"use client";

import { FormEvent, useState } from "react";
import { updateProfile } from "@/api/auth";
import { ButtonPrimary } from "@/components/buttons/ButtonPrimary";
import { PageTitle } from "@/components/common/PageTitle";
import { PageBody } from "@/components/layout/PageBody";
import { useApp } from "@/context/AppContext";
import { useAuth } from "@/context/AuthContext";
import { FIELD_CLASS, FIELD_LABEL_CLASS } from "@/styles/formStyles";

export function ProfileSettingsPage() {
  const { translate, setNotice } = useApp();
  const { user, refresh } = useAuth();
  const [name, setName] = useState(user?.name || "");
  const [profilePic, setProfilePic] = useState(user?.profile_pic || "");
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    try {
      await updateProfile({ name, profile_pic: profilePic });
      await refresh();
      setNotice({ tone: "success", message: translate("settings.saved") });
    } catch (error) {
      setNotice({ tone: "error", message: error instanceof Error ? error.message : "Unable to save profile" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <PageBody>
      <form className="panel settings-panel" onSubmit={(event) => void onSubmit(event)}>
        <PageTitle>{translate("settings.profileTitle")}</PageTitle>
        <label className={FIELD_LABEL_CLASS}>
          {translate("settings.name")}
          <input className={FIELD_CLASS} value={name} onChange={(event) => setName(event.target.value)} />
        </label>
        <label className={FIELD_LABEL_CLASS}>
          {translate("settings.profilePic")}
          <input className={FIELD_CLASS} value={profilePic} onChange={(event) => setProfilePic(event.target.value)} />
        </label>
        <ButtonPrimary type="submit" loading={loading}>
          {translate("settings.saveProfile")}
        </ButtonPrimary>
      </form>
    </PageBody>
  );
}
