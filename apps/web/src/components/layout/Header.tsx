"use client";

import { useHealth } from "@/hooks/useHealth";
import { useApp } from "@/context/AppContext";
import { SearchField } from "@/components/common/SearchField";

type Props = {
  search: string;
  onSearch: (value: string) => void;
  onMenu: () => void;
};

export function Header({ search, onSearch, onMenu }: Props) {
  const { translate, theme, locale, saveSettings } = useApp();
  const health = useHealth();

  return (
    <header className="app-header">
      <button className="icon-btn menu-btn" type="button" onClick={onMenu} aria-label={translate("header.openMenu")}>
        ☰
      </button>
      <SearchField value={search} onChange={onSearch} placeholder={translate("header.search")} />
      <div className="header-actions">
        <span className={`health-pill ${health.data ? "is-ok" : "is-down"}`}>
          {health.data ? translate("header.healthOk") : translate("header.healthDown")}
        </span>
        <button
          className="chip-btn"
          type="button"
          onClick={() => saveSettings({ theme: theme === "light" ? "dark" : "light" })}
        >
          {theme === "light" ? translate("header.themeDark") : translate("header.themeLight")}
        </button>
        <button
          className="chip-btn"
          type="button"
          onClick={() => saveSettings({ language: locale === "zh" ? "en" : "zh" })}
        >
          {locale === "zh" ? "EN" : "中文"}
        </button>
      </div>
    </header>
  );
}
