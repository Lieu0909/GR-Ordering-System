"use client";

import { PageTitle } from "@/components/common/PageTitle";
import { PageBody } from "@/components/layout/PageBody";
import { useApp } from "@/context/AppContext";

export function PreOrderSettingsPage() {
  const { settings, saveSettings, translate, setNotice } = useApp();

  async function update(patch: { receipt_id_mode?: "AUTO" | "MANUAL"; self_payment_confirm?: boolean }) {
    try {
      await saveSettings(patch);
      setNotice({ tone: "success", message: translate("settings.saved") });
    } catch (error) {
      setNotice({ tone: "error", message: error instanceof Error ? error.message : "Unable to save settings" });
    }
  }

  return (
    <PageBody>
      <section className="panel settings-panel">
        <PageTitle>{translate("settings.preOrderTitle")}</PageTitle>
        <fieldset>
          <legend>{translate("settings.receiptMode")}</legend>
          <label>
            <input
              type="radio"
              checked={settings.receipt_id_mode === "AUTO"}
              onChange={() => update({ receipt_id_mode: "AUTO" })}
            />
            {translate("settings.autoGenerate")}
          </label>
          <label>
            <input
              type="radio"
              checked={settings.receipt_id_mode === "MANUAL"}
              onChange={() => update({ receipt_id_mode: "MANUAL" })}
            />
            {translate("settings.manualInput")}
          </label>
        </fieldset>
        <fieldset>
          <legend>{translate("settings.selfPayment")}</legend>
          <label>
            <input
              type="radio"
              checked={settings.self_payment_confirm}
              onChange={() => update({ self_payment_confirm: true })}
            />
            {translate("settings.enabled")}
          </label>
          <label>
            <input
              type="radio"
              checked={!settings.self_payment_confirm}
              onChange={() => update({ self_payment_confirm: false })}
            />
            {translate("settings.disabled")}
          </label>
        </fieldset>
      </section>
    </PageBody>
  );
}
