import { randomBytes } from "node:crypto";

function readInt(name, fallback) {
  return Number.parseInt(process.env[name] ?? String(fallback), 10);
}

function isProduction() {
  return process.env.NODE_ENV === "production";
}

function missingSecretError(name) {
  return new Error(
    `Missing required secret ${name}. Set ${name} in the environment (see .env.example) before starting the API.`,
  );
}

function localOrRequiredSecret(name) {
  const value = process.env[name];
  if (value) {
    return value;
  }
  if (isProduction()) {
    throw missingSecretError(name);
  }
  const generated = randomBytes(32).toString("hex");
  process.env[name] = generated;
  console.warn(
    `${name} is not set. Generated a local-only value for this process. Add ${name} to .env (see .env.example) for a stable local secret.`,
  );
  return generated;
}

function localOrRequiredValue(name) {
  const value = process.env[name];
  if (value) {
    return value;
  }
  if (isProduction()) {
    throw missingSecretError(name);
  }
  throw new Error(
    `${name} is not set. Add ${name} to .env (see .env.example) before starting the API.`,
  );
}

export function getSettings(defaultPort = 8002) {
  const databaseUrl = process.env.DATABASE_URL || "";
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is required. Add DATABASE_URL to .env (see .env.example).");
  }

  return {
    port: readInt("PORT", defaultPort),
    databaseUrl,
    corsOrigins: process.env.CORS_ORIGINS || "http://localhost:2000,http://127.0.0.1:2000",
    authSecret: localOrRequiredSecret("AUTH_SECRET"),
    staffUsername: localOrRequiredValue("AUTH_STAFF_USERNAME"),
    staffPassword: localOrRequiredSecret("AUTH_STAFF_PASSWORD"),
    staffDisplayName: process.env.AUTH_STAFF_DISPLAY_NAME || "Staff",
  };
}
