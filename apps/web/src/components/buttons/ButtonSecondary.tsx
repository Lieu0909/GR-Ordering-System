import type { ButtonHTMLAttributes, ReactNode } from "react";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
};

export function ButtonSecondary({ children, className = "", ...props }: Props) {
  return (
    <button className={`btn btn-secondary ${className}`.trim()} {...props}>
      {children}
    </button>
  );
}
