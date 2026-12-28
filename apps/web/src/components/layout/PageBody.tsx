import type { ReactNode } from "react";

export function PageBody({ children }: { children: ReactNode }) {
  return <main className="page-body">{children}</main>;
}
