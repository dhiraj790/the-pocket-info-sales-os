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

## 3. Built-in AI Assistant & Optional `.z-ai-config`

The **AI Assistant** tab (`POST /api/ai/chat`) works **offline out of the box** in local read-only snapshot mode, answering questions directly from your SQLite database without any API key or internet connection.

To optionally connect an external LLM provider, create a `.z-ai-config` JSON file in one of these locations (in priority order):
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

## 4. Local MCP Server (`mcp-server/`)

Sales OS includes a local stdio MCP server in [`mcp-server/`](../mcp-server/README.md) (`mcp-server/index.ts` for Bun and `mcp-server/index.mjs` for Node.js or `SalesOS.exe`). Every write operation validates inputs and logs entries to `Activity` and `AuditLog` with `source: "mcp"`.
