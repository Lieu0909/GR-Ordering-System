# Run the dashboards on Cloudflare Workers

This guide is for Windows PowerShell. It puts both Next.js dashboards on Cloudflare Workers and keeps the Express API private.

- Public website: company dashboard Worker `gr-company-dashboard`
- `/admin` on that same website is forwarded to the admin Worker `gr-admin-dashboard`
- `/v1` and `/admin/v1` are forwarded to the API Worker `gr-ordering-api` through service bindings
- The API and admin Workers have no public URL

Local Docker is unchanged. `start-local.bat` still serves the shop on port 2000 and the admin app on internal port 2001.

Do these steps only after the backend Worker from [cloudflare-backend.md](cloudflare-backend.md) can talk to Hyperdrive.

## What you need first

- Node.js **22.19 or newer** (`node -v`)
- `npm install` from the repository root after pulling
- Wrangler login: `npx wrangler login`
- Backend secrets already set with `wrangler secret put` (`AUTH_SECRET`, `PLATFORM_ADMIN_USERNAME`, `PLATFORM_ADMIN_PASSWORD`)
- Workers Paid. OpenNext bundles and scrypt login are a poor fit for the Free plan size and CPU limits.

The public URL will look like:

```text
https://gr-company-dashboard.<your-subdomain>.workers.dev
```

Shop login: `https://gr-company-dashboard.<your-subdomain>.workers.dev/login`  
Admin login: `https://gr-company-dashboard.<your-subdomain>.workers.dev/admin/login`

Cloudflare shows the exact hostname after the company Worker is deployed.

## How the pieces connect

```text
Browser
  -> https://gr-company-dashboard.<subdomain>.workers.dev
       /login, /dashboard, ...     company dashboard Worker
       /admin/*                    admin dashboard Worker (private)
       /v1/*                       API Worker (private)
       /admin/v1/*                 admin Worker, then API Worker (private)
```

The browser only talks to the company Worker. Login cookies stay on that one HTTPS origin (`Path=/`, `SameSite=Lax`, `Secure` in production). The dashboards do not call the API from the browser, so CORS is not required for the deployed site.

`COOKIE_SECURE` on the API Worker should stay unset or `true` after deploy, because `workers.dev` is HTTPS. Use `COOKIE_SECURE=false` only for local HTTP.

## Deploy order

Deploy the private Workers first. A service binding fails if the target Worker does not exist yet.

1. Backend API
2. Admin dashboard
3. Company dashboard

Do not deploy from this guide unless you mean to. The commands below are the real deploy commands.

### 1. Deploy the backend

Follow [cloudflare-backend.md](cloudflare-backend.md) for Hyperdrive and secrets. Then:

```powershell
cd apps\services
npm run cf:deploy
```

`apps/services/wrangler.jsonc` sets `workers_dev` to `false`, so this deploy does not publish a public `workers.dev` URL for `gr-ordering-api`. If an earlier deploy already created that public URL, this setting turns it off.

Local `npm run cf:dev --workspace @gr/services` still works. `wrangler dev` is local only.

### 2. Deploy the admin dashboard

```powershell
cd ..\dashboards\admin-dashboard
npm run cf:deploy
```

The admin Worker is named `gr-admin-dashboard`. It also has `workers_dev` false.

### 3. Deploy the company dashboard

```powershell
cd ..\company-dashboard
npm run cf:deploy
```

Copy the `workers.dev` URL from the deploy output.

## Test login

1. Open `https://gr-company-dashboard.<your-subdomain>.workers.dev/v1/health`  
   You want `"status":"ok"` and `"database":"up"`.
2. Open `/login` and sign in with a shop employee ID and password.
3. Open `/admin/login` and sign in with the platform admin username and password.

If login succeeds and the next page stays signed in, cookies are working on the public origin.

## Local Cloudflare preview

Everyday local work can stay on Docker or `next dev`. To preview the Workers runtime:

1. Start the API Worker (`apps/services`, `npm run cf:dev`) with the Hyperdrive local connection string from the backend guide.
2. In a second window, start the admin Worker: `npm run cf:dev --workspace @gr/admin-dashboard`
3. In a third window, start the company Worker: `npm run cf:dev --workspace @gr/company-dashboard`

The company preview is the public entry. `/admin` is forwarded to the admin Worker. API calls use the `API` service binding when that binding is present. If the binding is missing, the dashboards fall back to `POS_API_URL` (default `http://127.0.0.1:8002`).

## Rollback

Cloudflare keeps previous Worker versions.

```powershell
cd apps\dashboards\company-dashboard
npx wrangler deployments list
npx wrangler rollback
```

Roll back the company Worker first if the public site is broken. Roll back admin or API only if that private Worker is the cause. Use the same commands in `apps/dashboards/admin-dashboard` or `apps/services`.

You can also open the Worker in the Cloudflare dashboard and roll back from Deployments.

## Known limits

- **Workers Paid is expected.** Free Workers have a small compressed size limit (about 3 MB). OpenNext Next.js Workers are often larger than that. Paid raises the limit (about 10 MB). Login still needs Paid because of scrypt CPU time.
- **The API has no public URL after this setup.** Tools that called `gr-ordering-api.<subdomain>.workers.dev` directly must go through the company site `/v1` instead.
- **Image uploads still store data URLs or http(s) links in Postgres.** R2 is the next step. Large photos can still hit request size limits.
- **Excel and PDF export run in the browser** (`exceljs`, `jspdf`). They do not need the Worker filesystem.
- **SMTP email still does not send from the API Worker.** Enquiries save; mail waits for the email-API step.
- **OpenNext preview needs a successful `cf:build`.** If `.open-next` is missing, run `npm run cf:build` in that dashboard folder.
- Node.js middleware is not supported by the OpenNext adapter. These dashboards do not use it.

## What's next

1. Store uploaded images in R2.
2. Send enquiry email through an email API instead of SMTP.
