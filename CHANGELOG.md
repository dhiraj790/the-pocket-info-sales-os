# Changelog

All notable changes to **The Pocket Info – Sales OS** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.9.0] - 2026-11-30

Public open-source portable beta release (`SalesOS-Windows-Portable-v0.9.0.zip`).

### Added
- Public GitHub repository structure, GNU GPL-3.0 license (`LICENSE`), and third-party notices (`THIRD-PARTY-NOTICES.md`, `LICENSE.electron.txt`).
- Local stdio MCP server (`mcp-server/index.ts` for Bun and `mcp-server/index.mjs` for Node.js/Electron) exposing 13 validated CRM read/write tools logged with `source: "mcp"`.
- Offline read-only CRM snapshot mode in `POST /api/ai/chat` when `.z-ai-config` is not configured.
- Complete documentation suite under `docs/` (`getting-started.md`, `installation.md`, `user-guide.md`, `configuration.md`, `troubleshooting.md`, `faq.md`, `privacy.md`, `roadmap.md`, `licensing.md`, `audit-report.md`, and `support.html`).
- Community templates (`CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, `SUPPORT.md`, `.github/FUNDING.yml`, issue templates, and PR template).
- Packaging script (`scripts/package-portable.ps1`) for reproducible clean Windows portable ZIP + SHA-256 checksum generation.
- Automated API, DB restore, AI offline mode, and MCP stdio verification suite (`tests/verify_app.py`) and GitHub Actions workflow (`.github/workflows/ci.yml`).
- Real application screenshots in `assets/screenshots/`.

### Fixed
- Fixed Windows `EPERM` SQLite file-lock error during `POST /api/settings/restore` by sharing a single Prisma client and disconnecting/reconnecting around database replacement (`resources/app/server/server.js` + startup `.restore` handling in `resources/app/main.js`).
- Removed leftover E2E and MCP smoke test records (`LD-000015`, `LD-000016`, test `Activity`/`AuditLog` entries) from the bundled demo database (`resources/app/server/db/custom.db`) and reset counters to match the 14 seeded demo leads.

### Known Limitations (Why v0.9.0 Beta instead of v1.0.0)
- **Compiled Next.js bundle only**: The uncompiled Next.js TypeScript/React `src/` directory is not yet included in this repository (only `main.js`, `server.js`, `mcp-server/`, `prisma/schema.prisma`, `prisma/seed.ts`, and the pre-built `.next-salesos` standalone output in the portable release).
