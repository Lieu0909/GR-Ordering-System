export function isCloudflareWorker() {
  return globalThis.navigator?.userAgent === "Cloudflare-Workers";
}
