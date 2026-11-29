# Privacy & Local Data Handling

**The Pocket Info – Sales OS** is built around a **local-first** architecture. You own and control your data.

---

## 1. What Stays Local

- **All CRM records** (leads, contacts, companies, opportunities, quotations, proposals, follow-ups, tasks, customers, projects, payments, services, email templates, settings, and activity logs) are stored locally in:
  ```text
  %APPDATA%\PocketInfoSalesOS\custom.db
  ```
- **No telemetry or analytics**: Sales OS does not send usage telemetry, crash reports, license checks, or customer records to The Pocket Info or any third-party analytics service.
- **Loopback-only HTTP binding**: The internal Next.js server listens exclusively on `127.0.0.1`, never on `0.0.0.0` or external network interfaces.

---

## 2. When Data Leaves Your Machine (Explicit User Actions Only)

Data leaves your PC **only** when you explicitly trigger one of these actions:

1. **Optional AI Assistant (`/api/ai/chat`)**: If you manually create a `.z-ai-config` file and submit a prompt in the **AI Assistant** view, the server builds a read-only JSON summary snapshot (aggregate counts, top 8 open opportunities, up to 15 due follow-ups, 5 newest leads, 5 recent activities, top 5 outstanding project balances, and 3 latest quotations) and sends it to the AI endpoint URL you configured in `.z-ai-config`.
2. **Manual Backups & Exports**: Downloading a `.db` backup, exporting JSON (`Export all data`), or exporting leads CSV saves unencrypted files to the location you choose. Handle exported files carefully if they contain client contact details.
3. **External Links**: Clicking a website URL or donation link inside Electron opens your system browser via `shell.openExternal`.
4. **Standalone Support Web Page (`docs/support.html`)**: Only the standalone documentation HTML page (`docs/support.html`, not the Windows desktop app) loads the Buy Me a Coffee widget script (`https://cdnjs.buymeacoffee.com/1.0.0/button.prod.min.js`) when opened in a web browser.

---

## 3. Log Files

`resources/app/main.js` redirects the internal server stdout/stderr to `%APPDATA%\PocketInfoSalesOS\server.log` (overwritten on each launch). Prisma is configured with query logging (`log: ["query"]`), which logs parameterized SQL statements (`?` placeholders) rather than literal field values, though server error messages may appear if an API error occurs. Never share `server.log` publicly without reviewing it first.
