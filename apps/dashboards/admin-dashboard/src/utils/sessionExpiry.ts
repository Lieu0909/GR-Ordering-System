export const SESSION_EXPIRED_CODE = "SESSION_EXPIRED";
export const SESSION_EXPIRED_EVENT = "gr-session-expired";
export const SESSION_EXPIRED_REASON = "session_expired";

const LOGIN_PATHS = new Set(["/platform/login"]);

export function isLoginApiPath(path?: string) {
  if (!path) return false;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return LOGIN_PATHS.has(normalized);
}

export function loginPathWithExpiry(loginPath: string) {
  const join = loginPath.includes("?") ? "&" : "?";
  return `${loginPath}${join}reason=${SESSION_EXPIRED_REASON}`;
}

export function hasSessionExpiredReason(search: string) {
  return new URLSearchParams(search.startsWith("?") ? search.slice(1) : search).get("reason") === SESSION_EXPIRED_REASON;
}

export function shouldAnnounceSessionExpiry(code?: string, hadAuthenticatedUser = false) {
  return code === SESSION_EXPIRED_CODE || hadAuthenticatedUser;
}

export function notifyUnauthorized(path: string | undefined, error: Error & { code?: string; status?: number }) {
  if (isLoginApiPath(path)) return;
  if (typeof window === "undefined") return;
  const EventCtor = window.CustomEvent ?? CustomEvent;
  window.dispatchEvent(
    new EventCtor(SESSION_EXPIRED_EVENT, {
      detail: { code: error.code, status: error.status ?? 401 },
    }),
  );
}
