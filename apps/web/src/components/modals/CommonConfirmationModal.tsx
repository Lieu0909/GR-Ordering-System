"use client";

import { ButtonPrimary } from "@/components/buttons/ButtonPrimary";
import { ButtonSecondary } from "@/components/buttons/ButtonSecondary";
import { useApp } from "@/context/AppContext";

type Props = {
  open: boolean;
  title: string;
  body: string;
  confirmLabel?: string;
  extraActions?: { label: string; onClick: () => void; tone?: "accent" | "ok" | "danger" | "dark" }[];
  onConfirm?: () => void;
  onClose: () => void;
};

export function CommonConfirmationModal({
  open,
  title,
  body,
  confirmLabel,
  extraActions,
  onConfirm,
  onClose,
}: Props) {
  const { translate } = useApp();
  if (!open) return null;

  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <div className="modal-card" role="dialog" aria-modal="true" onClick={(event) => event.stopPropagation()}>
        <h2>{title}</h2>
        <p>{body}</p>
        <div className="modal-actions">
          <ButtonSecondary type="button" onClick={onClose}>
            {translate("modal.cancel")}
          </ButtonSecondary>
          {extraActions?.map((action) => (
            <ButtonPrimary key={action.label} type="button" tone={action.tone} onClick={action.onClick}>
              {action.label}
            </ButtonPrimary>
          ))}
          {onConfirm ? (
            <ButtonPrimary type="button" onClick={onConfirm}>
              {confirmLabel ?? translate("modal.confirm")}
            </ButtonPrimary>
          ) : null}
        </div>
      </div>
    </div>
  );
}
