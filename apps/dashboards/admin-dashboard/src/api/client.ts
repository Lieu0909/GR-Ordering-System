import { notifyUnauthorized } from "@/utils/sessionExpiry";

const API_BASE = "/admin/v1";

function urlFor(path: string, params?: Record<string, string>) {
  const resource = path.startsWith("/") ? path : `/${path}`;
  const query =
    params && Object.keys(params).length > 0 ? `?${new URLSearchParams(params).toString()}` : "";
  return `${API_BASE}${resource}${query}`;
}

export function api(path: string) {
  return {
    get(params?: Record<string, string>) {
      return fetch(urlFor(path, params), { method: "GET" });
    },
    post(body?: BodyInit) {
      return fetch(urlFor(path), {
        method: "POST",
        headers: { "content-type": "application/json" },
        body,
      });
    },
    put(body?: BodyInit) {
      return fetch(urlFor(path), {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body,
      });
    },
    patch(body?: BodyInit) {
      return fetch(urlFor(path), {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body,
      });
    },
    delete(params?: Record<string, string>) {
      return fetch(urlFor(path, params), { method: "DELETE" });
    },
  };
}

export async function readApi<T>(response: Response, path?: string): Promise<T> {
  const payload = (await response.json().catch(() => null)) as { detail?: unknown; code?: unknown } | T | null;
  if (!response.ok) {
    const detail =
      payload && typeof payload === "object" && "detail" in payload && payload.detail
        ? String(payload.detail)
        : `Request failed (${response.status}).`;
    const error = new Error(detail) as Error & { code?: string; status?: number };
    error.status = response.status;
    if (payload && typeof payload === "object" && "code" in payload && payload.code) {
      error.code = String(payload.code);
    }
    if (response.status === 401) {
      notifyUnauthorized(path, error);
    }
    throw error;
  }
  return payload as T;
}

export type HealthResponse = {
  status: string;
  database: string;
  shop_name: string;
};

export async function getHealth() {
  return readApi<HealthResponse>(await api("/health").get());
}
