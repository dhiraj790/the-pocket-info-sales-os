# Contributing to The Pocket Info – Sales OS

Thank you for your interest in contributing to **Sales OS**!  
This guide explains how the repository is organized today, how to set up your local environment, and how to submit high-quality contributions.

---

## Important Note on Repository Scope (v0.9.0)

At `v0.9.0`, this repository contains:
- The Electron desktop shell (`resources/app/main.js`, `resources/app/package.json`)
- The Next.js standalone server bootstrap (`resources/app/server/server.js`, `resources/app/server/package.json`)
- The complete Prisma SQLite schema and database seed (`resources/app/server/prisma/schema.prisma`, `resources/app/server/prisma/seed.ts`)
- Public assets (`resources/app/server/public/`), packaging scripts (`scripts/`), automated smoke tests (`tests/`), and project documentation (`docs/`)

The pre-compiled Next.js standalone runtime (`.next-salesos/`) is distributed in the Windows portable release ZIP (`SalesOS-Windows-Portable-v0.9.0.zip`) and is not tracked as compiled build output in Git. The original uncompiled `src/` TypeScript/React pages and components are pending upstream import into this repository (see [`docs/audit-report.md`](docs/audit-report.md) and [`docs/roadmap.md`](docs/roadmap.md)).

Contributions right now are especially welcome for:
- Electron desktop shell improvements (`resources/app/main.js`)
- Prisma schema / seed improvements (`resources/app/server/prisma/`)
- Windows packaging, smoke tests, and CI automation (`scripts/`, `tests/`, `.github/`)
- Bug reports, UX feedback, and documentation improvements (`docs/`)

---

## Getting Started

### 1. Fork and Clone

1. Fork this repository on GitHub.
2. Clone your fork locally:
   ```powershell
   git clone https://github.com/<your-username>/the-pocket-info-sales-os.git
   cd the-pocket-info-sales-os
   ```

### 2. Prerequisites (Windows)

- **Windows 10 or Windows 11 (64-bit)**
- **Node.js 20+** (for syntax checks and Prisma CLI if working on schema/seed)
- **Python 3.10+** (for running the automated API smoke test suite in `tests/verify_app.py`)
- **PowerShell 5.1+** (for packaging scripts in `scripts/`)
- **Portable Runtime Binary**: To run and test the desktop shell locally, download `SalesOS-Windows-Portable-v0.9.0.zip` from [GitHub Releases](https://github.com/dhiraj790/the-pocket-info-sales-os/releases) and extract the Electron runtime files alongside your working copy (they are `.gitignore`d so they will never pollute your commits).

### 3. Running Locally for Testing

If you have the portable runtime extracted in your working directory:
- Launch `SalesOS.exe` directly for end-to-end desktop testing (data is stored in `%APPDATA%\PocketInfoSalesOS\custom.db`).
- To run the automated smoke test suite against an isolated temporary database without touching your personal CRM data:
  ```powershell
  python tests\verify_app.py
  ```

---

## Submitting Changes

1. Create a descriptive feature or fix branch from `main`:
   ```powershell
   git checkout -b fix/short-description
   ```
   Use prefixes such as `feat/`, `fix/`, `docs/`, `test/`, or `chore/`.
2. Make focused, well-scoped changes. Preserve existing comments and documentation unless your change updates that behavior.
3. Verify your changes:
   - Run `node --check resources/app/main.js` and `node --check resources/app/server/server.js`.
   - Run `python tests/verify_app.py` if you have the portable runtime present.
   - Verify no `.env`, `.z-ai-config`, `*.db`, or `*.log` files are staged (`git status`).
4. Commit with a clear message describing *what* changed and *why*.
5. Push your branch to your fork and open a Pull Request using the PR template.

---

## Coding Standards

- **JavaScript / TypeScript**: Keep functions small, clear, and well-structured with explicit error handling. Never commit hardcoded credentials, API keys, or machine-specific paths.
- **Database**: Money amounts in `schema.prisma` must always be stored as integer minor units (`*Minor`, e.g., paise/cents) — never floating-point numbers.
- **Documentation**: Only document implemented, verified behavior. Never invent unimplemented features.

---

## Reporting Bugs & Requesting Features

- **Bugs**: Use the [Bug Report issue template](.github/ISSUE_TEMPLATE/bug_report.yml). Include your Windows version, Sales OS version, exact reproduction steps, and sanitized excerpts from `%APPDATA%\PocketInfoSalesOS\server.log` (remove any sensitive contact/client details first).
- **Feature Requests**: Use the [Feature Request issue template](.github/ISSUE_TEMPLATE/feature_request.yml).
- **Security Issues**: **Do NOT open a public issue.** Follow [`SECURITY.md`](SECURITY.md).

---

## License

By contributing to Sales OS, you agree that your contributions will be licensed under the **GNU General Public License v3.0 (GPL-3.0)** as specified in [`LICENSE`](LICENSE).
