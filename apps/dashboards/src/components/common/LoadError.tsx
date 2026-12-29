"use client";

import { ButtonPrimary } from "@/components/buttons/ButtonPrimary";
import { useApp } from "@/context/AppContext";

type Props = {
  message: string;
  onRetry: () => void;
};

export function LoadError({ message, onRetry }: Props) {
  const { translate } = useApp();
  return (
    <div className="load-error" role="alert">
      <p>{message}</p>
      <ButtonPrimary type="button" onClick={onRetry}>
        {translate("common.retry")}
      </ButtonPrimary>
    </div>
  );
}
