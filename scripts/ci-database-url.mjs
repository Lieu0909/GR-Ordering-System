#!/usr/bin/env node
// Adds Supabase TLS settings to DATABASE_URL for GitHub Actions.
// The certificate is public. The connection string is a secret and is never printed.
import { appendFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export function withSupabaseTls(databaseUrl, certPath) {
  if (!databaseUrl) {
    throw new Error("DATABASE_URL secret is missing.");
  }
  if (!certPath || /[?&#]/.test(certPath)) {
    throw new Error("Supabase CA certificate path is invalid.");
  }

  const url = new URL(databaseUrl);
  url.searchParams.delete("sslmode");
  url.searchParams.delete("sslrootcert");

  // pg-connection-string reads sslrootcert with readFileSync and does not decode
  // percent-encoding, so the path must keep its literal slashes.
  const base = url.toString().replace(/\?$/, "");
  const separator = base.includes("?") ? "&" : "?";
  return `${base}${separator}sslmode=verify-full&sslrootcert=${certPath}`;
}

const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  if (!process.env.GITHUB_ENV) {
    console.error("GITHUB_ENV is missing. This script is only for GitHub Actions.");
    process.exit(1);
  }

  try {
    const nextUrl = withSupabaseTls(
      process.env.DATABASE_URL,
      path.resolve("apps/services/certs/supabase-ca.crt"),
    );
    appendFileSync(process.env.GITHUB_ENV, `DATABASE_URL=${nextUrl}\n`);
    console.log("Database URL prepared for TLS. The secret value is not printed.");
  } catch (error) {
    console.error(error instanceof Error ? error.message : "Unable to prepare DATABASE_URL.");
    process.exit(1);
  }
}
