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
import { listMenu } from "@/api/menu";
import { sortByAlphabetOrPinyin } from "@/lib/sort";
import { listAllOrders } from "@/api/order";
import { getSettings, updateSettings } from "@/api/setting";
import { DEFAULT_SETTINGS } from "@/constants";
import type {
  AppSettings,
  Locale,
  MenuCategory,
  MenuItem,
  MenuOption,
  NotificationTone,
  PreOrder,
  Theme,
} from "@/types";
import { t } from "@/utils/i18n";
import { getDisplayName } from "@/utils/menu";

type Notice = { tone: NotificationTone; message: string } | null;

type AppContextValue = {
  ready: boolean;
  settings: AppSettings;
  locale: Locale;
  theme: Theme;
  categories: MenuCategory[];
  items: MenuItem[];
  options: MenuOption[];
  orders: PreOrder[];
  notice: Notice;
  translate: (path: string, vars?: Record<string, string | number>) => string;
  refreshMenu: () => Promise<void>;
  refreshOrders: () => Promise<void>;
  saveSettings: (patch: Partial<AppSettings>) => Promise<void>;
  setNotice: (notice: Notice) => void;
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [settings, setSettings] = useState<AppSettings>({ ...DEFAULT_SETTINGS });
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [options, setOptions] = useState<MenuOption[]>([]);
  const [orders, setOrders] = useState<PreOrder[]>([]);
  const [notice, setNotice] = useState<Notice>(null);

  const refreshMenu = useCallback(async () => {
    const menu = await listMenu();
    setCategories(menu.categories);
    setItems(menu.items);
    setOptions(menu.options);
  }, []);

  const refreshOrders = useCallback(async () => {
    setOrders(await listAllOrders());
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const nextSettings = await getSettings();
      if (cancelled) return;
      setSettings(nextSettings);
      await Promise.all([refreshMenu(), refreshOrders()]);
      if (!cancelled) setReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, [refreshMenu, refreshOrders]);

  useEffect(() => {
    document.documentElement.dataset.theme = settings.theme;
    document.documentElement.lang = settings.language;
  }, [settings.theme, settings.language]);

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
      settings,
      locale: settings.language,
      theme: settings.theme,
      categories: sortedCategories,
      items,
      options,
      orders,
      notice,
      translate: (path, vars) => t(settings.language, path, vars),
      refreshMenu,
      refreshOrders,
      saveSettings: saveSettingsPatch,
      setNotice,
    }),
    [
      ready,
      settings,
      sortedCategories,
      items,
      options,
      orders,
      notice,
      refreshMenu,
      refreshOrders,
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
