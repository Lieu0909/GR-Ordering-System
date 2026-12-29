"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import { listMenu } from "@/api/menu";
import { sortByAlphabetOrPinyin } from "@/lib/sort";
import { getSettings, updateSettings } from "@/api/setting";
import { DEFAULT_SETTINGS } from "@/constants";
import { useAuth } from "@/context/AuthContext";
import type {
  AppSettings,
  Locale,
  MenuCategory,
  MenuItem,
  MenuOption,
  NotificationTone,
  Theme,
} from "@/types";
import { t } from "@/utils/i18n";
import { getDisplayName } from "@/utils/menu";

type Notice = { tone: NotificationTone; message: string } | null;

type AppContextValue = {
  ready: boolean;
  loadError: string | null;
  settings: AppSettings;
  locale: Locale;
  theme: Theme;
  categories: MenuCategory[];
  items: MenuItem[];
  options: MenuOption[];
  notice: Notice;
  translate: (path: string, vars?: Record<string, string | number>) => string;
  refreshMenu: () => Promise<void>;
  reload: () => Promise<void>;
  saveSettings: (patch: Partial<AppSettings>) => Promise<void>;
  setNotice: (notice: Notice) => void;
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [settings, setSettings] = useState<AppSettings>({ ...DEFAULT_SETTINGS });
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [options, setOptions] = useState<MenuOption[]>([]);
  const [notice, setNotice] = useState<Notice>(null);
  const { user, mustChangePassword, ready: authReady } = useAuth();
  const pathname = usePathname();

  const refreshMenu = useCallback(async () => {
    const menu = await listMenu();
    setCategories(menu.categories);
    setItems(menu.items);
    setOptions(menu.options);
  }, []);

  const reload = useCallback(async () => {
    if (!authReady) return;
    if (!user || mustChangePassword) {
      setReady(true);
      return;
    }
    setLoadError(null);
    try {
      const nextSettings = await getSettings();
      setSettings(nextSettings);
      await refreshMenu();
      setReady(true);
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Unable to load shop data");
      setReady(true);
    }
  }, [authReady, mustChangePassword, refreshMenu, user]);

  useEffect(() => {
    void reload();
  }, [reload]);

  useEffect(() => {
    document.documentElement.dataset.theme = settings.theme;
    const authScreen = pathname === "/login" || pathname === "/change-password";
    document.documentElement.lang = authScreen ? "en" : settings.language;
  }, [pathname, settings.theme, settings.language]);

  const saveSettingsPatch = useCallback(async (patch: Partial<AppSettings>) => {
    const next = await updateSettings(patch);
    setSettings(next);
  }, []);

  const sortedCategories = useMemo(
    () => sortByAlphabetOrPinyin(categories, (category) => getDisplayName(category, settings.language), { locale: settings.language }),
    [categories, settings.language],
  );

  const value = useMemo<AppContextValue>(
    () => ({
      ready,
      loadError,
      settings,
      locale: settings.language,
      theme: settings.theme,
      categories: sortedCategories,
      items,
      options,
      notice,
      translate: (path, vars) => t(settings.language, path, vars),
      refreshMenu,
      reload,
      saveSettings: saveSettingsPatch,
      setNotice,
    }),
    [
      ready,
      loadError,
      settings,
      sortedCategories,
      items,
      options,
      notice,
      refreshMenu,
      reload,
      saveSettingsPatch,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used within AppProvider");
  return context;
}
