export const DEMO_WELCOME_DELAY_MS = 3000;
export const DEMO_WELCOME_DISMISSED_KEY = "gdigital.demo.welcomeDismissed";
export const DEMO_LOGIN_AT_KEY = "gdigital.demo.loginAt";

export const DEMO_MENU_CREATE_LIMIT = 10;

export function isDemoUser(user: { is_demo?: boolean } | null | undefined) {
  return Boolean(user?.is_demo);
}

export function showDemoMoreNav(user: { is_demo?: boolean } | null | undefined) {
  return isDemoUser(user);
}

export function isDemoCreateLimitReached(
  user: { is_demo?: boolean } | null | undefined,
  count: number,
) {
  return isDemoUser(user) && count >= DEMO_MENU_CREATE_LIMIT;
}

export function markDemoLogin(now = Date.now()) {
  if (typeof sessionStorage === "undefined") return;
  sessionStorage.setItem(DEMO_LOGIN_AT_KEY, String(now));
  sessionStorage.removeItem(DEMO_WELCOME_DISMISSED_KEY);
}

export function readDemoLoginAt() {
  if (typeof sessionStorage === "undefined") return null;
  const raw = sessionStorage.getItem(DEMO_LOGIN_AT_KEY);
  const value = raw ? Number(raw) : NaN;
  return Number.isFinite(value) ? value : null;
}

export function isDemoWelcomeDismissed() {
  if (typeof sessionStorage === "undefined") return false;
  return sessionStorage.getItem(DEMO_WELCOME_DISMISSED_KEY) === "1";
}

export function dismissDemoWelcome() {
  if (typeof sessionStorage === "undefined") return;
  sessionStorage.setItem(DEMO_WELCOME_DISMISSED_KEY, "1");
}

export function clearDemoSession() {
  if (typeof sessionStorage === "undefined") return;
  sessionStorage.removeItem(DEMO_WELCOME_DISMISSED_KEY);
  sessionStorage.removeItem(DEMO_LOGIN_AT_KEY);
}

export function welcomeDelayRemaining(loginAt: number | null, now = Date.now(), delay = DEMO_WELCOME_DELAY_MS) {
  if (loginAt == null) return delay;
  return Math.max(0, delay - (now - loginAt));
}
