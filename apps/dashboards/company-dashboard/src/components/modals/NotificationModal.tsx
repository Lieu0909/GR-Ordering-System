"use client";

import { useEffect } from "react";
import { AlertModal, type AlertTone } from "@/components/modals/AlertModal";
import { useApp } from "@/context/AppContext";
import type { NotificationTone } from "@/types";

function noticeTitle(tone: NotificationTone, translate: (path: string) => string) {
  if (tone === "success") return translate("modal.successTitle");
  if (tone === "error") return translate("modal.errorTitle");
  return translate("modal.infoTitle");
}

function noticeTone(tone: NotificationTone): AlertTone {
  if (tone === "success" || tone === "error") return tone;
  return "info";
}

export function NotificationModal() {
  const { notice, setNotice, translate } = useApp();

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 3000);
    return () => window.clearTimeout(timer);
  }, [notice, setNotice]);

  if (!notice) return null;

  const tone = noticeTone(notice.tone);

  return (
    <AlertModal
      open
      tone={tone}
      title={noticeTitle(notice.tone, translate)}
      body={notice.message}
      onClose={() => setNotice(null)}
    />
  );
}
