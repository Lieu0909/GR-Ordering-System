"use client";

import { useEffect } from "react";
import { ButtonPrimary } from "@/components/buttons/ButtonPrimary";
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
    <div className={`toast toast-${notice.tone}`} role="status">
      <span>{notice.message}</span>
      <ButtonPrimary type="button" tone="dark" onClick={() => setNotice(null)}>
        {translate("modal.ok")}
      </ButtonPrimary>
    </div>
  );
}
