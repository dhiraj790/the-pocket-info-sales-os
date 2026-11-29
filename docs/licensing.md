# Licensing & Third-Party Compliance

## License Choice: GNU GPL-3.0

**The Pocket Info – Sales OS** is licensed under the **GNU General Public License v3.0 (GPL-3.0)** ([`../LICENSE`](../LICENSE)).

### Why GPL-3.0 Instead of MIT or Apache-2.0?

The project goal is to release Sales OS as **free, open-source software** while **distinguishing open-source access from unrestricted proprietary/closed-source commercialization**:

| License | Free to Use & Modify? | Allows Proprietary / Closed-Source Commercial Forks? | Patent Grant | Trademark Clause |
| :--- | :--- | :--- | :--- | :--- |
| **MIT** | Yes | **Yes** — anyone can rebrand, close the source, and sell it commercially with only a copyright notice | No | No |
| **Apache-2.0** | Yes | **Yes** — allows closed-source commercial derivatives, though Section 6 protects trademarks | Yes | Yes (Section 6) |
| **GNU GPL-3.0 (Selected)** | Yes | **No** — derivative works distributed to others (including commercial offerings) **must** remain open source under GPL-3.0 | Yes (Section 11) | Brand trademarks remain reserved |

**Trade-offs considered:**
- **Why not MIT?** MIT lets third parties wrap or fork Sales OS into a closed-source paid product with no obligation to share improvements back with the community.
- **Why not Apache-2.0?** Apache-2.0 adds strong patent protection and explicit trademark protection, which are valuable, but still permits proprietary closed-source commercial redistribution.
- **Why GPL-3.0?** GPL-3.0 keeps Sales OS genuinely free and OSI-approved open source: freelancers, agencies, and businesses can use it freely for their own operations, and developers can study, fork, and improve it — while ensuring any distributed derivative work remains open source under the same license.
- **Note on OSI compliance:** No OSI-approved open-source license prohibits end users from *using* the software in a commercial business (Open Source Definition §6). Instead, GPL-3.0 protects against *closed-source commercial appropriation* by enforcing copyleft on all distributed modifications.

---

## Brand & Trademark Notice

The **GNU GPL-3.0** license grants rights to the software code under its terms. It does **not** grant permission to use the **The Pocket Info** name, domain (`thepocketinfo.com`), or logo marks (`pi-icon.png`, `icon.ico`) to imply endorsement or pass off modified forks as official releases from The Pocket Info.

---

## Third-Party Compatibility Check

All runtime dependencies bundled with the Windows portable build were audited:
- **Electron 45.5.0**: MIT (`LICENSE.electron.txt`) — GPL-3.0 compatible.
- **Chromium**: BSD / MIT / Apache-2.0 / LGPL / MPL (`LICENSES.chromium.html`) — preserved in portable distributions.
- **Next.js, React, Radix UI, Tailwind, TanStack, Recharts, etc.**: MIT / ISC — GPL-3.0 compatible.
- **Prisma (`@prisma/client`), `sharp`, `@swc/helpers`**: Apache-2.0 — GPL-3.0 compatible.
- **`@img/sharp-win32-x64` / `libvips`**: `Apache-2.0 AND LGPL-3.0-or-later` — GPL-3.0 compatible.

Full component attribution is maintained in [`../THIRD-PARTY-NOTICES.md`](../THIRD-PARTY-NOTICES.md).
