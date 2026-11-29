# Internal Project & Security Audit Report (`v0.9.0`)

**Audit Date:** 2026-11-30  
**Audited Directory:** `C:\Users\syffer\Downloads\ThePocketInfo-SalesOS-Portable\SalesOS`  
**Result:** Ready for **`v0.9.0` Public Portable Beta** (not `v1.0.0` yet due to missing uncompiled `src/` and unshipped `mcp-server/`).

---

## 1. Architecture & Technology Stack

- **Desktop Shell**: Electron `45.5.0` (`resources/app/main.js`, CommonJS, `contextIsolation: true`, `nodeIntegration: false`, single-instance lock).
- **Embedded Server**: Next.js `16.1.3` standalone server (`resources/app/server/server.js` + `.next-salesos/`) executed via Electron's embedded Node runtime (`ELECTRON_RUN_AS_NODE=1`) bound to `127.0.0.1` on the first free port among `[49510, 53421, 58121, 60210, 62871]`.
- **Frontend Stack (Compiled)**: React `19.2.3`, Tailwind CSS v4, Radix UI / Shadcn components, TanStack Table & React Query, Recharts, Framer Motion, `@dnd-kit`, `@mdxeditor/editor`, `papaparse`, `lucide-react`, `zustand`, `zod`.
- **Database**: Local SQLite managed via Prisma `6.19.2` (`resources/app/server/prisma/schema.prisma`) using Windows native query engine `query_engine-windows.dll.node`. Runtime DB path: `%APPDATA%\PocketInfoSalesOS\custom.db` (seeded on first run from `resources/app/server/db/custom.db`).
- **Authentication**: None (by design — single local user profile in `User` table; `next-auth` is listed in `server/package.json` dependencies but unused in the standalone routes).

---

## 2. Implemented vs. Incomplete Features

### Implemented & Verified Working (HTTP 200, 0 Console/Page Errors)
- **Dashboard**: 12 real-time KPI cards + 4 Recharts charts (`GET /api/dashboard`).
- **Leads**: Table + Kanban views, search/filters, CSV Import (`POST /api/leads/import`), CSV Export (`GET /api/leads/export`), bulk updates (`PATCH /api/leads/bulk`), Lead-to-Customer conversion (`POST /api/leads/[id]/convert`).
- **Companies & Contacts**: Full CRUD (`GET/POST/PUT/DELETE /api/companies`, `/api/contacts`).
- **Sales Pipeline (Opportunities)**: 10-stage Kanban board (`GET /api/pipeline-stages`, `PATCH /api/opportunities/[id]/stage`, `POST /api/customers/convert-from-opportunity`).
- **Offers & Quotations**: Multi-currency line items, discounts (percent/fixed), tax %, statuses, duplication (`POST /api/quotations/[id]/duplicate`), conversion to Project (`POST /api/projects/from-quotation`), print-ready layout.
- **Services & Pricing**: Categories, 25 services, 8 packages (`GET/POST/PUT/DELETE /api/services`, `/api/service-categories`, `/api/packages`).
- **Follow-ups & Tasks**: Scheduling, complete with outcome, snooze (`POST /api/followups/[id]/complete`, `/snooze`, `/api/tasks/[id]/complete`).
- **Customers, Projects & Payments**: Client balances, deliverables, payment logging & summary (`GET /api/payments/summary`).
- **Email Templates & Reports & Activity History**: 13 variable-based templates, multi-tab analytics (`GET /api/reports`), audit log (`GET /api/activities`), global search (`GET /api/search`).
- **Settings & Backup/Restore**: Business/Sales preferences, raw SQLite download (`GET /api/settings/backup`), SQLite upload restore (`POST /api/settings/restore`), full JSON export (`GET /api/settings/export-all`), demo reset (`POST /api/demo-data`).

### Incomplete / Remaining Gaps
1. **Uncompiled `src/` missing**: The Next.js `.tsx`/`.ts` source tree originally built in `/home/z/my-project` is not included in the portable folder; only compiled `.next-salesos/` output is present.
2. **Proposals UI**: `Proposal` model exists in `schema.prisma` and `seed.ts` (`PP-2025-001`), though navigation exposes `Offers & Quotations` without a dedicated `/api/proposals` API route.
3. **Tauri scripts in `server/package.json`**: `tauri:prepare`, `icons:generate`, and `tauri` scripts exist in `package.json`, while `scripts/prepare-tauri.mjs` and `scripts/generate-icons.mjs` are absent (packaging uses Electron).

### Resolved During Release Preparation (`v0.9.0`)
- **Bundled `mcp-server/` implemented**: Added `mcp-server/core.mjs`, `mcp-server/index.ts` (Bun), and `mcp-server/index.mjs` (Node.js/Electron) implementing 13 validated MCP tools with `Activity` + `AuditLog` (`source: "mcp"`) tracking.
- **Offline AI Assistant fallback**: `resources/app/server/server.js` now provides a read-only local SQLite snapshot analyzer on `POST /api/ai/chat` when `.z-ai-config` is absent (avoiding HTTP `500`), while still delegating to `z-ai-web-dev-sdk` when `.z-ai-config` is configured.
- **Windows Database Restore lock fix**: `resources/app/server/server.js` now shares `globalThis.prisma` and cleanly calls `$disconnect()` / `$connect()` around replacing `custom.db` on `POST /api/settings/restore` (tested and verified without Windows `EPERM` errors), with startup `.restore` handling in `resources/app/main.js`.

---

## 3. Security & Privacy Audit Findings

- **Credentials / API Keys**: None found in `main.js`, `server.js`, `.next-salesos/`, `prisma/`, or `custom.db`. No `.env` or `.z-ai-config` files were present.
- **Internal Build Paths**: `resources/app/server/.next-salesos/required-server-files.json` contains `"appDir": "/home/z/my-project"` (Next.js build-host metadata, non-sensitive).
- **Test Artifacts in Shipped `custom.db` (Fixed)**: The original `resources/app/server/db/custom.db` contained soft-deleted test leads `LD-000015` (`E2E Test Lead`) and `LD-000016` (`MCP Smoke Test`), plus test `Activity` and `AuditLog` entries from `28 Nov 2026`. These were cleaned and `counters.lead` was reset to `14` (`PRAGMA integrity_check = ok`).
- **Network Surface**: Local server binds strictly to `127.0.0.1`; Electron `BrowserWindow` disables `nodeIntegration` and enables `contextIsolation`.
- **Database Restore Locking**: `POST /api/settings/restore` writes `${dbPath}.restore` and calls `fs.promises.rename`, requiring an app restart for Prisma to reload the database.

---

## 4. Build & Runtime Requirements

- **Runtime**: Windows 10/11 (x64), zero external prerequisites when launched via `SalesOS.exe`.
- **Source Rebuild Blocker**: Rebuilding `.next-salesos/` from scratch requires importing the upstream `src/` Next.js project directory.
