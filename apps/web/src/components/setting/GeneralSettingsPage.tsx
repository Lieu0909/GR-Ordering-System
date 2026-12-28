"use client";

import { PageBody } from "@/components/layout/PageBody";
import { useApp } from "@/context/AppContext";

export function GeneralSettingsPage() {
  const { settings, saveSettings, translate, setNotice } = useApp();

  async function update(patch: { theme?: "light" | "dark"; language?: "en" | "zh" }) {
    await saveSettings(patch);
    setNotice({ tone: "success", message: translate("settings.saved") });
  }

  return (
    <PageBody>
      <section className="panel settings-panel">
        <h1>{translate("settings.generalTitle")}</h1>
        <fieldset>
          <legend>{translate("settings.theme")}</legend>
          <label>
            <input
              type="radio"
              checked={settings.theme === "light"}
              onChange={() => update({ theme: "light" })}
            />
            {translate("settings.light")}
          </label>
          <label>
            <input type="radio" checked={settings.theme === "dark"} onChange={() => update({ theme: "dark" })} />
            {translate("settings.dark")}
          </label>
        </fieldset>
        <fieldset>
          <legend>{translate("settings.language")}</legend>
          <label>
            <input
              type="radio"
              checked={settings.language === "zh"}
              onChange={() => update({ language: "zh" })}
            />
            {translate("settings.chinese")}
          </label>
          <label>
            <input type="radio" checked={settings.language === "en"} onChange={() => update({ language: "en" })} />
            {translate("settings.english")}
          </label>
        </fieldset>
      </section>
    </PageBody>
  );
}
