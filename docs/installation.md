# Installation Guide

## System Requirements

- **Operating System**: Windows 10 or Windows 11 (64-bit / x64)
- **RAM**: 4 GB minimum (8 GB recommended)
- **Disk Space**: ~600 MB free space after extracting the portable archive
- **Runtime Dependencies**: None required — Electron 45.5.0, embedded Node.js runtime, Chromium, and Prisma SQLite query engine (`query_engine-windows.dll.node`) are all bundled inside the portable folder.
- **Network / Internet**: Not required for any core CRM functionality. Everything runs locally on `127.0.0.1`.

---

## Portable Installation Steps

1. Go to [GitHub Releases](https://github.com/dhiraj790/the-pocket-info-sales-os/releases) and download `SalesOS-Windows-Portable-v0.9.0.zip`.
2. *(Optional but recommended)* Verify the SHA-256 checksum against `SalesOS-Windows-Portable-v0.9.0.zip.sha256`:
   ```powershell
   Get-FileHash .\SalesOS-Windows-Portable-v0.9.0.zip -Algorithm SHA256
   ```
3. Right-click the ZIP file -> **Extract All...** (or use 7-Zip) into a folder such as:
   `C:\Apps\SalesOS\`
4. Open the extracted folder and run **`SalesOS.exe`**.

### Windows SmartScreen Notice

Because `SalesOS.exe` is an unsigned open-source portable executable (no paid Authenticode code-signing certificate yet), Windows Defender SmartScreen may show a **"Windows protected your PC"** prompt on first launch:
1. Click **More info**.
2. Verify the publisher/file name (`SalesOS.exe`) matches the archive whose SHA-256 hash you verified.
3. Click **Run anyway**.

---

## Where Your Data Is Stored

Even though the application binary is portable, **your CRM database is stored outside the portable folder** in your Windows user profile:

```text
%APPDATA%\PocketInfoSalesOS\
├── custom.db     # Your SQLite CRM database
└── server.log    # Latest local server log (overwritten on each launch)
```

This design lets you upgrade to a newer portable ZIP version simply by replacing the application folder without overwriting your CRM data.

---

## Upgrading to a New Version

1. Close **Sales OS** completely.
2. Back up `%APPDATA%\PocketInfoSalesOS\custom.db` (or use **Settings -> Data -> Download backup** beforehand).
3. Delete or rename your old portable `SalesOS` folder and extract the new release ZIP.
4. Launch `SalesOS.exe` — it will automatically connect to your existing `%APPDATA%\PocketInfoSalesOS\custom.db`.

---

## Uninstalling

1. Delete the extracted `SalesOS` folder.
2. If you also want to remove all local CRM data and logs, delete `%APPDATA%\PocketInfoSalesOS\`.
