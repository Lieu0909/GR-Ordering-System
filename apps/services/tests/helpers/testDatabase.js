export function databaseUnavailableReason(error) {
  const detail =
    (error instanceof Error && (error.message || error.cause?.message)) ||
    (error && typeof error === "object" && "code" in error && error.code ? String(error.code) : "") ||
    "connection failed";
  return `PostgreSQL is unavailable (${detail})`;
}

export function skipOrFailDatabase(reason) {
  if (process.env.CI) {
    throw new Error(reason);
  }
  return { pool: null, skipReason: reason };
}
