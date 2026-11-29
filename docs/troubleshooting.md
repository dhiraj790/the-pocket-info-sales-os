# Troubleshooting

## 1. "SalesOS.exe" shows "Windows protected your PC"
Windows SmartScreen warns on unsigned executables downloaded from the internet.
- Verify the ZIP SHA-256 checksum matches the release page.
- Click **More info** -> **Run anyway**.

## 2. "Sales OS could not start — The local CRM server did not respond"
Check `%APPDATA%\PocketInfoSalesOS\server.log` for the exact error. Common causes:
- **Running inside a read-only folder or ZIP**: Make sure you extracted the entire ZIP archive to a normal writable folder (not running directly inside Windows Explorer's ZIP preview, and not in `C:\Program Files\`).
- **Antivirus blocking `SalesOS.exe` or `query_engine-windows.dll.node`**: Electron spawning itself with `ELECTRON_RUN_AS_NODE=1` can occasionally trigger heuristic antivirus quarantine. Check your antivirus protection history and restore/allow the extracted folder if quarantined.
- **All fallback ports busy**: Ports `49510`, `53421`, `58121`, `60210`, `62871` are tried in order. Close conflicting local processes if all five are occupied.

## 3. AI Assistant offline mode vs. external provider
When no `.z-ai-config` file is configured, the **AI Assistant** runs in **offline local-snapshot mode** (read-only answers computed locally from SQLite). If you configured `.z-ai-config` and see an error, verify `baseUrl`, `apiKey`, and internet connectivity, or remove `.z-ai-config` to return to offline mode.

## 4. Running the Local MCP Server without Bun
**Settings -> MCP & AI** shows `"command": "bun", "args": ["<install-path>/mcp-server/index.ts"]`. Both `mcp-server/index.ts` (Bun) and `mcp-server/index.mjs` (Node.js) are included. If you do not have Bun installed, configure your MCP client to run `"command": "node"` with `"args": ["<install-path>/mcp-server/index.mjs"]` (see [`mcp-server/README.md`](../mcp-server/README.md)).

## 5. Database Restore on Windows
`resources/app/server/server.js` disconnects Prisma before replacing `custom.db` and reconnects automatically. If you ever experience a file lock from an external SQLite viewer or antivirus tool, close any external database browser, or close `SalesOS.exe`, replace `%APPDATA%\PocketInfoSalesOS\custom.db` with your backup, and relaunch `SalesOS.exe`.

## 6. Second window does not open when clicking `SalesOS.exe` again
Sales OS uses Electron's single-instance lock (`app.requestSingleInstanceLock()`) to protect your SQLite database from concurrent writes. Clicking `SalesOS.exe` while it is already running focuses the existing window.
