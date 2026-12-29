"use client";

import { FormEvent, useState } from "react";
import { updateCompanyLogo, updateProfile } from "@/api/auth";
import { ButtonPrimary } from "@/components/buttons/ButtonPrimary";
import { ImageUploadField } from "@/components/common/ImageUploadField";
import { PageTitle } from "@/components/common/PageTitle";
import { PageBody } from "@/components/layout/PageBody";
import { useApp } from "@/context/AppContext";
import { useAuth } from "@/context/AuthContext";
import { FIELD_CLASS, FIELD_LABEL_CLASS } from "@/styles/formStyles";

export function ProfileSettingsPage() {
  const { translate, setNotice } = useApp();
  const { user, company, refresh } = useAuth();
  const [name, setName] = useState(user?.name || "");
  const [profilePic, setProfilePic] = useState(user?.profile_pic || "");
  const [logo, setLogo] = useState(company?.logo || "");
  const [loading, setLoading] = useState(false);
  const isSuperAdmin = user?.group_code === "SUPER_ADMIN";

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    try {
      await updateProfile({ name, profile_pic: profilePic });
      if (isSuperAdmin) {
        await updateCompanyLogo(logo);
      }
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
        <ImageUploadField
          label={translate("settings.profilePic")}
          value={profilePic}
          previewAlt={translate("settings.profilePic")}
          emptyLabel={translate("settings.defaultAvatar")}
          hint={translate("settings.imageHint")}
          rounded
          onChange={setProfilePic}
        />
        {isSuperAdmin ? (
          <ImageUploadField
            label={translate("settings.companyLogo")}
            value={logo}
            previewAlt={translate("settings.companyLogo")}
            emptyLabel={translate("settings.defaultLogo")}
            hint={translate("settings.imageHint")}
            onChange={setLogo}
          />
        ) : null}
        <ButtonPrimary type="submit" loading={loading}>
          {translate("settings.saveProfile")}
        </ButtonPrimary>
      </form>
    </PageBody>
  );
}
