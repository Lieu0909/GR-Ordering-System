import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
};

export function PageTitle({ children }: Props) {
  return <h1 className="page-title">{children}</h1>;
}
