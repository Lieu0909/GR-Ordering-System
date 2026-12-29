"use client";

import { useEffect, useId, type FormEvent, type ReactNode } from "react";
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
          <h2 id={titleId} className="m-0 text-lg font-semibold text-neutral-900 dark:text-white">
            {title}
          </h2>
          {subtitle ? (
            <p className="mt-1 mb-0 text-sm text-neutral-500 dark:text-neutral-400">{subtitle}</p>
          ) : null}
        </div>
        <button
          type="button"
          className="shrink-0 rounded-lg p-1.5 text-lg leading-none text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F37021] focus-visible:ring-offset-2 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white"
          aria-label={translate("modal.close")}
          onClick={onClose}
        >
          ×
        </button>
      </header>
      <div className="modal-body max-h-[70vh] space-y-4 overflow-y-auto overflow-x-visible p-3">{children}</div>
      {footer ? (
        <footer className="flex flex-col-reverse gap-2.5 border-t border-neutral-100 pt-4 sm:flex-row sm:justify-end dark:border-neutral-800 [&>button]:w-full sm:[&>button]:w-auto">
          {footer}
        </footer>
      ) : null}
    </>
  );

  const panelClass = `flex w-full ${SIZE_CLASS[size]} flex-col rounded-2xl border border-neutral-200 bg-white p-5 shadow-2xl dark:border-neutral-800 dark:bg-black`;

  return (
    <div
      className="fixed inset-0 z-40 grid place-items-center bg-black/50 p-4 backdrop-blur-xs"
      role="presentation"
      onClick={onClose}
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
    </div>
  );
}
