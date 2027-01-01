import { getJson, sendJson } from "@/api/http";
import type { AppSettings } from "@/types";

function normalizeSettings(settings: AppSettings): AppSettings {
  return {
    ...settings,
    default_payment_status: settings.default_payment_status === "PAID" ? "PAID" : "UNPAID",
  };
}

export async function getSettings() {
  return normalizeSettings(await getJson<AppSettings>("/settings"));
}

export async function updateSettings(input: Partial<AppSettings>) {
  return normalizeSettings(await sendJson<AppSettings>("/settings", "put", input));
}
