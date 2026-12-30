export const QUERY_DIR_MARKERS = Object.freeze([
  "auth-service/src/queries",
  "enquiry-service/src/queries",
  "items-service/src/queries",
  "report-service/src/queries",
  "utils-services/src/db/queries",
]);

let bundledQueries = null;

export function registerBundledQueries(map) {
  bundledQueries = map && typeof map === "object" ? map : null;
}

export function clearBundledQueries() {
  bundledQueries = null;
}

export function isQueryBundleRegistered() {
  return bundledQueries != null;
}

function markerFor(queriesDir) {
  const normalized = String(queriesDir || "").replaceAll("\\", "/");
  return (
    QUERY_DIR_MARKERS.find((marker) => normalized === marker || normalized.endsWith(`/${marker}`)) || null
  );
}

export function getBundledQuery(queriesDir, fileName) {
  if (!bundledQueries) {
    return null;
  }

  const marker = markerFor(queriesDir);
  if (marker) {
    const sql = bundledQueries[`${marker}/${fileName}`];
    if (typeof sql === "string") {
      return sql;
    }
  }

  // Wrangler rewrites module paths, so the original queries folder may be gone.
  // Runtime query file names are unique, which makes a filename fallback safe.
  const matches = Object.entries(bundledQueries).filter(([key]) => key.endsWith(`/${fileName}`));
  return matches.length === 1 && typeof matches[0][1] === "string" ? matches[0][1] : null;
}
