"use client";

import { useEffect } from "react";
import { ButtonSecondary } from "@/components/buttons/ButtonSecondary";
import { useApp } from "@/context/AppContext";

export function NotificationModal() {
  const { notice, setNotice, translate } = useApp();

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 2800);
    return () => window.clearTimeout(timer);
  }, [notice, setNotice]);

  if (!notice) return null;

  return (
    <div
      className={`fixed right-4 bottom-4 z-50 flex items-center gap-3 rounded-xl border bg-white px-3 py-2.5 shadow-2xl dark:bg-black ${
        notice.tone === "error"
          ? "border-red-500"
          : notice.tone === "success"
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
