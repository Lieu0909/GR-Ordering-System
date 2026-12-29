import { forwardToApi } from "@/api/proxy";

export const dynamic = "force-dynamic";

async function proxy(request: Request, context: { params: Promise<{ path?: string[] }> }) {
  const { path } = await context.params;
  return forwardToApi(request, path);
}

export const GET = proxy;
export const POST = proxy;
export const PUT = proxy;
export const PATCH = proxy;
export const DELETE = proxy;
