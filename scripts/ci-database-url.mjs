#!/usr/bin/env node
// Adds Supabase TLS settings to DATABASE_URL for GitHub Actions.
// The certificate is public. The connection string is a secret and is never printed.
import { appendFileSync } from "node:fs";
import path from "node:path";

const raw = process.env.DATABASE_URL;
if (!raw) {
  console.error("DATABASE_URL secret is missing.");
  process.exit(1);
}
if (!process.env.GITHUB_ENV) {
  console.error("GITHUB_ENV is missing. This script is only for GitHub Actions.");
  process.exit(1);
}

const url = new URL(raw);
url.searchParams.set("sslmode", "verify-full");
url.searchParams.set("sslrootcert", path.resolve("apps/services/certs/supabase-ca.crt"));
appendFileSync(process.env.GITHUB_ENV, `DATABASE_URL=${url.toString()}\n`);
console.log("Database URL prepared for TLS. The secret value is not printed.");
