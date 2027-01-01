import { api, readApi } from "@/api/client";

export async function getJson<T>(path: string, params?: Record<string, string>) {
  return readApi<T>(await api(path).get(params), path);
}

export async function sendJson<T>(
  path: string,
  method: "post" | "put" | "patch",
  body: unknown,
) {
  return readApi<T>(await api(path)[method](JSON.stringify(body)), path);
}

export async function deleteJson<T>(path: string) {
  return readApi<T>(await api(path).delete(), path);
}
