# Security Policy

## Supported Versions

| Version | Supported | Notes |
| :--- | :--- | :--- |
| `0.9.x` (Latest portable beta) | :white_check_mark: Yes | Active security fixes and updates |
| Earlier internal builds | :x: No | Upgrade to the latest release |

---

## Reporting a Vulnerability

**Please do NOT report security vulnerabilities through public GitHub issues, discussions, or pull requests.**

If you discover a security issue in **The Pocket Info – Sales OS** (for example: local privilege escalation, Electron context isolation bypass, arbitrary file read/write in the local server, SQLite backup/restore path traversal, or exposed credentials):

1. Report it privately through **GitHub Security Advisories** (*Security* tab -> *Report a vulnerability* in this repository) if enabled, **or**
2. Contact the maintainer directly through the official website: [https://thepocketinfo.com](https://thepocketinfo.com) with the subject prefix `[SECURITY] Sales OS`.

Please include:
- A clear description of the vulnerability and potential impact
- Step-by-step reproduction instructions or a minimal proof of concept
- Affected version (`Sales OS` version and Windows version)
- Any suggested remediation, if known

We aim to acknowledge security reports within **72 hours** and keep you updated as we investigate and prepare a fix.

---

## Security Architecture Notes

- **Loopback-only local server**: `resources/app/main.js` binds the internal Next.js server strictly to `127.0.0.1` on an available local port (`[49510, 53421, 58121, 60210, 62871]`) rather than exposing `0.0.0.0`.
- **Electron BrowserWindow hardening**: `contextIsolation: true`, `nodeIntegration: false`, external HTTP/HTTPS links routed through `shell.openExternal`, and non-local navigations blocked from loading inside the CRM window.
- **No cloud CRM backend**: All CRM data stays in `%APPDATA%\PocketInfoSalesOS\custom.db` on the user's machine.
- **Database backups & exports**: Backup downloads (`GET /api/settings/backup`), JSON exports (`GET /api/settings/export-all`), and CSV exports contain unencrypted CRM data — store exported files securely.
- **Optional AI Assistant**: If you configure `.z-ai-config` for `/api/ai/chat`, a read-only summary snapshot of your CRM counts and top records is sent to your configured AI endpoint when you submit a prompt. Never commit `.z-ai-config` or `.env` files.
