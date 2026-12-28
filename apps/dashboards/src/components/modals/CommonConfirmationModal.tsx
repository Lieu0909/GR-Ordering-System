"use client";

import { ButtonDanger } from "@/components/buttons/ButtonDanger";
import { ButtonPrimary } from "@/components/buttons/ButtonPrimary";
import { ButtonSecondary } from "@/components/buttons/ButtonSecondary";
import { BaseModal } from "@/components/modals/BaseModal";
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
  confirmLabel?: string;
  confirmVariant?: "primary" | "danger";
  extraActions?: ExtraAction[];
  onConfirm?: () => void;
  onClose: () => void;
};

function extraVariant(action: ExtraAction): "primary" | "secondary" | "danger" {
  return action.variant ?? "secondary";
}

export function CommonConfirmationModal({
  open,
  title,
  body,
  confirmLabel,
  confirmVariant = "primary",
  extraActions,
  onConfirm,
  onClose,
}: Props) {
  const { translate } = useApp();

  return (
    <BaseModal
      open={open}
      title={title}
      size="sm"
      onClose={onClose}
      footer={
        <>
          <ButtonSecondary type="button" onClick={onClose}>
            {translate("modal.cancel")}
          </ButtonSecondary>
          {extraActions?.map((action) => {
            const variant = extraVariant(action);
            if (variant === "danger") {
              return (
                <ButtonDanger key={action.label} type="button" onClick={action.onClick}>
                  {action.label}
                </ButtonDanger>
              );
            }
            if (variant === "secondary") {
              return (
                <ButtonSecondary key={action.label} type="button" onClick={action.onClick}>
                  {action.label}
                </ButtonSecondary>
              );
            }
            return (
              <ButtonPrimary key={action.label} type="button" onClick={action.onClick}>
                {action.label}
              </ButtonPrimary>
            );
          })}
          {onConfirm ? (
            confirmVariant === "danger" ? (
              <ButtonDanger type="button" onClick={onConfirm}>
                {confirmLabel ?? translate("modal.confirm")}
              </ButtonDanger>
            ) : (
              <ButtonPrimary type="button" onClick={onConfirm}>
                {confirmLabel ?? translate("modal.confirm")}
              </ButtonPrimary>
            )
          ) : null}
        </>
      }
    >
      <p className="m-0 text-sm text-neutral-600 dark:text-neutral-300">{body}</p>
    </BaseModal>
  );
}
