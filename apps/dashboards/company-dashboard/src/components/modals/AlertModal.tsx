
"use client";

import {
  useEffect,
  useId,
  type ButtonHTMLAttributes,
  type ReactNode,
} from "react";

import {
  CheckCircle2,
  CircleAlert,
  Info,
  TriangleAlert,
  X,
} from "lucide-react";

import { ModalBackdrop } from "@/components/modals/ModalBackdrop";
import { useApp } from "@/context/AppContext";

export type AlertTone = "success" | "error" | "warning" | "info";
export type AlertButtonTone = AlertTone | "danger" | "secondary";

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

const ALERT_ICONS = {
  success: CheckCircle2,
  error: CircleAlert,
  warning: TriangleAlert,
  info: Info,
} satisfies Record<AlertTone, typeof Info>;

function AlertIcon({ tone }: { tone: AlertTone }) {
  const Icon = ALERT_ICONS[tone];

  return (
    <div className="alert-modal-icon-wrap" data-tone={tone}>
      <Icon
        className="alert-modal-icon"
        size={32}
        strokeWidth={1.8}
        aria-hidden="true"
      />
    </div>
  );
}

export function AlertButton({
  children,
  tone = "warning",
  className = "",
  type = "button",
  ...props
}: AlertButtonProps) {
  return (
    <button
      type={type}
      className={`alert-modal-btn alert-modal-btn-${tone} ${className}`.trim()}
      {...props}
    >
      {children}
    </button>
  );
}

export function AlertModal({
  open,
  tone,
  title,
  body,
  footer,
  onClose,
}: AlertModalProps) {
  const { translate } = useApp();

  const titleId = useId();
  const bodyId = useId();

  useEffect(() => {
    if (!open) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    const previousOverflow = document.body.style.overflow;

    window.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <ModalBackdrop className="alert-modal-backdrop" onClose={onClose}>
      <div
        className="alert-modal-card"
        data-tone={tone}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={body ? bodyId : undefined}
        onClick={(event) => event.stopPropagation()}
      >
        {/* Close button */}
        <button
          type="button"
          className="alert-modal-close"
          aria-label={translate("modal.close")}
          onClick={onClose}
        >
          <X size={18} strokeWidth={2} />
        </button>

        {/* Alert icon */}
        <AlertIcon tone={tone} />

        {/* Centered content */}
        <div className="alert-modal-scroll">
          <div className="alert-modal-content">
            <h2 id={titleId} className="alert-modal-title">
              {title}
            </h2>

            {body && (
              <p id={bodyId} className="alert-modal-body">
                {body}
              </p>
            )}
          </div>
        </div>

        {/* Footer actions */}
        {footer && (
          <div className="alert-modal-actions">
            {footer}
          </div>
        )}
      </div>
    </ModalBackdrop>
  );
}
