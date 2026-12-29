"use client";

import { AlertButton, AlertModal, type AlertButtonTone, type AlertTone } from "@/components/modals/AlertModal";
import { useApp } from "@/context/AppContext";

type ExtraAction = {
  label: string;
  onClick: () => void;
  variant?: "primary" | "secondary" | "danger";
};

type Props = {
  open: boolean;
  title: string;
  body: string;
  tone?: AlertTone;
  confirmLabel?: string;
  confirmVariant?: "primary" | "danger";
  extraActions?: ExtraAction[];
  onConfirm?: () => void;
  onClose: () => void;
};

function extraTone(action: ExtraAction): AlertButtonTone {
  if (action.variant === "danger") return "danger";
  if (action.variant === "secondary") return "secondary";
  return "warning";
}

export function CommonConfirmationModal({
  open,
  title,
  body,
  tone = "warning",
  confirmLabel,
  confirmVariant = "primary",
  extraActions,
  onConfirm,
  onClose,
}: Props) {
  const { translate } = useApp();
  const hasActions = Boolean(onConfirm || extraActions?.length);

  return (
    <AlertModal
      open={open}
      tone={tone}
      title={title}
      body={body}
      onClose={onClose}
      footer={
        <>
          {hasActions ? (
            <AlertButton tone="secondary" onClick={onClose}>
              {translate("modal.cancel")}
            </AlertButton>
          ) : (
            <AlertButton tone={tone} onClick={onClose}>
              {translate("modal.ok")}
            </AlertButton>
          )}
          {extraActions?.map((action) => (
            <AlertButton key={action.label} tone={extraTone(action)} onClick={action.onClick}>
              {action.label}
            </AlertButton>
          ))}
          {onConfirm ? (
            <AlertButton tone={confirmVariant === "danger" ? "danger" : tone} onClick={onConfirm}>
              {confirmLabel ?? translate("modal.confirm")}
            </AlertButton>
          ) : null}
        </>
      }
    />
  );
}
