function readInt(name, fallback) {
  return Number.parseInt(process.env[name] ?? String(fallback), 10);
}

export function getSettings() {
  return {
    port: readInt("PORT", 8002),
    databaseUrl: process.env.DATABASE_URL || "",
    corsOrigins: process.env.CORS_ORIGINS || "http://localhost:2000,http://127.0.0.1:2000",
  };
}
