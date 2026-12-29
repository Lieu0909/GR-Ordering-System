"use client";

import { useEffect, useId, type ButtonHTMLAttributes, type ReactNode } from "react";
import { useApp } from "@/context/AppContext";

export type AlertTone = "success" | "error" | "warning" | "info";
export type AlertButtonTone = AlertTone | "danger" | "secondary";

const TONE_STROKE: Record<AlertTone, { from: string; to: string }> = {
  success: { from: "#B7E4C7", to: "#7EC8E3" },
  error: { from: "#F5B7B1", to: "#E74C3C" },
  warning: { from: "#F8C471", to: "#F37021" },
  info: { from: "#AED6F1", to: "#5DADE2" },
};

type AlertModalProps = {
  open: boolean;
  tone: AlertTone;
  title: string;
  body?: string;
  footer?: ReactNode;
  onClose: () => void;
};

type AlertButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  tone?: AlertButtonTone;
};

function gradientId(rawId: string) {
  return `alert-tone-${rawId.replace(/:/g, "")}`;
}

function AlertIcon({ tone }: { tone: AlertTone }) {
  const rawId = useId();
  const id = gradientId(rawId);
  const colors = TONE_STROKE[tone];

  return (
    <svg className="alert-modal-icon" viewBox="0 0 88 88" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={colors.from} />
          <stop offset="100%" stopColor={colors.to} />
        </linearGradient>
      </defs>
      <circle cx="44" cy="44" r="38" fill="none" stroke={`url(#${id})`} strokeWidth="3.2" />
      {tone === "success" ? (
        <path
          d="M27.5 45.5 38.5 56.5 61 32.5"
          fill="none"
          stroke={`url(#${id})`}
          strokeWidth="3.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : null}
      {tone === "error" ? (
        <>
          <path d="M32 32 56 56" fill="none" stroke={`url(#${id})`} strokeWidth="3.6" strokeLinecap="round" />
          <path d="M56 32 32 56" fill="none" stroke={`url(#${id})`} strokeWidth="3.6" strokeLinecap="round" />
        </>
      ) : null}
      {tone === "warning" ? (
        <>
          <path d="M44 24.5v27" fill="none" stroke={`url(#${id})`} strokeWidth="3.8" strokeLinecap="round" />
          <circle cx="44" cy="62" r="2.8" fill={`url(#${id})`} />
        </>
      ) : null}
      {tone === "info" ? (
        <>
          <circle cx="44" cy="30.5" r="2.4" fill={`url(#${id})`} />
          <path d="M44 39v23" fill="none" stroke={`url(#${id})`} strokeWidth="3.6" strokeLinecap="round" />
        </>
      ) : null}
    </svg>
  );
}

export function AlertButton({ children, tone = "warning", className = "", type = "button", ...props }: AlertButtonProps) {
  return (
    <button type={type} className={`alert-modal-btn alert-modal-btn-${tone} ${className}`.trim()} {...props}>
      {children}
    </button>
  );
}

export function AlertModal({ open, tone, title, body, footer, onClose }: AlertModalProps) {
  const { translate } = useApp();
  const titleId = useId();
  const bodyId = useId();

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="alert-modal-backdrop" role="presentation" onClick={onClose}>
      <div
        className="alert-modal-card"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={body ? bodyId : undefined}
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          className="alert-modal-close"
          aria-label={translate("modal.close")}
          onClick={onClose}
        >
          ×
        </button>
        <AlertIcon tone={tone} />
        <h2 id={titleId} className="alert-modal-title">
          {title}
        </h2>
        {body ? (
          <p id={bodyId} className="alert-modal-body">
            {body}
          </p>
        ) : null}
        {footer ? <div className="alert-modal-actions">{footer}</div> : null}
      </div>
    </div>
  );
}
