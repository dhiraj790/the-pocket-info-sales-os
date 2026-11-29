# Configuration Guide

## 1. In-App Settings (Recommended)

Most configuration is handled inside **Sales OS -> Settings** and persisted in your local SQLite database (`Setting` table):

- **Business Profile**: Business name, website URL, contact email, phone, address, email signature.
- **Sales Defaults**: Default currency (`INR`, `USD`, `GBP`, etc.), quotation prefix (`QT`), quotation validity period (days), default tax %, default payment terms, standard terms & conditions.

---

## 2. Database & Runtime Paths

When launched via `SalesOS.exe`, the Electron main process (`resources/app/main.js`) automatically configures:

| Setting | Behavior in Portable App |
| :--- | :--- |
| `DATABASE_URL` | `file:<APPDATA>/PocketInfoSalesOS/custom.db` |
| `HOSTNAME` | `127.0.0.1` (loopback only) |
| `PORT` | First free port from `[49510, 53421, 58121, 60210, 62871]` |
| `PRISMA_QUERY_ENGINE_LIBRARY` | Bundled `resources/app/server/node_modules/.prisma/client/query_engine-windows.dll.node` |
| Server log file | `%APPDATA%\PocketInfoSalesOS\server.log` (reset on launch) |

If you run `resources/app/server/server.js` manually during development, see [`.env.example`](../.env.example).

---

## 3. Optional AI Assistant Configuration (`.z-ai-config`)

The **AI Assistant** tab (`/api/ai/chat`) is **optional** and **not required** for any CRM feature.

It uses `z-ai-web-dev-sdk`, which checks for a JSON configuration file named `.z-ai-config` in the following locations (in priority order):
1. Application server working directory (`resources/app/server/.z-ai-config`)
2. Your Windows user home directory (`%USERPROFILE%\.z-ai-config`)
3. `/etc/.z-ai-config` (Linux/macOS only)

Template (see [`.z-ai-config.example`](../.z-ai-config.example)):
```json
{
  "baseUrl": "https://your-compatible-ai-endpoint/v1",
  "apiKey": "your-api-key"
}
```

> **Security Warning:** Never place real API keys inside any directory you plan to archive, share, or commit to Git. Putting `.z-ai-config` in `%USERPROFILE%\.z-ai-config` keeps credentials separate from the portable `SalesOS` folder.

---

## 4. Known Note on `Settings -> MCP & AI`

The UI in `v0.9.0` displays instructions referencing a local `mcp-server/` directory for Claude Desktop / Cursor. That `mcp-server/` directory is **not bundled** in the `v0.9.0` Windows portable package. See [`docs/audit-report.md`](audit-report.md) and [`docs/roadmap.md`](roadmap.md).
