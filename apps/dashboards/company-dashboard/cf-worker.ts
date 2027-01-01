// Custom entry so /admin stays on the public company Worker while the admin app
// itself has no public URL. OpenNext generates .open-next/worker.js at build time.
// @ts-expect-error generated file
import { default as handler } from "./.open-next/worker.js";

type DashboardEnv = {
  ADMIN_DASHBOARD?: { fetch: (request: Request) => Promise<Response> };
};

const worker = {
  async fetch(request: Request, env: DashboardEnv, ctx: unknown) {
    const url = new URL(request.url);
    if (url.pathname === "/admin" || url.pathname.startsWith("/admin/")) {
      if (!env.ADMIN_DASHBOARD) {
        return Response.json({ detail: "Admin dashboard is unavailable" }, { status: 502 });
      }
      return env.ADMIN_DASHBOARD.fetch(request);
    }
    return handler.fetch(request, env, ctx);
  },
};

export default worker;

// @ts-expect-error generated file
export { DOQueueHandler, DOShardedTagCache } from "./.open-next/worker.js";
