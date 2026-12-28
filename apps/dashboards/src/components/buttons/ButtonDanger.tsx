import type { ButtonHTMLAttributes, ReactNode } from "react";
import { ButtonSpinner } from "@/components/buttons/ButtonSpinner";
import { BUTTON_DANGER } from "@/components/buttons/buttonStyles";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  loading?: boolean;
};

export function ButtonDanger({
  children,
  loading = false,
  className = "",
  disabled,
  ...props
}: Props) {
  return (
    <button
      className={`${BUTTON_DANGER} ${className}`.trim()}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? <ButtonSpinner /> : null}
      {children}
    </button>
  );
}
