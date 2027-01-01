# Run the backend on Cloudflare Workers

This guide is for Windows PowerShell. It starts the existing Express API (`@gr/services`) as a Cloudflare Worker and connects it to Supabase PostgreSQL through Hyperdrive.

The Docker / local Node path is unchanged: `main.js` still uses `DATABASE_URL`, a connection pool, and migrations on startup.

The Worker does **not** run migrations. Apply them yourself before the first Worker request, the same way you already did:

```powershell
npm run migrate --workspace @gr/services
```

Employee IDs now belong to the company code block. Company 1000 uses 1001-1999, company 2000 uses 2001-2999, and so on. Migration `013_employee_id_blocks.sql` renumbers any existing employee whose ID is outside that block. The employee UUID stays the same, so sessions and other records stay linked, but that person must log in with the **new** employee ID.

Find the new IDs with:

```sql
SELECT c.code AS company_code, e.name, e.employee_id
FROM employees e
JOIN companies c ON c.id = e.company_id
ORDER BY c.code, e.employee_id;
```

Run the migration against Supabase **before** deploying the backend. The GitHub deploy workflow does this automatically with the `DATABASE_URL` secret. For a manual backup, set `DATABASE_URL` to the Supabase Session pooler connection string, then run `npm run migrate --workspace @gr/services`. After that, deploy with `deploy-services.bat`. The Cloudflare Worker does not run migrations itself. GitHub setup is in [cloudflare-dashboards.md](cloudflare-dashboards.md).

## What you need first

- Node.js **22.19 or newer**. Wrangler 4.177 requires Node `>=22.19.0`. Docker images use Node 22 as well, because the installed Cloudflare packages hoist an `undici` release that needs Node's zstd support.
- A Cloudflare account that already has Hyperdrive config `gdigital-pos-staging`
- Repo dependencies installed from the repository root: `npm install`

After you pull this branch or `main`, run `npm install` again. Wrangler is a `@gr/services` devDependency, so an old `node_modules` folder will not have it.

Confirm Node:

```powershell
node -v
```

You want `v22.19.0` or higher.

The Hyperdrive ID is already in `apps/services/wrangler.jsonc`. It is `f961622b853247358326f26c8033b0f0` for config `gdigital-pos-staging`. The ID is not a secret. You can confirm it in the Cloudflare dashboard under Hyperdrive, or with:

```powershell
npx wrangler login
npx wrangler hyperdrive list
```

## 1. Check the Hyperdrive ID

Open `apps/services/wrangler.jsonc`. The Hyperdrive binding should already contain:

```jsonc
"id": "f961622b853247358326f26c8033b0f0"
```

Do not put the database password in `wrangler.jsonc`.

## 2. Create local Worker secrets

From the repository root:

```powershell
Copy-Item apps\services\.dev.vars.example apps\services\.dev.vars
```

Edit `apps/services/.dev.vars` and set real local values for:

- `AUTH_SECRET`
- `PLATFORM_ADMIN_USERNAME`
- `PLATFORM_ADMIN_PASSWORD`

`COOKIE_SECURE=false` is already in the example file so login cookies work on `http://localhost`.

`.dev.vars` is gitignored. Do not commit it.

## 3. Give wrangler dev a database URL

`npx wrangler dev` runs the Worker on your PC. It does not use the live Hyperdrive pool unless you opt into a remote binding. Set a local connection string instead.

For the local Docker Postgres from `.env.example`, use **`127.0.0.1`**, not `localhost`:

```powershell
$env:CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE = "postgresql://gr_ordering:gr_ordering@127.0.0.1:5434/gr_ordering"
```

For Supabase, use the **direct** database connection string and add SSL:

```powershell
$env:CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE = "postgresql://USER:PASSWORD@HOST:5432/postgres?sslmode=require"
```

This environment variable lasts only for the current PowerShell window. The password stays on your machine. It is not written into git.

If you skip this variable, `wrangler dev` stops and asks for a local Hyperdrive connection string.

## 4. Start the Worker locally

From the repository root:

```powershell
npm run cf:dev --workspace @gr/services
```

`npm run cf:dev` bundles the `.sql` query files into `apps/services/worker/bundledQueries.generated.js` and applies a Worker-only packaging fix for Express 4. That generated file is gitignored. Prefer this script over a bare `npx wrangler dev`.

If you do run Wrangler yourself from `apps/services`, run this first:

```powershell
npm run cf:bundle --workspace @gr/services
npx wrangler dev
```

Wrangler usually prints `http://localhost:8787`. Leave that window open.

## 5. Test health and login

Open a second PowerShell window.

Health check (this also checks the database):

```powershell
Invoke-RestMethod http://localhost:8787/v1/health
```

You want `status` = `ok` and `database` = `up`.

Platform admin login (use the username and password from `.dev.vars`):

```powershell
Invoke-RestMethod -Method Post -Uri http://localhost:8787/v1/platform/login -ContentType "application/json" -Body '{"username":"platform","password":"change-me-platform-password"}'
```

Shop login uses employee ID + password:

```powershell
Invoke-RestMethod -Method Post -Uri http://localhost:8787/v1/auth/login -ContentType "application/json" -Body '{"employee_id":100000,"password":"your-employee-password"}'
```

The first request after startup also creates or updates the platform admin from those env vars, the same as `main.js`.

## Troubleshooting

**`Worker database connection failed: connection attempt failed`**

Docker publishes Postgres only on `127.0.0.1:5434`. On Windows, `localhost` can resolve to IPv6 `::1`, which that bind does not accept. Set the connection string host to `127.0.0.1` and start `cf:dev` again in that same PowerShell window.

**`wrangler` is not recognized, or Wrangler says Node is too old**

Run `npm install` from the repository root after pulling. Then check `node -v`. Wrangler needs Node 22.19 or newer.

**`bundledQueries.generated.js` is missing**

Run `npm run cf:dev --workspace @gr/services` or `npm run cf:bundle --workspace @gr/services`. Tests and build also generate this file.

## 6. Secrets for a later deploy

Do not deploy from this step unless you mean to. When you are ready, set production secrets with Wrangler. These values must **not** go in `wrangler.jsonc`:

```powershell
cd apps\services
npx wrangler secret put AUTH_SECRET
npx wrangler secret put PLATFORM_ADMIN_USERNAME
npx wrangler secret put PLATFORM_ADMIN_PASSWORD
```

Optional later:

```powershell
npx wrangler secret put PLATFORM_ADMIN_DISPLAY_NAME
npx wrangler secret put CORS_ORIGINS
```

`PLATFORM_ADMIN_USERNAME` is not as sensitive as the password, but it still belongs in Worker env / secrets rather than source control.

## What stays the same

- Routes are still `/health`, `/v1/health`, `/v1/auth/login`, and the rest of the Express API.
- SQL still lives in `.sql` files. The Worker build copies those query files into a generated bundle so the Worker does not read the disk.
- Password hashing is still scrypt. It was not weakened for Workers.

## Known limits on Workers (this step)

- **Workers Paid is required for login.** Free Workers allow about 10 ms of CPU per request. scrypt password checks take much longer than that. Use the Workers Paid plan. Do not lower the hash cost.
- **SMTP / nodemailer does not work on Workers.** Enquiries still save. Email is skipped until a later step switches to an email API.
- **Express 4 needs a packaging fix on Workers.** `iconv-lite` marks Node stream helpers as browser-unsafe, and Wrangler then crashes at startup. `npm run cf:dev` / `cf:deploy` removes that browser stub in the local install. The Docker / Node server is unchanged.
- **Images are still stored as data URLs or http(s) links in Postgres.** R2 comes later.
- **After the dashboard step, this API Worker has no public URL.** `wrangler.jsonc` sets `workers_dev` to `false`. The company dashboard reaches it through a service binding. Local `wrangler dev` is unchanged.
- **`wrangler dev` with a local connection string talks straight to Postgres.** Hyperdrive pooling and caching apply after deploy (or with a remote Hyperdrive binding).
- Local Node (`npm run dev --workspace @gr/services`) and Docker Compose are still the everyday development path if you do not need to test the Worker.

## What's next

1. Put production secrets in with `wrangler secret put` (step above).
2. Host the dashboards with OpenNext. See [cloudflare-dashboards.md](cloudflare-dashboards.md). Deploy the API first, then admin, then the company dashboard.
3. Store uploaded images in R2.
4. Send enquiry email through an email API instead of SMTP.
