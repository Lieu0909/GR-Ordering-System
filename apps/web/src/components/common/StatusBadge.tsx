"use client";

import { useApp } from "@/context/AppContext";

export function StatusBadge({ value }: { value: string }) {
  const { translate } = useApp();
  return <span className={`badge badge-${value.toLowerCase()}`}>{translate(`status.${value}`)}</span>;
}
