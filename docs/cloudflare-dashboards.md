# Run the dashboards on Cloudflare Workers

This guide is for Windows PowerShell. It puts both Next.js dashboards on Cloudflare Workers and keeps the Express API private.

- Public website: company dashboard Worker `pos`
- `/admin` on that same website is forwarded to the admin Worker `gr-admin-dashboard`
- `/v1` and `/admin/v1` are forwarded to the API Worker `gr-ordering-api` through service bindings
- The API and admin Workers have no public URL

Local Docker still serves the shop on port 2000 and the admin app on internal port 2001. The Docker images use Node 22 (`node:22-bookworm-slim`, Node 22.19 or newer) so the dashboard containers can load the `undici` version installed with Wrangler and OpenNext.

Cloudflare commands set `DEPLOY_TARGET=cloudflare` through `scripts/with-cloudflare-target.mjs`. Docker and `next dev` leave that variable unset, so Next never loads OpenNext on the Docker/Node path. Do not set `DEPLOY_TARGET` in `.env` or Compose. The dashboard `wrangler.jsonc` files also set `DEPLOY_TARGET=cloudflare` so the deployed Workers use the API service binding.

Do these steps only after the backend Worker from [cloudflare-backend.md](cloudflare-backend.md) can talk to Hyperdrive.

## What you need first

- Node.js **22.19 or newer** (`node -v`)
- `npm install` from the repository root after pulling
- Wrangler login: `npx wrangler login`
- Backend secrets already set with `wrangler secret put` (`AUTH_SECRET`, `PLATFORM_ADMIN_USERNAME`, `PLATFORM_ADMIN_PASSWORD`)
- Workers Paid. OpenNext bundles and scrypt login are a poor fit for the Free plan size and CPU limits.

The public URL is:

```text
https://pos.gdigitalpos.workers.dev
```

Shop login: `https://pos.gdigitalpos.workers.dev/login`  
Admin login: `https://pos.gdigitalpos.workers.dev/admin/login`

## How the pieces connect

```text
Browser
  -> https://pos.gdigitalpos.workers.dev
       /login, /dashboard, ...     company dashboard Worker (pos)
       /admin/*                    admin dashboard Worker (private)
       /v1/*                       API Worker (private)
       /admin/v1/*                 admin Worker, then API Worker (private)
```

The browser only talks to the `pos` Worker. Login cookies stay on that one HTTPS origin (`Path=/`, `SameSite=Lax`, `Secure` in production). The dashboards do not call the API from the browser, so CORS is not required for the deployed site.

`COOKIE_SECURE` on the API Worker should stay unset or `true` after deploy, because `workers.dev` is HTTPS. Use `COOKIE_SECURE=false` only for local HTTP.

## Windows deploy scripts

On Windows you can double-click these files in the repository root. They also work if you run them from another folder, because each script first changes to the folder that contains the script.

1. `deploy-services.bat` deploys `apps/services` with `npm run cf:deploy`.
2. `deploy-admin.bat` deploys `apps/dashboards/admin-dashboard` with `npm run cf:deploy`.
3. `deploy-company.bat` deploys `apps/dashboards/company-dashboard` with `npm run cf:deploy`. That Worker is the public site `pos`.
4. `deploy-all.bat` runs those three scripts in the same order and stops at the first failure.

Before a deploy, the script checks Node.js 22.19 or newer and runs `npx wrangler whoami`. If Node is too old, or Wrangler is missing or not logged in, the script prints the next step and stops. Run `npm install` from the repository root after pulling. Run `npx wrangler login` once.

The dashboard `cf:deploy` scripts already set `DEPLOY_TARGET=cloudflare`, so the batch files do not set it again. The API deploy does not use that variable.

These scripts do not contain secrets and do not upload secrets. Keep using `wrangler secret put` for `AUTH_SECRET`, `PLATFORM_ADMIN_USERNAME`, and `PLATFORM_ADMIN_PASSWORD`.

After a successful company deploy, the script prints:

```text
https://pos.gdigitalpos.workers.dev
https://pos.gdigitalpos.workers.dev/admin/login
```

Each script pauses at the end so you can read the result. `deploy-all.bat` pauses once, after the last step or after the step that failed.

The PowerShell commands below do the same deploys if you prefer to type them.

## Deploy order

Deploy the private Workers first. A service binding fails if the target Worker does not exist yet.

1. Backend API
2. Admin dashboard
3. Company dashboard (`pos`)

Do not deploy from this guide unless you mean to. The commands below are the real deploy commands.

### 1. Deploy the backend

Before `deploy-services.bat`, run the database migration on Supabase. Employee IDs that were outside the company block are renumbered, and those employees must log in with the new ID. See [cloudflare-backend.md](cloudflare-backend.md).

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

The public Worker name is `pos`. After this deploy, the site is `https://pos.gdigitalpos.workers.dev`.

### 4. Delete the old public Worker

If an earlier deploy created `gr-company-dashboard`, delete it only after `https://pos.gdigitalpos.workers.dev` is live and login works:

```powershell
npx wrangler delete --name gr-company-dashboard
```

## Test login

1. Open `https://pos.gdigitalpos.workers.dev/v1/health`  
   You want `"status":"ok"` and `"database":"up"`.
2. Open `https://pos.gdigitalpos.workers.dev/login` and sign in with a shop employee ID and password.
3. Open `https://pos.gdigitalpos.workers.dev/admin/login` and sign in with the platform admin username and password.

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

Roll back the `pos` Worker first if the public site is broken. Roll back admin or API only if that private Worker is the cause. Use the same commands in `apps/dashboards/admin-dashboard` or `apps/services`.

You can also open the Worker in the Cloudflare dashboard and roll back from Deployments.

## Known limits

- **Workers Paid is expected.** Free Workers have a small compressed size limit (about 3 MB). OpenNext Next.js Workers are often larger than that. Paid raises the limit (about 10 MB). Login still needs Paid because of scrypt CPU time.
- **The API has no public URL after this setup.** Tools that called `gr-ordering-api.<subdomain>.workers.dev` directly must go through `https://pos.gdigitalpos.workers.dev/v1` instead.
- **Image uploads still store data URLs or http(s) links in Postgres.** R2 is the next step. Large photos can still hit request size limits.
- **Excel and PDF export run in the browser** (`exceljs`, `jspdf`). They do not need the Worker filesystem.
- **SMTP email still does not send from the API Worker.** Enquiries save; mail waits for the email-API step.
- **OpenNext preview needs a successful `cf:build`.** If `.open-next` is missing, run `npm run cf:build` in that dashboard folder.
- Node.js middleware is not supported by the OpenNext adapter. These dashboards do not use it.

## What's next

1. Store uploaded images in R2.
2. Send enquiry email through an email API instead of SMTP.
