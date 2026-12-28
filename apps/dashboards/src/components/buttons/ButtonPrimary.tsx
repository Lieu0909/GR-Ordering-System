import type { ButtonHTMLAttributes, ReactNode } from "react";
import { ButtonSpinner } from "@/components/buttons/ButtonSpinner";
import { BUTTON_PRIMARY } from "@/components/buttons/buttonStyles";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  loading?: boolean;
};

export function ButtonPrimary({
  children,
  loading = false,
  className = "",
  disabled,
  ...props
}: Props) {
  return (
    <button
      className={`${BUTTON_PRIMARY} ${className}`.trim()}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? <ButtonSpinner /> : null}
      {children}
    </button>
  );
}
