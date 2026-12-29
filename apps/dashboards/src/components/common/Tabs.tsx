"use client";

import type { ReactNode } from "react";

type Tab<T extends string> = {
  id: T;
  label: string;
};

type Props<T extends string> = {
  tabs: Tab<T>[];
  value: T;
  onChange: (value: T) => void;
  extra?: ReactNode;
};

export function Tabs<T extends string>({ tabs, value, onChange, extra }: Props<T>) {
  return (
    <div className="tab-row" role="tablist">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          className={value === tab.id ? "is-active" : ""}
          type="button"
          role="tab"
          aria-selected={value === tab.id}
          onClick={() => onChange(tab.id)}
        >
          {tab.label}
        </button>
      ))}
      {extra}
    </div>
  );
}
