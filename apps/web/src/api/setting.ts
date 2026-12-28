import { getJson, sendJson, tryLive } from "@/api/http";
import { loadSettings, saveSettings } from "@/data/localStore";
import type { AppSettings } from "@/types";

export async function getSettings() {
  const live = await tryLive(() => getJson<AppSettings>("/settings"));
  return live ?? loadSettings();
}

export async function updateSettings(input: Partial<AppSettings>) {
  const next = { ...loadSettings(), ...input };
  const live = await tryLive(() => sendJson<AppSettings>("/settings", "put", next));
  saveSettings(live ?? next);
  return live ?? next;
}
