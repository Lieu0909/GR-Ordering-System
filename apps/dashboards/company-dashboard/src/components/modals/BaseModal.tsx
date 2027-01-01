"use client";

import { useEffect, useId, type FormEvent, type ReactNode } from "react";
import { ModalBackdrop } from "@/components/modals/ModalBackdrop";
import { useApp } from "@/context/AppContext";

export type ModalSize = "sm" | "md" | "lg";

const SIZE_CLASS: Record<ModalSize, string> = {
  sm: "max-w-md",
  md: "max-w-lg",
  lg: "max-w-xl",
};

type Props = {
  open: boolean;
  title: string;
  subtitle?: string;
  size?: ModalSize;
  footer?: ReactNode;
  children: ReactNode;
  onClose: () => void;
  asForm?: boolean;
  onSubmit?: (event: FormEvent<HTMLFormElement>) => void;
};

export function BaseModal({
  open,
  title,
  subtitle,
  size = "md",
  footer,
  children,
  onClose,
  asForm = false,
  onSubmit,
}: Props) {
  const { translate } = useApp();
  const titleId = useId();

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

  const body = (
    <>
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 id={titleId} className="m-0 text-lg font-semibold text-text">
            {title}
          </h2>
          {subtitle ? (
            <p className="mt-1 mb-0 text-sm text-modal-muted">{subtitle}</p>
          ) : null}
        </div>
        <button
          type="button"
          className="shrink-0 rounded-lg p-1.5 text-lg leading-none text-modal-muted transition-colors hover:bg-surface-muted hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
          aria-label={translate("modal.close")}
          onClick={onClose}
        >
          ×
        </button>
      </header>
      <div className="modal-body max-h-[70vh] space-y-4 overflow-y-auto overflow-x-visible p-3">{children}</div>
      {footer ? (
        <footer className="flex flex-col-reverse gap-2.5 border-t border-modal-border pt-4 sm:flex-row sm:justify-end [&>button]:w-full sm:[&>button]:w-auto">
          {footer}
        </footer>
      ) : null}
    </>
  );

  const panelClass = `flex w-full ${SIZE_CLASS[size]} max-h-[calc(100dvh-2rem)] flex-col overflow-hidden rounded-2xl border border-modal-border bg-modal-surface p-5 shadow-2xl`;

  return (
    <ModalBackdrop
      className="fixed inset-0 z-40 grid place-items-center bg-[var(--overlay-color)] p-4 backdrop-blur-xs"
      onClose={onClose}
    >
      {asForm ? (
        <form
          className={panelClass}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          onClick={(event) => event.stopPropagation()}
          onSubmit={onSubmit}
        >
          {body}
        </form>
      ) : (
        <div
          className={panelClass}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          onClick={(event) => event.stopPropagation()}
        >
          {body}
        </div>
      )}
    </ModalBackdrop>
  );
}
