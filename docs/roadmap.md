# Roadmap

This roadmap reflects verified gaps identified during the `v0.9.0` public launch audit and planned milestones toward `v1.0.0`.

---

## `v0.9.0` (Current — Public Portable Beta)
- [x] Self-contained Windows x64 Electron portable build (`SalesOS.exe`)
- [x] Full local CRM workflow (Leads, Companies, Contacts, Pipeline, Quotations, Services, Follow-ups, Tasks, Customers, Projects, Payments, Email Templates, Reports, Activity History, Settings)
- [x] Bundled local stdio MCP server (`mcp-server/index.ts` & `mcp-server/index.mjs`) with MCP audit logging
- [x] Offline read-only CRM snapshot mode in AI Assistant when `.z-ai-config` is unconfigured
- [x] Windows-safe live SQLite backup & restore without `EPERM` file-lock errors
- [x] Clean pre-seeded demo SQLite database (test artifacts removed)
- [x] Public GitHub repository documentation, GNU GPL-3.0 license, third-party notices, security policy, and voluntary support links
- [x] Reproducible portable ZIP packaging script (`scripts/package-portable.ps1`) and automated API/MCP/restore verification suite (`tests/verify_app.py`)

---

## `v1.0.0` (Planned — Full Source & Stable Release)
- [ ] **Import uncompiled Next.js TypeScript/React `src/` tree** so contributors can run `npm run build` from source and GitHub Actions can verify full Next.js + Electron reproducible builds
- [ ] **In-app AI Provider Settings UI**: Allow configuring an OpenAI-compatible or local Ollama endpoint directly inside Settings without manual `.z-ai-config` placement
- [ ] **Fix HTML `<title>` & remove residual template/Linux assets**: Update compiled page `<title>` (`The Pocket Info – Sales OS`), remove unused template `public/logo.svg`, and prune Linux `@img/sharp-libvips-linux-*` binaries from Windows builds

---

## Future Ideas (Post-`v1.0.0`)
- Automated encrypted/scheduled local database backups inside `%APPDATA%\PocketInfoSalesOS\backups\`
- Native PDF quotation generation without relying on browser print dialog
- Multi-currency exchange-rate display helpers on Dashboard & Reports
- Optional MSI/NSIS Windows installer alongside the portable ZIP
