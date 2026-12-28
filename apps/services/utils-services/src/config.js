function readInt(name, fallback) {
  return Number.parseInt(process.env[name] ?? String(fallback), 10);
}

export function getSettings(defaultPort = 8002) {
  return {
    port: readInt("PORT", defaultPort),
    databaseUrl: process.env.DATABASE_URL || "",
    corsOrigins: process.env.CORS_ORIGINS || "http://localhost:2000,http://127.0.0.1:2000",
    authSecret: process.env.AUTH_SECRET || "dev-auth-secret",
    staffUsername: process.env.AUTH_STAFF_USERNAME || "staff",
    staffPassword: process.env.AUTH_STAFF_PASSWORD || "staff",
    staffDisplayName: process.env.AUTH_STAFF_DISPLAY_NAME || "Staff",
  };
}
