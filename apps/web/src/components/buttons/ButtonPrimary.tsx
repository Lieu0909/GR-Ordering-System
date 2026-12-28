import type { ButtonHTMLAttributes, ReactNode } from "react";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  tone?: "accent" | "ok" | "danger" | "dark";
};

export function ButtonPrimary({ children, tone = "accent", className = "", ...props }: Props) {
  return (
    <button className={`btn btn-primary btn-${tone} ${className}`.trim()} {...props}>
      {children}
    </button>
  );
}
