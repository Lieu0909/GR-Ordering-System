import { fetchApi } from "./cloudflareApi";

const POS_API_URL = process.env.POS_API_URL ?? "http://127.0.0.1:8002";

export function upstreamPath(path?: string[]) {
  if (!path?.length) return "/";
  if (path.some((segment) => segment === "" || segment === "." || segment === "..")) {
    return null;
  }
  return `/${path.map((segment) => encodeURIComponent(segment)).join("/")}`;
}

function copySetCookie(from: Headers, to: Headers) {
  const cookies = typeof from.getSetCookie === "function" ? from.getSetCookie() : [];
  if (cookies.length) {
    for (const cookie of cookies) to.append("set-cookie", cookie);
    return;
  }
  const single = from.get("set-cookie");
  if (single) to.append("set-cookie", single);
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
  const cookie = incoming.headers.get("cookie");
  const forwardedFor = incoming.headers.get("x-forwarded-for");
  const userAgent = incoming.headers.get("user-agent");
  const apiPath = upstream === "/" ? "/" : `/v1${upstream}`;

  const headers = new Headers();
  if (contentType) headers.set("content-type", contentType);
  if (cookie) headers.set("cookie", cookie);
  if (forwardedFor) headers.set("x-forwarded-for", forwardedFor);
  if (userAgent) headers.set("user-agent", userAgent);

  let upstreamResponse: Response;
  try {
    upstreamResponse = await fetchApi(`${base}${apiPath}${search}`, {
      method,
      headers,
      body: sendBody ? await incoming.arrayBuffer() : undefined,
    });
  } catch {
    return Response.json({ detail: "API service is unavailable" }, { status: 502 });
  }

  const responseHeaders = new Headers();
  responseHeaders.set("content-type", upstreamResponse.headers.get("content-type") ?? "application/json");
  copySetCookie(upstreamResponse.headers, responseHeaders);

  return new Response(await upstreamResponse.arrayBuffer(), {
    status: upstreamResponse.status,
    headers: responseHeaders,
  });
}
