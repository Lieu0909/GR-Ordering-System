import type { ReactNode } from "react";

export function PageBody({ children, flush = false }: { children: ReactNode; flush?: boolean }) {
  return <main className={flush ? "page-body page-body-flush" : "page-body"}>{children}</main>;
}
