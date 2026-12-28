const POS_API_URL = process.env.POS_API_URL ?? "http://127.0.0.1:8002";

export function upstreamPath(path?: string[]) {
  if (!path?.length) return "/";
  if (path.some((segment) => segment === "" || segment === "." || segment === "..")) {
    return null;
  }
  return `/${path.map((segment) => encodeURIComponent(segment)).join("/")}`;
}

export async function forwardToApi(incoming: Request, path?: string[]) {
  const upstream = upstreamPath(path);
  if (!upstream) {
    return Response.json({ detail: "Invalid path" }, { status: 400 });
  }

  const base = POS_API_URL.replace(/\/$/, "");
  const search = new URL(incoming.url).search;
  const method = incoming.method.toUpperCase();
  const sendBody = method !== "GET" && method !== "HEAD";
  const contentType = incoming.headers.get("content-type");
  const apiPath = upstream === "/" ? "/" : `/v1${upstream}`;

  let upstreamResponse: Response;
  try {
    upstreamResponse = await fetch(`${base}${apiPath}${search}`, {
      method,
      headers: contentType ? { "content-type": contentType } : undefined,
      body: sendBody ? await incoming.arrayBuffer() : undefined,
    });
  } catch {
    return Response.json({ detail: "API service is unavailable" }, { status: 502 });
  }

  return new Response(await upstreamResponse.arrayBuffer(), {
    status: upstreamResponse.status,
    headers: {
      "content-type": upstreamResponse.headers.get("content-type") ?? "application/json",
    },
  });
}
