# GR Ordering System (老香港油鸡)

Pre-Order MVP for **老香港油鸡**. A responsive web app and installable **PWA** for taking, tracking, and reporting shop pre-orders on mobile phones and laptops.

Shop name is hardcoded for this MVP. Full technical specification: [docs/pre-order-spec.md](docs/pre-order-spec.md).

Company accounts are created only by **GR POS Management System**. There is no public Sign Up. Shop login is always **employee ID + password**. The company is resolved from the employee record. After platform login, the admin console has **Dashboard**, **Company**, and **Employee** pages. Only **Active** employees of **Active** companies can use the POS. **Invited** employees can sign in to change a temporary password, then become Active. **Inactive** and **Suspended** employees cannot sign in. A company with no employee login for 60 days becomes Inactive automatically; Suspended companies stay Suspended.

## What the app does

Staff use the app to record customer pre-orders, manage the shop menu, confirm payment, and export reports. Navigation is organized as:

- **Pre-Order** — Order Form, Order Listing, Pre-Order Menu (permission-gated)
- **Report** — Pre-Order Report
- **Setting** — Profile, General, Pre-Order, Employees (shown only with the matching permission)

## Pre-Order functions

### Navigation bar

Primary navigation covers Pre-Order (listing, form, report, menu) and Setting (General and Pre-Order).

### Order Listing

- Three tabs: **Pre-Order**, **Taken**, **Cancelled**
- Status actions: Pre-Order, Taken, Cancelled, Archived
- Create, edit, and delete orders (delete via confirmation modal)
- Search across Receipt ID, items, remarks, and related fields
- Pagination: always **20** records per page

### Order Form

- Receipt ID in format `O100000-<date>` (for example `O100000-20261227`)
  - **Auto Generate:** sequence starts at `100000` (`O100000-<YYYYMMDD>`, `O100001-<YYYYMMDD>`, …); mobile number is not required
  - **Manual Input:** staff enter the Receipt ID
- Pick Up Date & Time (`取餐日期与时间`) DateTimePicker; stored as UTC `pickup_at`
- Multiple items with quantity and unit price
- Optional modifiers from menu setup (for example Less soy sauce, No Onion)
- Free-text remarks
- Payment: auto-calculated **Sum Total**, **User Pay** input, auto-calculated **Pay Back to User** (change)
- Duplicate Receipt ID / duplicate submission guard on save
- **Self Payment Confirm** toggle: when enabled, save prompts for **Paid** or **Unpaid**; when disabled, save uses the shop **Default Payment Status** (`Paid` or `Unpaid`)

### Pre-Order Menu

CRUD for:

- Food categories (feeds the order form and report category filter)
- Menu items (name, category, price, active status)
- Optional request choices

### Settings

- **General:** Light / Dark theme; Chinese (`zh`) / English (`en`)
- **Pre-Order:** Receipt ID mode (Auto Generate vs Manual Input); Self Payment Confirm enabled / disabled; Default Payment Status (`Paid` / `Unpaid`) when Self Payment Confirm is disabled

### Pre-Order Report

- Columns: Receipt Id, Pick Up Date, Pick Up Time, Order, Sum, Paid/Unpaid, Status
- Sorting: Receipt ID, pick-up date & time, and Sum (`asc` / `desc`)
- Filtering: food category and date range (`fromDate` – `toDate`)
- Export: Excel (`.xlsx`) and PDF (`.pdf`)
- Pagination: always **20** per page

## Rebranding colors

All dashboard colors are defined once in [`apps/dashboards/company-dashboard/src/styles/colorPalette.ts`](apps/dashboards/company-dashboard/src/styles/colorPalette.ts). The admin dashboard keeps a matching copy in `apps/dashboards/admin-dashboard/src/styles/colorPalette.ts`. Light and Dark tokens use semantic names such as `success-color`, `error-color-soft`, `header-color`, `button-primary-color`, and `surface-color`. The root layout injects CSS variables from that file, and PDF/Excel exports plus the viewport theme color read the same palette.

To rebrand:

1. Edit the values in `colorPalette.ts`. Keep the token names.
2. Update `apps/dashboards/company-dashboard/public/manifest.json`, `apps/dashboards/company-dashboard/public/icon.svg`, and `apps/dashboards/company-dashboard/app/icon.svg` so the installable app matches `theme-color`, `background-color`, `accent-soft-color`, and `text-color`.
3. Do not paste new hex values into components or `global.css`. `npm test --workspace=@gr/company-dashboard` fails if `src/components` contains a raw hex color.

## Architecture

The monorepo reuses the `GRsphere` pattern: npm workspaces (`apps/services` and `apps/dashboards/*`) + Turbo, a Next.js BFF proxy, Express 4 ESM MVC, PostgreSQL, Audit Log, and a Report Query Registry. Hosting target is **Oracle Cloud Free Tier**.

| Layer | Stack |
| --- | --- |
| Company frontend | Next.js / React + PWA (`apps/dashboards/company-dashboard`, `:2000`), same-origin `/v1` client |
| Admin frontend | Next.js (`apps/dashboards/admin-dashboard`) served under `/admin` on `:2000` |
| BFF | Next.js catch-all proxy `v1/[[...path]]` → Express `:8002` |
| Backend | Node 22 + Express 4 ESM MVC (`apps/services`) |
| Data | PostgreSQL with UUID primary keys |
| Workspace | npm workspaces + Turbo |
| Runtime | Docker Compose (company `:2000` public; admin and API internal; Postgres on localhost `:5434`) |
| Hosting | Oracle Cloud Always Free (Ampere A1) + Docker Compose + Caddy. Cloudflare Worker staging for the API is documented in [docs/cloudflare-backend.md](docs/cloudflare-backend.md) |

Request flow: the browser talks only to the Next.js app. `/v1/*` is forwarded to the Express API. List and report endpoints enforce `DEFAULT_PAGE_SIZE = 20` and `MAX_PAGE_SIZE = 50`. Report queries resolve through a whitelist registry (`report_id`, `sort_by`, `sort_dir`). Writes, status changes, setting updates, and report exports append immutable `audit_logs` rows.

```text
grsphere-ordering/
├── apps/dashboards/company-dashboard/  # Shop PWA on :2000
├── apps/dashboards/admin-dashboard/    # GR POS Management under /admin on :2000
├── apps/services/     # Express 4 ESM composition root + domain services
│   ├── main.js
│   ├── items-service/     # menu, orders, settings
│   ├── report-service/    # report registry and report queries
│   ├── auth-service/      # company login, sessions, platform admin, employees
│   ├── enquiry-service/   # GDigital contact enquiries, rate limit, optional SMTP
│   └── utils-services/    # config, db, middleware, audit log
├── docker-compose.yml
├── docker-compose.dev.yml
├── turbo.json
└── package.json
```

## Docker Setup (Local Development)

Docker Compose starts all three services together so a new developer can clone the repo and run the full stack with one command.

| Service | Role | Port | Notes |
| --- | --- | --- | --- |
| `postgres` | PostgreSQL database | `127.0.0.1:5434` (host) / `:5432` (Compose) | Persistent named volume. Bound to localhost for pgAdmin |
| `services` | Express 4 ESM API | internal `:8002` | Reachable from both dashboards on the Compose network |
| `company-dashboard` | Shop Next.js / React PWA + BFF proxy | `http://localhost:2000` | Published to the host |
| `admin-dashboard` | GR POS Management Next.js app + BFF proxy | internal `:2001` | Reached through `http://localhost:2000/admin` |

The shop browser talks to `company-dashboard` on port `2000`. Company login is [http://localhost:2000/login](http://localhost:2000/login). GR POS Management is [http://localhost:2000/admin/login](http://localhost:2000/admin/login). The company app rewrites `/admin` to the admin Next.js zone. `/company/login` redirects to `/login`. Both Next.js BFF proxies forward API calls to `services:8002`. App containers still reach PostgreSQL at `postgres:5432` on the Compose network. On the host, PostgreSQL is published only on `127.0.0.1`, default port `5434` (`POSTGRES_HOST_PORT`), so it can run beside another local project that already uses `5433`.

### Connect pgAdmin

In pgAdmin, register a server with host `localhost`, port `5434` (or `POSTGRES_HOST_PORT` from `.env`), and the `POSTGRES_USER`, `POSTGRES_PASSWORD`, and `POSTGRES_DB` values from `.env`.

### Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (Windows or macOS) **or** Docker Engine + the Compose plugin (Linux)
- Node.js **22.19 or newer** when running the apps outside Docker (`nvm use` reads `.nvmrc`)
- Git

Confirm both tools are available:

```sh
docker --version
docker compose version
```

### Environment variables

Copy `.env.example` to `.env`. Compose reads these values:

| Variable | Example | Used by |
| --- | --- | --- |
| `POSTGRES_USER` | `gr_ordering` | PostgreSQL user |
| `POSTGRES_PASSWORD` | `gr_ordering` | PostgreSQL password (URL-safe) |
| `POSTGRES_DB` | `gr_ordering` | PostgreSQL database name |
| `POSTGRES_HOST_PORT` | `5434` | Host port for pgAdmin. Optional: Compose defaults to `5434` when this key is missing |
| `DATABASE_URL` | `postgresql://gr_ordering:gr_ordering@localhost:5434/gr_ordering` | API when running outside Compose |
| `API_PORT` | `8002` | API listen port outside Compose (`PORT` inside the container) |
| `CORS_ORIGINS` | `http://localhost:2000,http://127.0.0.1:2000` | API CORS allow-list |
| `ADMIN_APP_URL` | `http://127.0.0.1:2001` | Internal admin Next.js origin used by the company `/admin` rewrite |
| `AUTH_SECRET` | `change-me-local-auth-secret` | Token signing secret. Required in production |
| `PLATFORM_ADMIN_USERNAME` | `platform` | GR POS Management System login. Required in production |
| `PLATFORM_ADMIN_PASSWORD` | `change-me-platform-password` | Platform admin password. Required in production. No shared shop default password |
| `PLATFORM_ADMIN_DISPLAY_NAME` | `GR POS Management` | Platform admin display name |
| `COOKIE_SECURE` | `true` | Session cookies are HttpOnly, Secure, SameSite=Lax. Set `false` only for local HTTP |
| `POS_API_URL` | `http://127.0.0.1:8002` | Next.js BFF proxy target (`http://services:8002` in Compose) |
| `SMTP_HOST` | _(optional)_ | SMTP host for GDigital enquiry email |
| `SMTP_PORT` | _(optional)_ | SMTP port, for example `587` |
| `SMTP_USER` | _(optional)_ | SMTP username |
| `SMTP_PASSWORD` | _(optional)_ | SMTP password |
| `SMTP_FROM` | _(optional)_ | From address used when sending enquiry email |
| `ENQUIRY_RECIPIENT_EMAIL` | _(optional)_ | Inbox that receives GDigital enquiries |

Production startup fails with a clear error if `DATABASE_URL`, `AUTH_SECRET`, `PLATFORM_ADMIN_USERNAME`, or `PLATFORM_ADMIN_PASSWORD` is missing. Local `npm run dev` generates a process-only `AUTH_SECRET` and `PLATFORM_ADMIN_PASSWORD` when those two values are absent, and prints which `.env` keys to add.

SMTP variables are optional. If any of `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM`, or `ENQUIRY_RECIPIENT_EMAIL` is missing, the stack still starts and GDigital enquiries are saved in PostgreSQL without sending email.

## GDigital demo accounts

Only **GR POS Management** (`http://localhost:2000/admin`) can mark a company employee as a demo account. Open **Company Management → Employee**, then **Mark as demo**. Company users cannot set `is_demo` themselves.

After a demo employee signs in, a welcome popup appears 3 seconds later. Closing it leaves a floating **Talk to GDigital** button for that browser session. Non-demo employees never see the popup or the button.

Demo accounts can create up to **10 categories**, **10 menu items**, **10 optional requests**, and **10 orders**. The API rejects an 11th create with `403`. Editing and deleting existing records still works.

The GDigital name card reads the display name and profile picture path from [`apps/dashboards/company-dashboard/src/config/gdigitalNameCard.ts`](apps/dashboards/company-dashboard/src/config/gdigitalNameCard.ts). Replace `PLACEHOLDER_NAME_CARD_NAME` and `PLACEHOLDER_PROFILE_PICTURE_PATH` when those assets are ready. Until then the card shows a neutral avatar.

GDigital enquiry submissions go to `POST /v1/enquiries`. The API validates the name, phone, and remarks, rate-limits by IP, stores every enquiry in the `enquiries` table, and emails the recipient only when all SMTP variables are set. User input is escaped in the email body.

### Onboarding

1. Clone the repository and enter the project folder.

```sh
git clone https://github.com/Lieu0909/GR-Ordering-System.git
cd GR-Ordering-System
```

2. Copy the example environment file and adjust values if needed.

```sh
cp .env.example .env
```

3. Build images and start all three services.

```sh
docker compose up --build
```

The API applies versioned SQL migrations on startup. Existing single-shop data is attached to company `1000`. Create the Super Admin from **GR POS Management** at [http://localhost:2000/admin/login](http://localhost:2000/admin/login), then sign in at [http://localhost:2000/login](http://localhost:2000/login) with employee ID and the one-time temporary password. The first login forces a password change.

4. Open the shop app at [http://localhost:2000](http://localhost:2000) and GR POS Management at [http://localhost:2000/admin/login](http://localhost:2000/admin/login).

To run in the background:

```sh
docker compose up --build -d
```

For local hot reload, use the development overlay (this is what `start-local.bat` runs):

```sh
docker compose -f docker-compose.yml -f docker-compose.dev.yml up --build
```

After that stack is up, save a file and refresh the browser. Dashboard edits use Next.js hot reload. API and SQL edits restart the Express process.

### Windows one-click scripts

On Windows, double-click these files in the repository root (or run them from Explorer). Each script changes to the repo folder first, so the working directory is always correct.

- **`start-local.bat`** — Checks that Docker Desktop is running, copies `.env.example` to `.env` when `.env` is missing, and stops with the exact keys to add when an existing `.env` lacks `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`, `DATABASE_URL`, `AUTH_SECRET`, `PLATFORM_ADMIN_USERNAME`, or `PLATFORM_ADMIN_PASSWORD`. It then runs `docker compose -f docker-compose.yml -f docker-compose.dev.yml up --build -d --wait --remove-orphans`, opens [http://localhost:2000](http://localhost:2000) and [http://localhost:2000/admin/login](http://localhost:2000/admin/login), and pauses so you can read the status. The shop app starts with an empty menu so staff can add their own categories and dishes. This local stack mounts the source folders and hot-reloads dashboard and API changes. Rebuild again only after `package.json`, lockfile, or Dockerfile changes.
- **`stop-local.bat`** — Runs `docker compose -f docker-compose.yml -f docker-compose.dev.yml down --remove-orphans`, keeps the database volume, prints a confirmation, and pauses.
- **`deploy-services.bat`** — Deploys the API Worker `gr-ordering-api`.
- **`deploy-admin.bat`** — Deploys the admin dashboard Worker `gr-admin-dashboard`.
- **`deploy-company.bat`** — Deploys the public company dashboard Worker `pos`, then prints `https://pos.gdigitalpos.workers.dev` and `/admin/login`.
- **`deploy-all.bat`** — Runs the three deploy scripts in that order and stops at the first failure.

Start Docker Desktop before `start-local.bat`. If Docker is not running, the script prints a reminder and exits.

The deploy scripts are for Cloudflare, not for the local Docker stack. Double-click one, or run it from any folder. Each script changes to the repository root first. Before deploying, it checks that Node.js is 22.19 or newer and that Wrangler is logged in (`npx wrangler whoami`). If a check fails, it prints what to do and stops. Run `npm install` from the repository root after pulling, and run `npx wrangler login` once. These scripts do not contain secrets and do not set Worker secrets. Set `AUTH_SECRET`, `PLATFORM_ADMIN_USERNAME`, and `PLATFORM_ADMIN_PASSWORD` with `wrangler secret put`, as described in [docs/cloudflare-backend.md](docs/cloudflare-backend.md). Deploy order and the public URL are in [docs/cloudflare-dashboards.md](docs/cloudflare-dashboards.md).

Production deploys should come from GitHub, not from a laptop. After the `production` environment secrets are set, a push to `main` runs `.github/workflows/deploy-cloudflare.yml`. That workflow checks the code, migrates Supabase, deploys the API, admin dashboard, and `pos` Worker, then checks `/v1/health`. The `deploy-*.bat` scripts remain a manual backup. Setup steps are in [docs/cloudflare-dashboards.md](docs/cloudflare-dashboards.md).

### Logs, stop, and reset

View logs for every service, or for one service:

```sh
docker compose logs -f
docker compose logs -f company-dashboard
docker compose logs -f admin-dashboard
docker compose logs -f services
docker compose logs -f postgres
```

Stop containers and keep the database volume:

```sh
docker compose down
```

Stop containers **and delete the database volume** (full local reset):

```sh
docker compose down -v
```

To clear menu, orders, and audit rows while keeping the schema, run the optional reset command. This is destructive and is never applied automatically. The command refuses to run unless `--confirm` is passed:

```sh
docker compose exec services npm run reset-db -- --confirm
```

### Local npm workflow

```sh
npm install
npm run build
npm test
npm run lint
```

Run the API and web app separately when PostgreSQL is already available:

```sh
npm run migrate --workspace=@gr/services
npm run dev --workspace=@gr/services
npm run dev --workspace=@gr/company-dashboard
npm run dev --workspace=@gr/admin-dashboard
```

Keep both dashboards running. Open the shop at `http://localhost:2000` and GR POS Management at `http://localhost:2000/admin/login`. The admin process still listens on internal port `2001` so the company app can rewrite `/admin`.

Optional destructive reset for a local database that already has data. The command prints a warning and exits unless `--confirm` is passed:

```sh
npm run reset-db --workspace=@gr/services -- --confirm
```

## Development To-Do List

Use this checklist to continue the MVP after the docs land. Mark items done as the scaffold and features ship.

### Phase 0 — Quick decisions

- [ ] Choose the domain for `grsphere-ordering`: free `*.pages.dev` / `*.vercel.app` + tunnel or DuckDNS, or `ordering.grsphere.com` on a registered `grsphere.com`
- [x] Staff add their own categories, items, prices, and optional request choices; the app no longer ships dummy seed data
- [ ] Decide where **Archived** orders appear (fourth listing tab, filter, or separate view)

### Phase 1 — Docker & monorepo setup

- [x] Initialize npm workspaces (`apps/services`, `apps/dashboards/*`) + Turbo (`turbo.json`, root `package.json`)
- [x] Add Dockerfiles for `apps/dashboards/company-dashboard`, `apps/dashboards/admin-dashboard`, and `apps/services`
- [x] Add `docker-compose.yml` that starts PostgreSQL (`postgres`, `:5432`, persistent volume), Express (`services`, `:8002`), company dashboard (`:2000`), and admin dashboard (internal `:2001`, public `/admin` on `:2000`) together
- [x] Add `.env.example` and document required variables
- [x] Add PostgreSQL migrations and a local migrate path. Dummy seed data was removed; use the optional `reset-db` command only when a full local wipe is intended.

### Phase 2 — Backend API (`apps/services`)

- [x] Scaffold Express 4 ESM MVC (`main.js` composition root, `items-service`, `report-service`, `auth-service`, `utils-services`)
- [x] Add global constants, including `DEFAULT_PAGE_SIZE = 20` and `MAX_PAGE_SIZE = 50`
- [x] Implement the Audit Log service and write an `audit_logs` row on create, update, status change, delete, setting change, and report export
- [x] Implement the Setting API (theme, language, Receipt ID mode, Self Payment Confirm)
- [x] Implement Menu CRUD (categories, items, optional request choices)
- [x] Implement Pre-Order CRUD with duplicate Receipt ID guard and `O100000-<date>` sequence
- [x] Implement Report Query Registry (`GET_ALL_ORDER_REPORT`) with sorting, category and date-range filters, pagination, and Excel/PDF export

### Phase 3 — Frontend (`apps/dashboards/company-dashboard`)

- [x] Scaffold Next.js / React PWA (`manifest.json`, service worker) and the `/v1` BFF proxy
- [x] Build the navigation bar (Pre-Order, Report, Menu, Setting)
- [x] Add Light / Dark theme and Chinese / English i18n
- [x] Add reusable `components/` (buttons, modals, layout) and the `api/` client layer
- [x] Build Setting pages (General and Pre-Order)
- [x] Build Pre-Order Menu CRUD
- [x] Build the 3-tab Order Listing with search, archive, edit, delete, and pagination
- [x] Build the Order Form, including Self Payment Confirm toggle, sum/change, modifiers, and remarks
- [x] Build the Pre-Order Report (sort, filter, export, pagination)

### Phase 4 — Free hosting & launch

- [ ] Provision an Oracle Cloud Always Free Ampere A1 VM
- [ ] Run Docker Compose on the VM and put Caddy in front for automatic HTTPS
- [ ] Point the chosen domain at the stack
- [ ] Smoke-test the installed PWA on a phone and the web app on a laptop

## Specification

The complete Pre-Order MVP specification is in **[docs/pre-order-spec.md](docs/pre-order-spec.md)**.

Cloudflare Worker staging for the Express API (Hyperdrive + Wrangler) is in **[docs/cloudflare-backend.md](docs/cloudflare-backend.md)**. Dashboard Workers (OpenNext + service bindings) are in **[docs/cloudflare-dashboards.md](docs/cloudflare-dashboards.md)**.
