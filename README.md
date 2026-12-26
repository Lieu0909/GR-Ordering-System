# GR Ordering System (老香港油鸡)

Pre-Order MVP for **老香港油鸡**. A responsive web app and installable **PWA** for taking, tracking, and reporting shop pre-orders on mobile phones and laptops.

Shop name is hardcoded for this MVP. Full technical specification: [docs/pre-order-spec.md](docs/pre-order-spec.md).

## What the app does

Staff use the app to record customer pre-orders, manage the shop menu, confirm payment, and export reports. Navigation is organized as:

- **Pre-Order** — Order Listing & Order Form, Pre-Order Report, Pre-Order Menu
- **Setting** — General, Pre-Order

## Pre-Order functions

### Navigation bar

Primary navigation covers Pre-Order (listing, form, report, menu) and Setting (General and Pre-Order).

### Order Listing

- Three tabs: **Pre-Order**, **Taken**, **Cancelled**
- Status actions: Pre-Order, Taken, Cancelled, Archived
- Create, edit, and delete orders (delete via confirmation modal)
- Search across Receipt ID, items, remarks, and related fields
- Pagination: default **20** records per page, max **50**

### Order Form

- Receipt ID in format `O100000-<date>` (for example `O100000-20261227`)
  - **Auto Generate:** sequence starts at `100000` (`O100000-<YYYYMMDD>`, `O100001-<YYYYMMDD>`, …); mobile number is not required
  - **Manual Input:** staff enter the Receipt ID
- Pick-up date and pick-up time
- Multiple items with quantity and unit price
- Optional modifiers from menu setup (for example Less soy sauce, No Onion)
- Free-text remarks
- Payment: auto-calculated **Sum Total**, **User Pay** input, auto-calculated **Pay Back to User** (change)
- Duplicate Receipt ID / duplicate submission guard on save
- **Self Payment Confirm** toggle: when enabled, save prompts for **Paid** or **Unpaid**; when disabled, save confirms without payment status

### Pre-Order Menu

CRUD for:

- Food categories (feeds the order form and report category filter)
- Menu items (name, category, price, active status)
- Optional request choices

### Settings

- **General:** Light / Dark theme; Chinese (`zh`) / English (`en`)
- **Pre-Order:** Receipt ID mode (Auto Generate vs Manual Input); Self Payment Confirm enabled / disabled

### Pre-Order Report

- Columns: Receipt Id, Pick Up Date, Pick Up Time, Order, Sum, Paid/Unpaid, Status
- Sorting: Receipt ID, pick-up date & time, and Sum (`asc` / `desc`)
- Filtering: food category and date range (`fromDate` – `toDate`)
- Export: Excel (`.xlsx`) and PDF (`.pdf`)
- Pagination: default **20** per page, max **50**

## Architecture

The monorepo reuses the `GRsphere` pattern: npm workspaces (`apps/*`) + Turbo, a Next.js BFF proxy, Express 4 ESM MVC, PostgreSQL, Audit Log, and a Report Query Registry. Hosting target is **Oracle Cloud Free Tier**.

| Layer | Stack |
| --- | --- |
| Frontend | Next.js / React + PWA (`apps/web`), same-origin `/v1` client |
| BFF | Next.js catch-all proxy `v1/[[...path]]` → Express `:8002` |
| Backend | Node 20 + Express 4 ESM MVC (`apps/api`) |
| Data | PostgreSQL |
| Workspace | npm workspaces + Turbo |
| Runtime | Docker Compose (frontend `:3000` public; API and Postgres internal) |
| Hosting | Oracle Cloud Always Free (Ampere A1) + Docker Compose + Caddy |

Request flow: the browser talks only to the Next.js app. `/v1/*` is forwarded to the Express API. List and report endpoints enforce `DEFAULT_PAGE_SIZE = 20` and `MAX_PAGE_SIZE = 50`. Report queries resolve through a whitelist registry (`report_id`, `sort_by`, `sort_dir`). Writes, status changes, setting updates, and report exports append immutable `audit_logs` rows.

Planned layout:

```text
grsphere-ordering/
├── apps/web/          # Next.js / React + PWA, BFF proxy, i18n
├── apps/api/          # Express 4 ESM MVC, PostgreSQL, audit log, report registry
├── docker-compose.yml
├── turbo.json
└── package.json
```

## Specification

The complete Pre-Order MVP specification is in **[docs/pre-order-spec.md](docs/pre-order-spec.md)**.
