import type { ButtonHTMLAttributes, ReactNode } from "react";
import { ButtonSpinner } from "@/components/buttons/ButtonSpinner";
import { BUTTON_SECONDARY } from "@/components/buttons/buttonStyles";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  loading?: boolean;
};

export function ButtonSecondary({
  children,
  loading = false,
  className = "",
  disabled,
  ...props
}: Props) {
  return (
    <button
      className={`${BUTTON_SECONDARY} ${className}`.trim()}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? <ButtonSpinner /> : null}
      {children}
    </button>
  );
}
