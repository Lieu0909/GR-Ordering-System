import { getJson, sendJson } from "@/api/http";
import type { AppSettings } from "@/types";

export async function getSettings() {
  return getJson<AppSettings>("/settings");
}

export async function updateSettings(input: Partial<AppSettings>) {
  return sendJson<AppSettings>("/settings", "put", input);
}
