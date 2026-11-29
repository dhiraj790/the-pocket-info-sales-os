# Getting Started with Sales OS

Welcome to **The Pocket Info – Sales OS** — a local-first Windows desktop CRM for managing leads, sales pipelines, quotations, follow-ups, customer projects, and payments without cloud CRM subscriptions.

---

## 1. Download & Launch (Under 2 Minutes)

1. Download **`SalesOS-Windows-Portable-v0.9.0.zip`** from the [GitHub Releases](https://github.com/dhiraj790/the-pocket-info-sales-os/releases) page.
2. Extract the entire ZIP archive to a regular folder where you have write permissions, for example:
   `C:\Users\<YourName>\Apps\SalesOS\`
   *(Avoid extracting inside `C:\Program Files\` so Windows permissions do not interfere.)*
3. Double-click **`SalesOS.exe`**.

On first launch, Sales OS automatically:
- Creates `%APPDATA%\PocketInfoSalesOS\`
- Copies a pre-seeded demo SQLite database (`custom.db`) into `%APPDATA%\PocketInfoSalesOS\custom.db`
- Starts an internal loopback Next.js server on `127.0.0.1` (default port `49510`, or next free port from `[49510, 53421, 58121, 60210, 62871]`)
- Opens the native desktop application window

---

## 2. Explore the Demo Dataset vs. Starting Fresh

Sales OS ships with a realistic demo dataset (14 leads, 5 companies, 6 contacts, 7 pipeline opportunities, 4 quotations, 3 customers, 3 projects, 5 payments, 25 services, 8 packages, and 13 email templates) so you can explore every screen immediately.

When you are ready to enter your own real data:

1. Open **Settings -> Data** in the left sidebar.
2. Click **Clear all CRM data** to wipe the demo records cleanly.
   *(Or click **Load demo data** on an empty CRM if you want to restore a small sample dataset later.)*
3. Open **Settings -> Business** and enter your business name, website, contact email, phone, address, and email signature.
4. Open **Settings -> Sales** to configure default currency, quotation prefix (`QT`), validity days, tax percentage, and payment terms.

---

## 3. Your First Real Workflow

1. **Add or Import Leads**: Go to **Leads** -> click **+ New Lead** (or **Import** to upload a CSV file).
2. **Track Follow-ups**: Schedule a follow-up directly on a lead or in **Follow-ups** so nothing slips through the cracks.
3. **Create an Opportunity**: Move qualified leads into **Sales Pipeline** across stages from *New Opportunity* through *Negotiation* to *Won*.
4. **Send a Quotation**: Open **Offers & Quotations** -> **+ New Quotation**, pick items/discounts/tax, and print or save a PDF quotation.
5. **Convert to Customer & Project**: Convert a won lead or accepted quotation into a **Customer** and **Project**, then record **Payments** to track outstanding balances.
6. **Back Up Regularly**: Visit **Settings -> Data -> Download backup** to save a copy of your SQLite `.db` file (or export everything as JSON).

For deeper walkthroughs, see the [User Guide](user-guide.md).
