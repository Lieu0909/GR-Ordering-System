# Pre-Order MVP Specification — 老香港油鸡 (`grsphere-ordering`)

> **Status:** Finalized MVP Scope (27 Dec 2026)  
> **Shop Name (Hardcoded for MVP):** `老香港油鸡`  
> **Target Platforms:** Responsive Web + **PWA** (installable on mobile phone & laptop)  
> **Architecture Reference:** Reuses `Lieu0909/GRsphere` (`main`, commit `92a9645`) monorepo + Express MVC + Next.js BFF proxy pattern.

---

## 1. Navigation Structure

- **Pre-Order**
  - Order Listing & Order Form
  - **Pre-Order Report**
  - **Pre-Order Menu**
- **Setting**
  - **General**
  - **Pre-Order**

---

## 2. Functional Requirements

### 2.1 Order Listing (`/pre-order`)
- **3 Primary Tabs:** `Pre-Order`, `Taken`, `Cancelled`
- **Status Actions:** Set order status to `Pre-Order`, `Taken`, `Cancelled`, or `Archived`
- **CRUD Actions:** Create new order, Edit existing order, Delete order (via `CommonConfirmationModal`)
- **Search:** Search function across orders (Receipt ID, items, remarks, etc.)
- **Pagination:** Always **20** records per page. The Per page dropdown is removed. Pagination controls sit on the **right end** of the table, directly under a populated table. Empty listing messages are centered in the available content area; populated lists keep a compact layout.
- **Layout:** Listing cells, cards, filters, and the tabs area use at least `p-3` padding. The Status column has a minimum width so status values stay on one line.

### 2.2 Order Form Page (`/pre-order/new` & `/pre-order/:id/edit`)
- **Receipt ID (`TextInput`):**
  - Controlled by `Setting > Pre-Order` mode:
    - **Auto Generate:** System auto-generates starting from `100000` in format `O100000-<YYYYMMDD>`, `O100001-<YYYYMMDD>`, etc. Mobile field is not required in auto-generate mode.
    - **Manual Input:** User manually enters Receipt ID.
- **Pick Up Date & Time (`取餐日期与时间`):** a single custom `DateTimePicker`
  - The picker is a shared popover with a calendar grid, hour and minute selects, and Today / Clear / Done actions. Empty fields show a translated placeholder instead of the native `mm/dd/yyyy` mask. On narrow screens it opens as a bottom sheet. Light Mode is white and Dark Mode is black, with Hermès orange accents. The value stays `YYYY-MM-DDTHH:mm` so UTC `pickup_at` storage is unchanged.
  - The picker shows the staff member's local date and time.
  - On save, the local value is converted to UTC and stored as `pickup_at` (`TIMESTAMPTZ` / ISO-8601 ending in `Z`, for example `"2026-12-28T03:30:00.000Z"`).
  - On edit, stored UTC `pickup_at` is converted back to the local timezone for the DateTimePicker.
  - Auto Receipt ID date (`O100000-<YYYYMMDD>`) uses the local pickup calendar date.
  - Existing browser orders that still have legacy `pickup_date` + `pickup_time` are migrated to `pickup_at` on load.
- **Order Items (Multiple Items & Quantity):**
  - Category pills follow each category's sequence. When **Show All** is selected, dishes are grouped under those categories in the same sequence, with items inside a category listed by item sequence (tie-break by name, then id).
  - Support adding multiple line items per order (e.g., `Order 1: Chicken`, quantity, unit price)
  - A weight-enabled dish is added like any other item with the normal quantity stepper and shows the item's own price. Ordering does not ask for a weight. The server snapshots the item's single weight and unit onto the order line and always prices the line from the item price. The dish card, cart, and Order Summary show the size next to the name, for example `Roasted Pork (0.5kg)` or `烧肉 (半只)`.
  - **Optional Field (Multiple Choice):** Configurable chips/checkboxes from the item's Optional Requests (e.g., `Need Onion`, `No Onion`, `Less soy sauce`)
  - **Remarks:** Free-text note per order/item
- **Payment Calculation:**
  - Order Summary header, item rows, remarks, sum, payment, change, save, and cancel use compact icons.
  - Receipt ID sits on the left and Pick Up Date & Time on the right in one row. They stack only on narrow mobile screens. Both values stay fully visible, and the DateTimePicker popover is not clipped.
  - Each cart item shows the uploaded picture on the left (existing dish visual as fallback), the name, dustbin icon, `$Price * quantity`, and quantity stepper. The bottom line shows selected optional requests on the left as `- Less Spicy, More Herbs` in Hermès orange, with a visible orange **Remarks** (`备注`) button on the right. Both open the optional-request chips and item remark editor.
  - The items area is tall enough to show at least two full items on a typical laptop screen (for example 1366×768). Header, footer, and the order-level Remarks field are compact to make that room.
  - `Sum Total`: Auto-calculated from all items × quantities (e.g., `25`)
  - `User Pay`: Numeric input (e.g., `50`). Empty User Pay is allowed for unpaid orders. A non-empty amount below Sum Total is rejected on the frontend and backend for create and update. Marking payment Paid also requires User Pay to be present and at least Sum Total. The error appears in a centered shared modal and the User Pay field is highlighted. When the order has items and User Pay is empty or less than Sum Total, a warning icon and short translated hint appear next to the field. Save behavior is unchanged.
- **Save Flow:**
  - **Duplicate Order Guard:** Validate no duplicate Receipt ID / duplicate submission during save (DB unique constraint + idempotency check).
  - **Confirmation Modal:**
    - If `Self Payment Confirm` is **Enabled** in Settings → prompt user to confirm whether the buyer has `Paid` or `Unpaid`.
    - If `Self Payment Confirm` is **Disabled** → user simply clicks confirm; the order uses the shop **Default Payment Status** (`Paid` or `Unpaid`, default `Unpaid`).

### 2.3 Pre-Order Menu Setup (`/pre-order/menu`)
- Page heading: **Pre-Order Menu** (`预订菜单`).
- Full **CRUD** for:
  - Food Categories (e.g., `Chicken`, `Wanton Mee`) — dynamically feeds the Order Form and Report category filter. Managed in the **Categories** modal, ordered by each category's **Sequence** (`sort_order`). Staff can type a non-negative sequence and press Enter to save, or use up/down arrows to reorder. New categories default to the end of the list. Ties break by display name, then id. Close with the top-right `×` icon, Escape, or backdrop click. Inline Enter-to-save shows `Saved successfully`. `[+ New]` appends a row at the bottom.
  - Menu Items (name, category, price, picture, active status, optional weight/size). Create Item has an **Enable weight/size** checkbox, off by default. When enabled, staff enter a single clearly labeled weight/size (`> 0`) and choose the unit `kg` or `只`. There is no per-weight price and no list of multiple weight options. Existing listing rows can enable, edit, or clear that one weight/size because there is no Edit button. Unchecking disables weight/size for the item. The unit picker stays compact so the other columns are not squeezed. **Create New Item** uses the shared modal with body padding of at least `p-3`, a subtle scrollbar, and a **Categories** dropdown ordered by category sequence. Saved `category_id` is used by the report category filter. Create Item includes an **Optional Requests** multi-select; saved `option_ids` become the selectable remarks for that dish on the Order Form.
  - Menu items have a **Sequence** within their category. Staff can type a non-negative sequence, or use up/down arrows to reorder items in that category. New items default to the end of their category. Ties break by display name, then id.
  - Existing items are edited **inline** on the listing: click English name, Chinese name, price, or sequence to edit; **Enter** saves; **blur** (clicking elsewhere or tapping away on mobile) also saves; **Escape** cancels. While a name is being edited, only the plain name is in the input and the weight/unit suffix stays visible after the input as uneditable text, for example `[Roasted Pork] (0.5kg)`. Displayed names include the suffix when a weight is set. `kg` shows `(0.5kg)`. `只` in Chinese shows `半只`, `一只`, `两只`, `一只半`, or a number plus `只`; in English the unit picker shows `pc` and sizes show `0.5 pc`, `1 pc`, `2 pcs`, and so on. The stored unit value stays `只`. The stored name stays plain, and the editable name fields do not save the suffix back. If a name already ends with that same size in parentheses, including full-width ones like `（1kg）`, the suffix is not repeated. Category is a row dropdown. Optional requests use a compact `OptionalRequestsSelect` on each row and save on change. Click the picture to upload a new image. Delete stays on the row. There is no Edit button. Successful saves show `Saved successfully`. The menu listing paginates with the shared right-aligned Pagination bar.
  - On phones, Pre-Order Menu items appear as stacked cards instead of the wide table. Each card keeps inline editing for picture, both names, category, price, optional requests, weight/size and unit, and delete. The size suffix stays uneditable while a name is being edited. The desktop table is unchanged.
  - Optional Request Choices (e.g., `Need Onion` / `要葱`, `No Onion` / `不要葱`, `Less soy sauce` / `少酱油`). Managed in the **Optional Request** (`可选要求`) modal next to **Categories**, with the same create / edit / remove flow as Categories. The shop starts empty; staff add their own choices. Empty menu messages, including “No categories yet…”, are centered in the available content area.
  - Deleting a menu item succeeds even when past orders used it. Order lines keep the stored item name and price (`ON DELETE SET NULL` on `menu_item_id`).
  - Deleting a category that still has items is refused with a clear message. Move or delete those dishes first.
- **Bilingual names:** For menu items, categories, and optional requests, **at least one** of Chinese name / English name is required; the other is optional. Show an inline error only when both are empty. Display uses `getDisplayName(entity, language)`: current UI language first, then the other language if that name is blank.

### 2.4 Pre-Order Report (`/pre-order/report`)
- **Report Table Columns:**
  `Receipt Id` | `Pick Up Date` | `Pick Up Time` | `Order` | `Sum` | `Paid/Unpaid` | `Status`
- **Sorting:**
  - Receipt ID (`asc`, `desc`)
  - Pick Up Date & Time (`asc`, `desc`) — sorted by UTC `pickup_at`, displayed in local time
  - Sum (`asc`, `desc`)
- **Filtering:**
  - Food Category is a dropdown on the **Order** (`订单`) column header (dynamic from the menu, ordered by category sequence, plus **All**). The Order cell still shows 4 inline lines and expands when there are more than 4 lines.
  - Date **and time** range (`from` – `to`) using the shared `DateTimePicker`, aligned to the right end. Default is the first moment of the current shop month through the last moment of that month in `Asia/Kuala_Lumpur`. A quick-range dropdown offers Today, Tomorrow, This week, This month, and Custom.
  - Status filters are real tabs (`All`, `Pre-Order`, `Taken`, `Cancelled`): text labels on a shared baseline with an orange underline on the active tab. On desktop the tabs share a row with the right-aligned date-time filters.
- **Metrics:** Above the table, keep compact headline totals (orders, total amount, paid, unpaid). A **Summary** button at the right end opens a modal with quantities grouped by category. Every category section is expanded when the modal opens; staff can still collapse or expand a section. Category header bars use Hermès orange `#F37021` with high-contrast white text in Light and Dark Mode.
- **Order lines:** Listing and report Order cells show each item on its own line with a bullet (`•`). Weighted lines include the snapshot weight and unit, for example `Roasted Pork (0.5kg) * 2` or `烧肉 (半只) * 1`. Optional requests and item remarks are indented under their item, smaller, and Hermès orange `#F37021`. Up to 4 lines show inline; more than 4 are expandable. The expand control stays fully visible with enough height and line-height.
- **Summary weights:** Weighted items show totals as weight times quantity, grouped by unit. `kg` and `只` are never added together. Each category and the filtered report also show per-unit totals. Items without weight keep showing quantities.
- **Export:**
  - Export to **Excel (`.xlsx`)** with ExcelJS
  - Export to **PDF (`.pdf`)** with jsPDF, a bundled Noto Sans SC TTF (SIL OFL) lazy-loaded only on PDF export, and `jspdf-autotable`
  - Exports use the currently filtered rows and include every matching row
  - PDF and Excel titles, column headers, payment labels, and status labels follow the current UI language (`Paid` / `已付`, not `PAID`)
  - Optional requests and remarks are indented under their item in the Order cell and stay visually secondary
  - Weighted order lines include the snapshot weight and unit in the Order cell, and the stored item name stays plain
  - PDF tables wrap the Order cell, repeat the header on each page, include the date range, and show page numbers
  - `Pick Up Date` (`取餐日期`) and `Pick Up Time` (`取餐时间`) are formatted in the local timezone from `pickup_at`
  - Item and category names in the Order column and exports use `getDisplayName()`
  - Filenames use shop local time (UTC+8): `<name>_<DDMMYYYYHHmmss>.pdf` / `.xlsx`, for example `Pre-Order_Report_29122026114300.pdf`
- **Pagination:** Always **20** per page, right-aligned, directly under a populated table. Backend `MAX_PAGE_SIZE` remains **50** for list endpoints. Empty report messages stay centered.

### 2.5 Setting (`/setting`)
- **Setting > General (`/setting/general`):**
  - **Color Theme:** `Light` / `Dark`
  - **Language:** `Chinese (zh)` / `English (en)`
  - **Rebranding:** every UI color lives in `apps/dashboards/company-dashboard/src/styles/colorPalette.ts`. CSS variables are generated from that file and injected by the root layout. Components, PDF/Excel exports, and the viewport `themeColor` read those semantic names (`success-color`, `error-color`, `warning-color`, `info-color`, header, button, and surface tokens). To rebrand, change the values in `colorPalette.ts` and keep the names. Then update `public/manifest.json`, `public/icon.svg`, and `app/icon.svg` so the PWA theme, background, and icon match `theme-color`, `background-color`, `accent-soft-color`, and `text-color`. Do not add new raw hex colors in `src/components`; `tests/color-palette.test.ts` flags them.
- **Setting > Pre-Order (`/setting/pre-order`):**
  - **Receipt ID Mode:** `Auto Generate Receipt Id` (`O100000-<date>`, `O100001-<date>`, ...; no mobile required) vs. `Manual Input Receipt Id`
  - **Self Payment Confirm:** `Enabled` / `Disabled` toggle (controls whether Save prompts for `Paid` / `Unpaid`)
  - **Default Payment Status:** `Paid` / `Unpaid` (used for new orders when Self Payment Confirm is disabled; default `Unpaid`)

### 2.6 Modal Structure & Button Hierarchy
Shared `BaseModal` layout for every dashboard modal:
- **Backdrop:** `bg-black/50 backdrop-blur-xs` with `p-4` so the panel never touches screen edges.
- **Container:** `rounded-2xl`, `border border-neutral-200 dark:border-neutral-800 shadow-2xl`. Light Mode uses `bg-white`; Dark Mode uses true black `bg-black`.
- **Max width:** confirmations / alerts `max-w-md`; forms, editing, and lists `max-w-lg` or `max-w-xl`.
- **Header:** title (`text-lg font-semibold`), optional subtitle, top-right close `×`.
- **Body:** at least `p-3` / `space-y-4`. Tall content scrolls in the body only (`max-h-[70vh] overflow-y-auto`) so header and footer stay pinned. Scrollbars are thin (~6px) with a transparent track.
- **Scrollbars (app-wide):** thin width, transparent track, low-contrast rounded thumb that darkens slightly on hover, in both Light and Dark Mode (`scrollbar-width: thin` plus WebKit pseudo-elements).
- **Footer:** `border-t` with actions right-aligned on desktop and stacked full-width on narrow screens (`flex-col-reverse sm:flex-row sm:justify-end`). Limit to 2–3 actions.

Button hierarchy:
- **`ButtonPrimary`:** one per modal, Hermès orange `#F37021` with hover `#d95f14`, white text, ~40px height (`px-4 py-2.5`), `focus-visible` ring, disabled and `loading` spinner states.
- **`ButtonSecondary`:** Cancel / Back, neutral outline, hover color change in Light and Dark Mode.
- **`ButtonDanger`:** solid red only for the final destructive confirmation (`bg-red-600 hover:bg-red-700`).

---

## 3. Monorepo & Code Architecture

Reuses the **`Lieu0909/GRsphere`** monorepo + MVC layout:
- **Workspace:** `npm workspaces` (`apps/services`, `apps/dashboards/*`) + **Turbo** (`turbo.json`)
- **Docker Compose:** Exposes the company dashboard (`:2000`). GR POS Management is served under `/admin` on that same port. Express backend (`:8002`) stays internal behind each Next.js BFF proxy (`/v1/[[...path]]`). PostgreSQL stays internal on the Compose network (`postgres:5432`) and is also published on the host at `127.0.0.1:5434` for pgAdmin.

Phase 2 backend items are implemented in `apps/services`. The company dashboard in `apps/dashboards/company-dashboard` and GR POS Management in `apps/dashboards/admin-dashboard` talk to that API through `/v1`. Dummy seed data is not loaded.

```text
grsphere-ordering/
├── apps/
│   ├── dashboards/company-dashboard/       # Shop Next.js / React + PWA on :2000
│   ├── dashboards/admin-dashboard/         # GR POS Management under /admin on :2000
│   │   ├── public/
│   │   │   ├── manifest.json               # PWA manifest (老香港油鸡)
│   │   │   └── sw.js                       # Service worker
│   │   ├── src/
│   │   │   ├── app/                        # Pages & BFF proxy
│   │   │   │   ├── v1/[[...path]]/route.ts # Catch-all BFF proxy to backend :8002
│   │   │   │   ├── pre-order/              # Order listing & form (index.jsx + hooks.js)
│   │   │   │   ├── pre-order/menu/         # Menu CRUD
│   │   │   │   ├── pre-order/report/       # Report view & exports
│   │   │   │   └── setting/                # General & Pre-Order settings
│   │   │   ├── api/                        # Backend API wrappers
│   │   │   │   ├── client.js               # Same-origin client (API_BASE = "/v1")
│   │   │   │   ├── proxy.js                # Server-only forwarder -> POS_API_URL
│   │   │   │   ├── order.js                # listOrder, getOrder, addOrder, updateOrder, deleteOrder
│   │   │   │   ├── menu.js                 # listMenu, createMenu, updateMenu, deleteMenu
│   │   │   │   ├── report.js               # getReport, exportExcel, exportPdf
│   │   │   │   ├── setting.js              # getSettings, updateSettings
│   │   │   │   └── user.js                 # listUser, updateUser
│   │   │   ├── components/                 # Reusable UI building blocks
│   │   │   │   ├── buttons/                # ButtonPrimary, ButtonSecondary, ButtonDanger
│   │   │   │   ├── modals/                 # BaseModal, CommonConfirmationModal, NotificationModal
│   │   │   │   └── layout/                 # Header, Sidebar, PageBody
│   │   │   ├── styles/                     # global.css / global.jss & colorPalette.js (Light/Dark)
│   │   │   ├── constants/                  # Global frontend constants (statuses, routes, pagination)
│   │   │   ├── utils/                      # Helper functions (currency, date, receipt formatting)
│   │   │   └── i18n/                       # en.json, zh.json
│   └── services/                           # Node 22 + Express 4 ESM (MVC) + PostgreSQL
│       ├── main.js                         # Composition root wiring domain services into one Express process
│       ├── createPosApp.js                 # Mounts /v1 menu, orders, settings, reports, audit-logs
│       ├── items-service/                  # Orders, menu, optional requests, item weight/size and unit, settings
│       │   └── src/
│       │       ├── routes/                 # menu.js, order.js, setting.js
│       │       ├── controllers/            # Validate -> service -> JSON
│       │       ├── services/               # menuService.js, orderService.js, settingService.js
│       │       ├── models/                 # Repositories that load named .sql files
│       │       └── queries/                # Menu, order, and settings SQL
│       ├── report-service/                 # Report Query Registry and report queries
│       │   └── src/
│       │       ├── routes/report.js
│       │       ├── controllers/reportController.js
│       │       ├── services/reportService.js
│       │       ├── reports/
│       │       │   ├── registry.js         # GET_ALL_ORDER_REPORT
│       │       │   └── getAllOrderReport.js
│       │       └── queries/                # Report SQL files
│       ├── auth-service/                   # Auth helpers; login, signup, and OTP land here later
│       │   └── src/
│       │       ├── auth.js                 # hashPassword, verifyPassword, signToken, verifyToken
│       │       ├── routes/                 # Future auth routes (not mounted yet)
│       │       ├── controllers/
│       │       ├── services/
│       │       ├── models/
│       │       └── queries/
│       └── utils-services/                 # Shared config, constants, db, middleware, audit log
│           └── src/
│               ├── constants.js            # DEFAULT_PAGE_SIZE=20, MAX_PAGE_SIZE=50, statuses
│               ├── config.js               # process.env secrets; production fails if required values are missing
│               ├── db/                     # Pool, migrations, readQuery.js, shared SQL
│               ├── express/                # CORS, Helmet, /health, ExpressErrorHandler
│               └── audit/                  # Audit log routes, controller, and model
├── docker-compose.yml                      # dashboards (:2000/:2001), services (internal :8002), postgres (Compose :5432, host 127.0.0.1:5434)
├── turbo.json
└── package.json
```

---

## 4. Backend Standards & Security

- **API Conventions (from `GRsphere`):**
  - Plain JSON responses with `snake_case` fields (no wrapper envelope)
  - Consistent error format: `{ "detail": "..." }`
- **Pagination Constants:**
  - `DEFAULT_PAGE_SIZE = 20`
  - `MAX_PAGE_SIZE = 50`
  - Enforced server-side on every list and report endpoint. The dashboard always requests 20 rows per page.
- **Report Query Registry:**
  - Report requests pass a `report_id` (e.g., `GET_ALL_ORDER_REPORT`), resolved via `report-service/src/reports/registry.js` to its dedicated query module and `.sql` files.
  - Only whitelisted `report_id` keys and whitelisted `sort_by` / `sort_dir` columns are permitted (prevents SQL injection).
- **Audit Logging (`audit_logs` table):**
  - Every create, update, status transition, delete, setting change, and report export writes an immutable audit log entry (`id`, `actor`, `action`, `entity_type`, `entity_id`, `before_data`, `after_data`, `ip_address`, `user_agent`, `created_at`).
- **Security & Reliability:**
  - Parameterized SQL queries everywhere (never string-concatenated SQL).
  - Request schema validation on all write endpoints.
  - Duplicate order protection via DB `UNIQUE (receipt_id)` + atomic sequence counter for `O100000-<date>` generation.
  - Security headers (`helmet`), rate limiting, and path traversal guard in `api/proxy.js`.

---

## 5. Free Hosting & Domain Strategy (`grsphere-ordering`)

- **Compute (Backend + PostgreSQL):** Oracle Cloud Infrastructure (**OCI Always Free** Ampere A1 ARM64 VM — up to 4 OCPUs, 24 GB RAM, 200 GB storage) running Docker Compose + Caddy for automatic HTTPS.
- **Domain Options:**
  - **100% Free:** Frontend on Cloudflare Pages (`grsphere-ordering.pages.dev`) or Vercel (`grsphere-ordering.vercel.app`), with future projects as `grsphere-xxxx.pages.dev`; OCI backend exposed via Cloudflare Tunnel or DuckDNS (`grsphere-ordering-api.duckdns.org`).
  - **Cleanest Multi-Project Setup (~USD 10/yr):** Register `grsphere.com` on Cloudflare Registrar and assign unlimited free subdomains (`ordering.grsphere.com`, `pos.grsphere.com`, etc.).
