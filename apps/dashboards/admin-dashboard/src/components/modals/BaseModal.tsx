"use client";

import { useEffect, useId, type FormEvent, type ReactNode } from "react";
import { ModalBackdrop } from "@/components/modals/ModalBackdrop";

type Props = {
  open: boolean;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  onClose: () => void;
  asForm?: boolean;
  onSubmit?: (event: FormEvent<HTMLFormElement>) => void;
  closeLabel?: string;
};

export function BaseModal({
  open,
  title,
  children,
  footer,
  onClose,
  asForm = false,
  onSubmit,
  closeLabel = "Close",
}: Props) {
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
      <header className="admin-modal-head">
        <h2 id={titleId}>{title}</h2>
        <button type="button" className="admin-modal-close" aria-label={closeLabel} onClick={onClose}>
          ×
        </button>
      </header>
      <div className="admin-modal-body">{children}</div>
      {footer ? <footer className="admin-modal-actions">{footer}</footer> : null}
    </>
  );

  return (
    <ModalBackdrop className="modal-backdrop" onClose={onClose}>
      {asForm ? (
        <form
          className="modal-card admin-modal admin-form"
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
          className="modal-card admin-modal"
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
