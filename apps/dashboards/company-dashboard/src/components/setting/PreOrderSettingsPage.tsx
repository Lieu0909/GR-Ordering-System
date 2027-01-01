
"use client";

import { PageTitle } from "@/components/common/PageTitle";
import { PageBody } from "@/components/layout/PageBody";
import { useApp } from "@/context/AppContext";

export function PreOrderSettingsPage() {
  const { settings, saveSettings, translate, setNotice } = useApp();

  async function update(
    patch: {
      receipt_id_mode?: "AUTO" | "MANUAL";
      self_payment_confirm?: boolean;
      default_payment_status?: "PAID" | "UNPAID";
    }
  ) {
    try {
      await saveSettings(patch);
      setNotice({
        tone: "success",
        message: translate("settings.saved"),
      });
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
            <PageTitle>{translate("settings.preOrderTitle")}</PageTitle>
            <p className="profile-settings-description">
              Configure your pre-order receipt generation and payment confirmation preferences.
            </p>
          </div>

          <div className="profile-settings-heading-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path
                d="M7 3h10l3 3v15H4V3h3Z"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <path
                d="M8 3v6h8V3M8 14h8M8 18h5"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>

        <div className="profile-settings-divider" />

        {/* Receipt ID Mode */}
        <section className="profile-settings-section">
          <div className="profile-settings-section-heading">
            <h3>{translate("settings.receiptMode")}</h3>
            <p>Choose how receipt numbers are assigned to pre-orders.</p>
          </div>

          <div className="general-settings-options">

            <button
              type="button"
              className={`general-settings-option ${
                settings.receipt_id_mode === "AUTO" ? "is-selected" : ""
              }`}
              onClick={() => void update({ receipt_id_mode: "AUTO" })}
              aria-pressed={settings.receipt_id_mode === "AUTO"}
            >
              <div className="general-settings-option-icon language-preview">
                <svg viewBox="0 0 24 24" fill="none" width="24" height="24">
                  <path
                    d="M4 12a8 8 0 1 1 2.34 5.66M4 12V6m0 6h6"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M12 7v5l3 2"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </svg>
              </div>

              <div className="general-settings-option-text">
                <strong>{translate("settings.autoGenerate")}</strong>
                <span>Automatically generate receipt numbers.</span>
              </div>

              <span className="general-settings-check">
                {settings.receipt_id_mode === "AUTO" ? "✓" : ""}
              </span>
            </button>

            <button
              type="button"
              className={`general-settings-option ${
                settings.receipt_id_mode === "MANUAL" ? "is-selected" : ""
              }`}
              onClick={() => void update({ receipt_id_mode: "MANUAL" })}
              aria-pressed={settings.receipt_id_mode === "MANUAL"}
            >
              <div className="general-settings-option-icon language-preview">
                <svg viewBox="0 0 24 24" fill="none" width="24" height="24">
                  <path
                    d="M4 20h4l11-11a2.12 2.12 0 0 0-4-4L4 16v4Z"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="m13.5 6.5 4 4"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  />
                </svg>
              </div>

              <div className="general-settings-option-text">
                <strong>{translate("settings.manualInput")}</strong>
                <span>Enter receipt numbers manually.</span>
              </div>

              <span className="general-settings-check">
                {settings.receipt_id_mode === "MANUAL" ? "✓" : ""}
              </span>
            </button>

          </div>
        </section>

        <div className="profile-settings-divider" />

        {/* Self Payment */}
        <section className="profile-settings-section">
          <div className="profile-settings-section-heading">
            <h3>{translate("settings.selfPayment")}</h3>
            <p>Control whether customers can confirm their own payments.</p>
          </div>

          <div className="general-settings-options">

            <button
              type="button"
              className={`general-settings-option ${
                settings.self_payment_confirm ? "is-selected" : ""
              }`}
              onClick={() => void update({ self_payment_confirm: true })}
              aria-pressed={settings.self_payment_confirm}
            >
              <div className="general-settings-option-icon language-preview">
                <svg viewBox="0 0 24 24" fill="none" width="24" height="24">
                  <path
                    d="m5 12 4 4L19 6"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>

              <div className="general-settings-option-text">
                <strong>{translate("settings.enabled")}</strong>
                <span>Allow customers to confirm their payments.</span>
              </div>

              <span className="general-settings-check">
                {settings.self_payment_confirm ? "✓" : ""}
              </span>
            </button>

            <button
              type="button"
              className={`general-settings-option ${
                !settings.self_payment_confirm ? "is-selected" : ""
              }`}
              onClick={() => void update({ self_payment_confirm: false })}
              aria-pressed={!settings.self_payment_confirm}
            >
              <div className="general-settings-option-icon language-preview">
                <svg viewBox="0 0 24 24" fill="none" width="24" height="24">
                  <path
                    d="M18 6 6 18M6 6l12 12"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </svg>
              </div>

              <div className="general-settings-option-text">
                <strong>{translate("settings.disabled")}</strong>
                <span>Disable customer self-payment confirmation.</span>
              </div>

              <span className="general-settings-check">
                {!settings.self_payment_confirm ? "✓" : ""}
              </span>
            </button>

          </div>
        </section>

        {!settings.self_payment_confirm ? (
          <>
            <div className="profile-settings-divider" />

            <section className="profile-settings-section">
              <div className="profile-settings-section-heading">
                <h3>{translate("settings.defaultPayment")}</h3>
                <p>{translate("settings.defaultPaymentHint")}</p>
              </div>

              <div className="general-settings-options">
                <button
                  type="button"
                  className={`general-settings-option ${
                    settings.default_payment_status === "PAID" ? "is-selected" : ""
                  }`}
                  onClick={() => void update({ default_payment_status: "PAID" })}
                  aria-pressed={settings.default_payment_status === "PAID"}
                >
                  <div className="general-settings-option-icon language-preview">
                    <svg viewBox="0 0 24 24" fill="none" width="24" height="24">
                      <path
                        d="m5 12 4 4L19 6"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>

                  <div className="general-settings-option-text">
                    <strong>{translate("settings.defaultPaid")}</strong>
                    <span>{translate("modal.paid")}</span>
                  </div>

                  <span className="general-settings-check">
                    {settings.default_payment_status === "PAID" ? "✓" : ""}
                  </span>
                </button>

                <button
                  type="button"
                  className={`general-settings-option ${
                    settings.default_payment_status !== "PAID" ? "is-selected" : ""
                  }`}
                  onClick={() => void update({ default_payment_status: "UNPAID" })}
                  aria-pressed={settings.default_payment_status !== "PAID"}
                >
                  <div className="general-settings-option-icon language-preview">
                    <svg viewBox="0 0 24 24" fill="none" width="24" height="24">
                      <path
                        d="M12 8v5m0 3h.01M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>

                  <div className="general-settings-option-text">
                    <strong>{translate("settings.defaultUnpaid")}</strong>
                    <span>{translate("modal.unpaid")}</span>
                  </div>

                  <span className="general-settings-check">
                    {settings.default_payment_status !== "PAID" ? "✓" : ""}
                  </span>
                </button>
              </div>
            </section>
          </>
        ) : null}

      </section>
    </PageBody>
  );
}
