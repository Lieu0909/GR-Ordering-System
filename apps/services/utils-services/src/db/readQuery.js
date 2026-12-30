import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { getBundledQuery } from "./queryBundle.js";

export function createReadQuery(queriesDir) {
  const cache = new Map();

  return async function readQuery(fileName) {
    if (
      typeof fileName !== "string" ||
      !fileName.endsWith(".sql") ||
      fileName.includes("..") ||
      fileName.includes("/") ||
      fileName.includes("\\")
    ) {
      throw new Error(`Invalid query file: ${fileName}`);
    }

    const cached = cache.get(fileName);
    if (cached) {
      return cached;
    }

    const bundled = getBundledQuery(queriesDir, fileName);
    if (bundled != null) {
      cache.set(fileName, bundled);
      return bundled;
    }

    const sql = (await readFile(path.join(queriesDir, fileName), "utf8")).trim();
    cache.set(fileName, sql);
    return sql;
  };
}

export function applyQueryTokens(sql, tokens = {}) {
  return Object.entries(tokens).reduce(
    (current, [key, value]) => current.replaceAll(`{{${key}}}`, String(value)),
    sql,
  );
}

const queriesDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "queries");

export const readQuery = createReadQuery(queriesDir);
