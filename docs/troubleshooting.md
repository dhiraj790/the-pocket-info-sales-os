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

## 3. AI Assistant returns `Configuration file not found or invalid`
The built-in **AI Assistant** requires an optional `.z-ai-config` file (`baseUrl` + `apiKey`) that is not bundled for security reasons.
- Core CRM features work 100% without it.
- To enable AI Assistant, follow [Configuration Guide — Optional AI Assistant](configuration.md#3-optional-ai-assistant-configuration-z-ai-config).

## 4. MCP Server (`mcp-server/index.ts`) not found
The UI tab **Settings -> MCP & AI** mentions `mcp-server/index.ts` and `bun`, which are not included in the `v0.9.0` portable Windows package. No action is broken in the core CRM — MCP integration is tracked on the [Roadmap](roadmap.md).

## 5. Database Restore requires restarting Sales OS
When restoring a `.db` backup under **Settings -> Data -> Restore backup**:
- After clicking **Restore backup**, close **Sales OS** completely and reopen `SalesOS.exe` so the Prisma client reloads the replaced SQLite file.
- If a Windows file lock error occurs while restoring, close Sales OS, back up your current `%APPDATA%\PocketInfoSalesOS\custom.db`, replace it manually with your backup `.db` file, and relaunch `SalesOS.exe`.

## 6. Second window does not open when clicking `SalesOS.exe` again
Sales OS uses Electron's single-instance lock (`app.requestSingleInstanceLock()`) to protect your SQLite database from concurrent writes. Clicking `SalesOS.exe` while it is already running focuses the existing window.
