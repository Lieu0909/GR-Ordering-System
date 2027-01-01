import { randomBytes } from "node:crypto";
import { assertEmployeeCap, MAX_EMPLOYEES_PER_COMPANY } from "./constants.js";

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

function cookieSecureFlag() {
  if (process.env.COOKIE_SECURE === "false") return false;
  if (process.env.COOKIE_SECURE === "true") return true;
  return isProduction();
}

export function getSettings(defaultPort = 8002, { requireDatabaseUrl = true } = {}) {
  const databaseUrl = process.env.DATABASE_URL || "";
  if (requireDatabaseUrl && !databaseUrl) {
    throw new Error("DATABASE_URL is required. Add DATABASE_URL to .env (see .env.example).");
  }

  const maxEmployeesPerCompany = assertEmployeeCap(MAX_EMPLOYEES_PER_COMPANY);

  return {
    maxEmployeesPerCompany,
    port: readInt("PORT", defaultPort),
    databaseUrl,
    corsOrigins:
      process.env.CORS_ORIGINS ||
      "http://localhost:2000,http://127.0.0.1:2000",
    authSecret: localOrRequiredSecret("AUTH_SECRET"),
    platformAdminUsername: localOrRequiredValue("PLATFORM_ADMIN_USERNAME"),
    platformAdminPassword: localOrRequiredSecret("PLATFORM_ADMIN_PASSWORD"),
    platformAdminDisplayName: process.env.PLATFORM_ADMIN_DISPLAY_NAME || "GR POS Management",
    cookieSecure: cookieSecureFlag(),
    smtpHost: process.env.SMTP_HOST || "",
    smtpPort: process.env.SMTP_PORT || "",
    smtpUser: process.env.SMTP_USER || "",
    smtpPassword: process.env.SMTP_PASSWORD || "",
    smtpFrom: process.env.SMTP_FROM || "",
    enquiryRecipientEmail: process.env.ENQUIRY_RECIPIENT_EMAIL || "",
  };
}
