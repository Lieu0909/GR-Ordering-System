export function applyWorkerEnv(env = {}) {
  for (const [key, value] of Object.entries(env)) {
    if (typeof value === "string") {
      process.env[key] = value;
    }
  }
}

export function hyperdriveConnectionString(env = {}) {
  const connectionString = env?.HYPERDRIVE?.connectionString;
  return typeof connectionString === "string" && connectionString.trim() ? connectionString : "";
}
