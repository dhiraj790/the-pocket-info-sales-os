# Third-Party Notices and Attribution

**The Pocket Info – Sales OS** is licensed under the **GNU General Public License v3.0 (GPL-3.0)** (see [`LICENSE`](LICENSE)).  
All third-party components bundled with the portable Windows distribution retain their original licenses and copyright notices. We do not claim ownership over any third-party runtime, framework, icon set, or library.

---

## 1. Desktop Runtime & Browser Engine

| Component | Version | License | Notice Location |
| :--- | :--- | :--- | :--- |
| **Electron** | 45.5.0 | MIT | [`LICENSE.electron.txt`](LICENSE.electron.txt) |
| **Chromium & Embedded Libraries** (including `ffmpeg.dll`, ANGLE, SwiftShader, ICU, V8) | Bundled with Electron 45.5.0 | BSD / MIT / Apache-2.0 / LGPL / MPL & others | `LICENSES.chromium.html` (included in portable ZIP release) |

---

## 2. Bundled Server & Application Dependencies

The Windows portable server (`resources/app/server/`) bundles production dependencies under `node_modules/` and compiled Next.js assets:

| Package | Version | License | Notes |
| :--- | :--- | :--- | :--- |
| `next` | 16.1.3 (package.json `^16.1.1`) | MIT | React full-stack framework (standalone server output) |
| `@next/env` | 16.1.3 | MIT | Environment variable loader |
| `react` / `react-dom` | 19.2.3 (package.json `^19.0.0`) | MIT | UI library |
| `@prisma/client` | 6.19.2 (package.json `^6.11.1`) | Apache-2.0 | SQLite ORM & Windows query engine (`query_engine-windows.dll.node`) |
| `sharp` | 0.34.5 | Apache-2.0 | Image processing wrapper |
| `@img/sharp-win32-x64` | 0.34.5 | Apache-2.0 AND LGPL-3.0-or-later | Native Windows image processing binary |
| `@img/sharp-linux-x64` / `linuxmusl-x64` | 0.34.5 | Apache-2.0 | Residual Linux binaries from build host (unused on Windows) |
| `@img/sharp-libvips-linux-x64` / `linuxmusl-x64` | 1.2.4 | LGPL-3.0-or-later | Residual Linux libvips binaries from build host (unused on Windows) |
| `@img/colour` | 1.0.0 | MIT | Color conversion helper |
| `@swc/helpers` | 0.5.15 | Apache-2.0 | SWC runtime helpers |
| `detect-libc` | 2.1.2 | Apache-2.0 | C standard library detection |
| `semver` | 7.7.3 | ISC | Semantic version parsing |
| `styled-jsx` | 5.1.6 | MIT | Scoped CSS runtime |
| `typescript` | 5.9.3 | Apache-2.0 | TypeScript runtime dependency |
| `client-only` | 0.0.1 | MIT | Next.js client module marker |

### Frontend & Server Libraries Compiled into the Application Bundle

Per `resources/app/server/package.json`, the application bundle also incorporates compiled code from:

- **UI & Styling**: Tailwind CSS (MIT), Radix UI primitives (MIT), `lucide-react` (ISC), `class-variance-authority` (Apache-2.0), `clsx` (MIT), `tailwind-merge` (MIT), `cmdk` (MIT), `sonner` (MIT), `vaul` (MIT), `framer-motion` (MIT), `next-themes` (MIT), `embla-carousel-react` (MIT), `react-resizable-panels` (MIT).
- **Forms, Tables, Charts & Utilities**: `@tanstack/react-query` (MIT), `@tanstack/react-table` (MIT), `react-hook-form` (MIT), `@hookform/resolvers` (MIT), `zod` (MIT), `zustand` (MIT), `recharts` (MIT), `date-fns` (MIT), `papaparse` (MIT), `uuid` (MIT), `react-markdown` (MIT), `@mdxeditor/editor` (MIT), `@dnd-kit/*` (MIT), `react-day-picker` (MIT), `input-otp` (MIT), `react-syntax-highlighter` (MIT), `next-intl` (MIT), `next-auth` (ISC), `z-ai-web-dev-sdk` (bundled in `node_modules`).

---

## 3. Licensing Compatibility Summary

- All permissive dependencies (`MIT`, `ISC`, `BSD-3-Clause`, `Apache-2.0`) and `LGPL-3.0-or-later` components are compatible with redistribution under **GNU GPL-3.0**.
- Portable binary releases **must** retain `LICENSE`, `LICENSE.electron.txt`, `LICENSES.chromium.html`, and this `THIRD-PARTY-NOTICES.md` file.
- **The Pocket Info** name, domain (`thepocketinfo.com`), and brand marks (`pi-icon.png`, `icon.ico`) remain trademarks of **The Pocket Info**; open-source licensing does not grant endorsement or trademark rights.
