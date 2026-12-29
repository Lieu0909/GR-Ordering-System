
"use client";

import { PageTitle } from "@/components/common/PageTitle";
import { PageBody } from "@/components/layout/PageBody";
import { useApp } from "@/context/AppContext";

export function GeneralSettingsPage() {
  const { settings, saveSettings, translate, setNotice } = useApp();

  async function update(patch: { theme?: "light" | "dark"; language?: "en" | "zh" }) {
    try {
      await saveSettings(patch);
      setNotice({ tone: "success", message: translate("settings.saved") });
    } catch (error) {
      setNotice({
        tone: "error",
        message: error instanceof Error ? error.message : "Unable to save settings",
      });
    }
  }

  return (
    <PageBody>
      <section className="panel settings-panel profile-settings-modern general-settings-modern">
        {/* Header */}
        <div className="profile-settings-heading">
          <div>
            <PageTitle>{translate("settings.generalTitle")}</PageTitle>
            <p className="profile-settings-description">
              Customize your application appearance and language preferences.
            </p>
          </div>

          <div className="profile-settings-heading-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <circle
                cx="12"
                cy="12"
                r="3"
                stroke="currentColor"
                strokeWidth="1.8"
              />
              <path
                d="M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06-1.7 2.94-.08-.02a1.7 1.7 0 0 0-1.8.57l-.05.07h-3.4l-.02-.08a1.7 1.7 0 0 0-1.3-1.3l-.08-.02-2.94 1.7-.06-.06a1.7 1.7 0 0 0-1.88-.34l-.08.03-1.7-2.94.06-.06A1.7 1.7 0 0 0 4.7 15l-.02-.08v-3.4l.08-.02a1.7 1.7 0 0 0 1.3-1.3l.02-.08-1.7-2.94.06-.06a1.7 1.7 0 0 0 .34-1.88l-.03-.08 2.94-1.7.06.06a1.7 1.7 0 0 0 1.88.34l.08-.03h3.4l.02.08a1.7 1.7 0 0 0 1.3 1.3l.08.02 2.94-1.7.06.06a1.7 1.7 0 0 0 1.88.34l.08-.03 1.7 2.94-.06.06A1.7 1.7 0 0 0 20.3 9l.02.08v3.4l-.08.02a1.7 1.7 0 0 0-.84 2.5Z"
                stroke="currentColor"
                strokeWidth="1.3"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>

        <div className="profile-settings-divider" />

        {/* Appearance */}
        <section className="profile-settings-section">
          <div className="profile-settings-section-heading">
            <h3>{translate("settings.theme")}</h3>
            <p>Choose the appearance that suits your preference.</p>
          </div>

          <div className="general-settings-options">
            <button
              type="button"
              className={`general-settings-option ${settings.theme === "light" ? "is-selected" : ""}`}
              onClick={() => void update({ theme: "light" })}
              aria-pressed={settings.theme === "light"}
            >
              <div className="general-settings-option-icon light-preview">
                <svg viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.8" />
                  <path
                    d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </svg>
              </div>

              <div className="general-settings-option-text">
                <strong>{translate("settings.light")}</strong>
                <span>Bright and clean appearance</span>
              </div>

              <span className="general-settings-check">
                {settings.theme === "light" ? "✓" : ""}
              </span>
            </button>

            <button
              type="button"
              className={`general-settings-option ${settings.theme === "dark" ? "is-selected" : ""}`}
              onClick={() => void update({ theme: "dark" })}
              aria-pressed={settings.theme === "dark"}
            >
              <div className="general-settings-option-icon dark-preview">
                <svg viewBox="0 0 24 24" fill="none">
                  <path
                    d="M20.5 15.5A8.5 8.5 0 0 1 8.5 3.5 8.5 8.5 0 1 0 20.5 15.5Z"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>

              <div className="general-settings-option-text">
                <strong>{translate("settings.dark")}</strong>
                <span>Comfortable low-light appearance</span>
              </div>

              <span className="general-settings-check">
                {settings.theme === "dark" ? "✓" : ""}
              </span>
            </button>
          </div>
        </section>

        <div className="profile-settings-divider" />

        {/* Language */}
        <section className="profile-settings-section">
          <div className="profile-settings-section-heading">
            <h3>{translate("settings.language")}</h3>
            <p>Select your preferred application language.</p>
          </div>

          <div className="general-settings-options">
            <button
              type="button"
              className={`general-settings-option ${settings.language === "en" ? "is-selected" : ""}`}
              onClick={() => void update({ language: "en" })}
              aria-pressed={settings.language === "en"}
            >
              <div className="general-settings-option-icon language-preview">
                <span>EN</span>
              </div>

              <div className="general-settings-option-text">
                <strong>{translate("settings.english")}</strong>
                <span>English</span>
              </div>

              <span className="general-settings-check">
                {settings.language === "en" ? "✓" : ""}
              </span>
            </button>

            <button
              type="button"
              className={`general-settings-option ${settings.language === "zh" ? "is-selected" : ""}`}
              onClick={() => void update({ language: "zh" })}
              aria-pressed={settings.language === "zh"}
            >
              <div className="general-settings-option-icon language-preview">
                <span>中文</span>
              </div>

              <div className="general-settings-option-text">
                <strong>{translate("settings.chinese")}</strong>
                <span>简体中文</span>
              </div>

              <span className="general-settings-check">
                {settings.language === "zh" ? "✓" : ""}
              </span>
            </button>
          </div>
        </section>
      </section>
    </PageBody>
  );
}
