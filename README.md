<div align="center">

<img src="assets/logo/pi-icon.png" alt="The Pocket Info – Sales OS Logo" width="84" height="84" />

# The Pocket Info – Sales OS

**Your sales workflow, under your control. A practical desktop Sales OS built for managing leads, offers, follow-ups and customer relationships without depending on expensive CRM subscriptions.**

[![License: GPL v3](https://img.shields.io/badge/License-GPLv3-blue.svg)](LICENSE)
[![Platform: Windows x64](https://img.shields.io/badge/Platform-Windows%2010%2F11%20x64-0078D6.svg)](docs/installation.md)
[![Release: v0.9.0 Portable](https://img.shields.io/badge/Release-v0.9.0%20Portable%20Beta-e47b39.svg)](https://github.com/dhiraj790/the-pocket-info-sales-os/releases)
[![Local-First: SQLite](https://img.shields.io/badge/Data-Local--First%20SQLite-299d72.svg)](docs/privacy.md)
[![Buy Me a Coffee](https://img.shields.io/badge/Support-Buy%20Me%20a%20Coffee-FFDD00.svg?logo=buy-me-a-coffee&logoColor=black)](https://buymeacoffee.com/thepocketinfo)

</div>

---

**The Pocket Info – Sales OS** is a free, open-source, local-first Windows desktop CRM built for freelancers, independent developers, consultants, digital agencies, lead-generation teams, and small businesses. Everything runs locally on your machine using an embedded Next.js + Prisma + SQLite server inside an Electron desktop shell — no cloud accounts, no monthly seat fees, and no vendor lock-in.

<div align="center">
  <img src="assets/screenshots/dashboard.png" alt="Sales OS Dashboard" width="100%" />
</div>

---

## Download Latest Windows Release

- **Portable Package (`v0.9.0` Beta)**: Download `SalesOS-Windows-Portable-v0.9.0.zip` and verify its `.sha256` checksum on the [GitHub Releases](https://github.com/dhiraj790/the-pocket-info-sales-os/releases) page.
- **No installer required**: Extract the ZIP to a writable folder and double-click `SalesOS.exe`.
- **Zero prerequisites**: Electron, Node.js runtime, Chromium, and the Prisma Windows SQLite engine are all bundled.

> **Why `v0.9.0` Beta?** Core CRM functionality is complete and tested on Windows, while the uncompiled Next.js `src/` tree and the `mcp-server/` directory referenced in the Settings UI are not yet included in this repository. See [Known Limitations](#known-limitations) and [`docs/audit-report.md`](docs/audit-report.md).

---

## Key Features

- **Real-Time Sales Dashboard**: 12 KPI cards (leads, pipeline value & weighted forecast, offers sent/accepted, revenue received, outstanding balances, due/overdue follow-ups and tasks) plus 4 interactive charts.
- **Lead Management (Table & Kanban)**: Track prospect status, temperature (`Hot`/`Warm`/`Cold`), source, expected value, tags, bulk actions, **CSV Import / Export**, and one-click customer conversion.
- **Companies & Contacts**: Organize B2B accounts, decision makers, WhatsApp/phone/email details, and communication preferences.
- **10-Stage Sales Pipeline**: Visual Kanban board from *New Opportunity* through *Negotiation* to *Won* / *Lost* with probability-weighted value tracking.
- **Offers & Quotations**: Multi-currency quotations (`INR`, `USD`, `GBP`, etc.) with line items, percentage/fixed discounts, tax calculation, status tracking, duplication, project conversion, and print-ready views.
- **Services & Pricing Catalog**: Manage service categories, deliverables, base/minimum pricing, add-ons, and bundled packages.
- **Follow-ups & Tasks**: Daily, overdue, upcoming, and completed queues with snooze and outcome logging.
- **Customers, Projects & Payments**: Track post-sale delivery (`PRJ-*` codes), deliverables, agreed amounts, received payments (`Paid` / `Refunded`), and outstanding balances.
- **Email Templates & Analytics**: 13 pre-loaded outreach/offer/reminder templates with `{{placeholder}}` variables, multi-tab Reports & Analytics, full Activity History, and `Ctrl+K` global search.
- **Backup & Export**: Download raw SQLite `.db` backups, restore from `.db` backups, or export your entire CRM as a single JSON file.

---

## How Sales OS Works

Sales OS differs from cloud CRM platforms by keeping both the application server and database completely local:

| Aspect | Cloud SaaS CRMs | The Pocket Info – Sales OS |
| :--- | :--- | :--- |
| **Hosting & Storage** | Vendor cloud servers | 100% local SQLite (`%APPDATA%\PocketInfoSalesOS\custom.db`) |
| **Pricing & Seats** | Per-user monthly subscriptions | Free & open source (GNU GPL-3.0) |
| **Internet Requirement** | Required for every action | **Offline-capable** for all core CRM operations |
| **Data Ownership** | Export limits / API tiers | Full SQLite `.db` backup, JSON export, and CSV export anytime |

When you launch `SalesOS.exe`:
1. Electron (`resources/app/main.js`) checks `%APPDATA%\PocketInfoSalesOS\custom.db` and seeds a clean demo database on first run.
2. It starts the bundled Next.js standalone server bound strictly to loopback (`127.0.0.1`) on an available port (`49510` or fallback).
3. It opens the desktop window with `contextIsolation: true` and `nodeIntegration: false`.

---

## Who Should Use It

- **Freelancers & Independent Developers** tracking client inquiries, quotations, and project payments
- **Digital Agencies & Lead-Generation Teams** managing prospect CSV imports, samples, follow-ups, and retainers
- **Consultants & Small Businesses** who want structured pipeline visibility without recurring CRM subscriptions

---

## Technology Stack

- **Desktop Shell**: Electron `45.5.0`
- **Web Application**: Next.js `16.1.3` (standalone build), React `19.2.3`, Tailwind CSS v4
- **UI & Visualization**: Radix UI, Lucide Icons, Recharts, TanStack Table & React Query, `@dnd-kit`, Zustand, Zod
- **Database**: SQLite via Prisma `6.19.2` (`resources/app/server/prisma/schema.prisma`)

---

## Installation & First-Time Setup

1. Download `SalesOS-Windows-Portable-v0.9.0.zip` from [Releases](https://github.com/dhiraj790/the-pocket-info-sales-os/releases).
2. Extract the archive to a writable folder (e.g., `C:\Apps\SalesOS\`).
3. Double-click `SalesOS.exe` *(if Windows SmartScreen prompts on first run, click **More info -> Run anyway** after verifying the SHA-256 checksum)*.
4. Explore the pre-seeded demo data, then go to **Settings -> Data -> Clear all CRM data** when you are ready to enter your own business records.
5. Update your business details and quotation defaults under **Settings -> Business** and **Settings -> Sales**.

See [`docs/installation.md`](docs/installation.md) and [`docs/getting-started.md`](docs/getting-started.md) for detailed instructions.

---

## Configuration

- **In-app Settings**: Business profile, default currency, quotation prefix/validity/terms, and tax rate are configured inside **Settings** and saved to SQLite.
- **Built-in AI Assistant**: Works out of the box in **offline local-snapshot mode** (answering read-only questions directly from your SQLite database). Optionally, create a `.z-ai-config` file (`baseUrl` and `apiKey`; see [`.z-ai-config.example`](.z-ai-config.example)) to route prompts to a custom LLM endpoint.
- **Local MCP Server (`mcp-server/`)**: Included in both the repository and portable ZIP (`mcp-server/index.ts` for Bun, `mcp-server/index.mjs` for Node.js/Electron). See [`mcp-server/README.md`](mcp-server/README.md).

---

## Screenshots & Feature Tour

| Leads Management (Table & Kanban + CSV) | 10-Stage Sales Pipeline |
| :---: | :---: |
| ![Leads View](assets/screenshots/leads.png) | ![Sales Pipeline](assets/screenshots/pipeline.png) |

| Offers & Quotations | Reports & Analytics |
| :---: | :---: |
| ![Quotations View](assets/screenshots/quotations.png) | ![Reports & Analytics](assets/screenshots/reports.png) |

| Services & Pricing Catalog | Customers & Balances |
| :---: | :---: |
| ![Services View](assets/screenshots/services.png) | ![Customers View](assets/screenshots/customers.png) |

---

## Privacy, Local Data & Security

- **Local-only storage**: All data stays in `%APPDATA%\PocketInfoSalesOS\custom.db`. No telemetry, analytics, or background syncing is performed.
- **Internet usage**: Not required for any core CRM feature. Network calls occur only if you configure `.z-ai-config` and actively send an AI Assistant prompt, or click an external link.
- **Security details**: See [`SECURITY.md`](SECURITY.md) for vulnerability reporting and [`docs/privacy.md`](docs/privacy.md) for data handling details.

---

## Known Limitations

- **Source tree status**: This repository currently includes the Electron main process (`resources/app/main.js`), standalone server entry (`resources/app/server/server.js`), local MCP server (`mcp-server/`), Prisma schema/seed (`resources/app/server/prisma/`), packaging/test scripts, and documentation. The uncompiled Next.js `src/` TypeScript/React pages are not yet published here (the compiled `.next-salesos` standalone bundle is distributed in the portable release ZIP).

See [`docs/roadmap.md`](docs/roadmap.md) for planned `v1.0.0` improvements.

---

## Contributing

Contributions to documentation, Electron shell hardening, Prisma schema/seed, Windows packaging, and tests are welcome!  
Please read [`CONTRIBUTING.md`](CONTRIBUTING.md) and [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md) before opening a pull request.

---

## Support Independent Development

Sales OS is free and open source.  
If this project saves you time or helps your business, consider supporting its continued development.  
Your contribution helps maintain the software, fix bugs and build new features.

[☕ Buy Me a Coffee](https://buymeacoffee.com/thepocketinfo)

No payment is required to use the application.  
You can also view [`SUPPORT.md`](SUPPORT.md) or open [`docs/support.html`](docs/support.html) for more details.

---

## Licence

**The Pocket Info – Sales OS** is licensed under the **GNU General Public License v3.0 (GPL-3.0)** — see [`LICENSE`](LICENSE).

- Free to use, study, modify, and share under GPL-3.0.
- Anyone distributing modified or derivative versions must also release their corresponding source code under GPL-3.0 — preventing closed-source commercial appropriation.
- **The Pocket Info** brand name and logo assets remain trademarks of The Pocket Info.
- Bundled third-party components (Electron MIT, Chromium `LICENSES.chromium.html`, Next.js, Prisma, Sharp/libvips, etc.) retain their respective licenses; see [`THIRD-PARTY-NOTICES.md`](THIRD-PARTY-NOTICES.md) and [`docs/licensing.md`](docs/licensing.md).

---

## Contact & Project Links

- **Website**: [https://thepocketinfo.com](https://thepocketinfo.com)
- **Support / Donations**: [https://buymeacoffee.com/thepocketinfo](https://buymeacoffee.com/thepocketinfo)
- **Documentation**: [`docs/`](docs/getting-started.md)
- **Issue Tracker**: [GitHub Issues](https://github.com/dhiraj790/the-pocket-info-sales-os/issues)
