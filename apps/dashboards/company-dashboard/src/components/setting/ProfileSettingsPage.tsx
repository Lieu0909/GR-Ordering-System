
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
import { friendlyImageError } from "@/utils/image";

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
      setNotice({
        tone: "error",
        message: friendlyImageError(error, translate, "Unable to save profile"),
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <PageBody>
      <form
        className="panel settings-panel profile-settings-modern"
        onSubmit={(event) => void onSubmit(event)}
      >
        <div className="profile-settings-heading">
          <div>
            <PageTitle>{translate("settings.profileTitle")}</PageTitle>
            <p className="profile-settings-description">
              Manage your personal information and profile appearance.
            </p>
          </div>
          <div className="profile-settings-heading-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path
                d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <circle
                cx="12"
                cy="7"
                r="4"
                stroke="currentColor"
                strokeWidth="1.8"
              />
            </svg>
          </div>
        </div>

        <div className="profile-settings-divider" />

        <section className="profile-settings-section">
          <div className="profile-settings-section-heading">
            <h3>Personal Information</h3>
            <p>Your account identity and profile picture.</p>
          </div>

          <label className={`${FIELD_LABEL_CLASS} profile-settings-label`}>
            {translate("settings.name")}
            <input
              className={FIELD_CLASS}
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </label>

          <div className="profile-settings-upload">
            <ImageUploadField
              label={translate("settings.profilePic")}
              value={profilePic}
              previewAlt={translate("settings.profilePic")}
              emptyLabel={translate("settings.defaultAvatar")}
              hint={translate("settings.imageHint")}
              rounded
              onChange={setProfilePic}
            />
          </div>
        </section>

        {isSuperAdmin ? (
          <>
            <div className="profile-settings-divider" />

            <section className="profile-settings-section">
              <div className="profile-settings-section-heading">
                <h3>Company Branding</h3>
                <p>Manage the logo displayed across your company system.</p>
              </div>

              <div className="profile-settings-upload">
                <ImageUploadField
                  label={translate("settings.companyLogo")}
                  value={logo}
                  previewAlt={translate("settings.companyLogo")}
                  emptyLabel={translate("settings.defaultLogo")}
                  hint={translate("settings.imageHint")}
                  onChange={setLogo}
                />
              </div>
            </section>
          </>
        ) : null}

        <div className="profile-settings-footer">
          <ButtonPrimary type="submit" loading={loading}>
            {translate("settings.saveProfile")}
          </ButtonPrimary>
        </div>
      </form>
    </PageBody>
  );
}
