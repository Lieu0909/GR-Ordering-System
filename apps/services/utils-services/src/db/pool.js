import pg from "pg";
import { readQuery } from "./readQuery.js";

const { Pool } = pg;

export function createPool(databaseUrl = process.env.DATABASE_URL) {
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is required");
  }

  return new Pool({
    connectionString: databaseUrl,
    max: 10,
    connectionTimeoutMillis: 5000,
  });
}

export async function waitForDatabase(pool, { attempts = 20, delayMs = 1000 } = {}) {
  let lastError;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      await checkDatabase(pool);
      return;
    } catch (error) {
      lastError = error;
      console.error(`Database not ready (attempt ${attempt}/${attempts})`);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
  throw lastError;
}

export async function checkDatabase(pool) {
  await pool.query(await readQuery("check_database.sql"));
}
