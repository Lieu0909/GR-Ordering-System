"use client";

import { useEffect } from "react";
import { ButtonPrimary } from "@/components/buttons/ButtonPrimary";
import { ButtonSecondary } from "@/components/buttons/ButtonSecondary";
import { BaseModal } from "@/components/modals/BaseModal";
import { useApp } from "@/context/AppContext";

export function NotificationModal() {
  const { notice, setNotice, translate } = useApp();

  useEffect(() => {
    if (!notice || notice.tone === "error") return;
    const timer = window.setTimeout(() => setNotice(null), 2800);
    return () => window.clearTimeout(timer);
  }, [notice, setNotice]);

  if (!notice) return null;

  if (notice.tone === "error") {
    return (
      <BaseModal
        open
        title={translate("modal.errorTitle")}
        size="sm"
        onClose={() => setNotice(null)}
        footer={
          <ButtonPrimary type="button" onClick={() => setNotice(null)}>
            {translate("modal.ok")}
          </ButtonPrimary>
        }
      >
        <p className="m-0 text-sm text-neutral-700 dark:text-neutral-200">{notice.message}</p>
      </BaseModal>
    );
  }

  return (
    <div
      className={`fixed right-4 bottom-4 z-50 flex items-center gap-3 rounded-xl border bg-white px-3 py-2.5 shadow-2xl dark:bg-black ${
        notice.tone === "success"
          ? "border-green-500"
          : "border-neutral-200 dark:border-neutral-800"
      }`}
      role="status"
    >
      <span className="text-sm text-neutral-800 dark:text-neutral-100">{notice.message}</span>
      <ButtonSecondary type="button" className="min-h-8 px-3 py-1.5" onClick={() => setNotice(null)}>
        {translate("modal.ok")}
      </ButtonSecondary>
    </div>
  );
}
