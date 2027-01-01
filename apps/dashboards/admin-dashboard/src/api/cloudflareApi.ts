type ServiceBinding = {
  fetch: (input: Request) => Promise<Response>;
};

export async function fetchApi(url: string, init: RequestInit): Promise<Response> {
  const binding = await getApiBinding();
  if (binding) {
    return binding.fetch(
      new Request(url, {
        method: init.method,
        headers: init.headers,
        body: init.body,
      }),
    );
  }
  return fetch(url, init);
}

async function getApiBinding(): Promise<ServiceBinding | null> {
  if (process.env.DEPLOY_TARGET !== "cloudflare") {
    return null;
  }

  try {
    const { getCloudflareContext } = await import("@opennextjs/cloudflare");
    const { env } = await getCloudflareContext({ async: true });
    const api = (env as { API?: ServiceBinding }).API;
    return api ?? null;
  } catch {
    return null;
  }
}
