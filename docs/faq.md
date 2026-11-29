# Frequently Asked Questions (FAQ)

### Is Sales OS really free?
Yes. Sales OS is free and open-source software licensed under the **GNU General Public License v3.0 (GPL-3.0)**. There are no paid tiers, seat limits, trials, or subscriptions.

### Does Sales OS require an internet connection?
No. All core CRM features — leads, companies, contacts, pipeline, quotations, follow-ups, tasks, customers, projects, payments, reports, and backups — run 100% locally on your Windows PC using SQLite and a loopback server (`127.0.0.1`).  
Internet access is only needed if you optionally configure an external AI provider (`.z-ai-config`) for the **AI Assistant** tab, or if you open external website/donation links in your default browser.

### Where is my data stored?
In a single local SQLite database at:
```text
%APPDATA%\PocketInfoSalesOS\custom.db
```
Nothing is sent to The Pocket Info servers or any cloud CRM.

### How do I clear the demo data and start with my own business data?
Open **Settings -> Data** and click **Clear all CRM data**. Then fill in your company details under **Settings -> Business** and **Settings -> Sales**.

### Can multiple users share one database over the network?
No. Sales OS is a single-user, local-first desktop application using SQLite (`127.0.0.1`). It is designed for freelancers, independent consultants, agencies, and small business owners managing their workflow on one machine.

### Why is this release versioned `v0.9.0` instead of `v1.0.0`?
While the core CRM desktop application is fully functional, three gaps remain before calling it `v1.0.0`:
1. The uncompiled Next.js TypeScript/React `src/` source tree is not yet committed alongside the Electron shell and Prisma schema.
2. The `mcp-server/` folder referenced in **Settings -> MCP & AI** is not bundled in the portable archive.
3. The **AI Assistant** requires manual `.z-ai-config` setup.

See [Roadmap](roadmap.md) and [Audit Report](audit-report.md) for full details.

### Does "open source" mean someone can rebrand and sell Sales OS as closed-source software?
No. Because Sales OS uses **GNU GPL-3.0**, anyone who distributes modified or derivative versions must also distribute the complete corresponding source code under GPL-3.0. In addition, **The Pocket Info** trademarks and logos are not granted under the code license. See [Licensing](licensing.md).

### How can I support the project?
Voluntary donations are welcome via [Buy Me a Coffee](https://buymeacoffee.com/thepocketinfo) or [`docs/support.html`](support.html). Donations never unlock extra features or restrict free access.
