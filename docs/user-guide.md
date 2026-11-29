# User Guide

This guide covers all implemented modules in **The Pocket Info – Sales OS (`v0.9.0`)**.

---

## Navigation & Productivity Shortcuts

- **Global Command Palette (`Ctrl+K`)**: Search across leads, companies, contacts, opportunities, quotations, customers, and projects from anywhere in the app.
- **Quick Create (`+ New`)**: Top-right button to create a Lead, Opportunity, Quotation, Follow-up, or Task without leaving your current screen.
- **Notifications Bell**: Surfaces due and overdue follow-ups and tasks.

---

## Modules Overview

### 1. Dashboard
Displays 12 live KPI cards computed from your SQLite database:
- Total Leads, New Leads This Month, Qualified Leads
- Active Opportunities, Total Pipeline Value & Probability-Weighted Value
- Offers Sent, Offers Accepted, Closed Deals
- Revenue Received, Outstanding Payments
- Follow-ups Due Today, Overdue Follow-ups & Tasks

Includes four visual charts: *Lead Acquisition Trend (6 months)*, *Leads by Source*, *Pipeline Distribution (open by stage)*, and *Revenue by Category*.

### 2. Leads
- **Views**: Switch between **Table** and **Kanban** views.
- **Filtering & Bulk Actions**: Filter by status, source, or temperature (`Hot`, `Warm`, `Cold`); select multiple leads for bulk status/assignment updates.
- **CSV Import & Export**: Click **Import** to upload CSV prospect lists, or **Export** to download filtered leads as CSV.
- **Convert to Customer**: Convert won/qualified leads directly into Customer records.

### 3. Companies & Contacts
- **Companies**: Store company name, website, industry, location, country, size, LinkedIn URL, source, and notes, linked to Contacts, Leads, and Opportunities.
- **Contacts**: Track individual decision makers, positions, emails, phone numbers, WhatsApp numbers, and communication preferences.

### 4. Sales Pipeline (Opportunities)
- Track active deals across 10 stages: *New Opportunity*, *Contacted*, *Discovery*, *Qualified*, *Sample / Demo*, *Quotation Prepared*, *Quotation Sent*, *Negotiation*, *Won*, and *Lost*.
- Drag or update stages; probability-weighted pipeline totals update automatically.
- Convert won opportunities directly into Customers & Projects.

### 5. Offers & Quotations
- Create multi-currency quotations (`INR`, `USD`, `GBP`, etc.) with line items, quantities, unit prices, percentage or fixed discounts, tax percentages, payment terms, delivery timelines, and validity dates.
- Track statuses: *Draft*, *Ready for Review*, *Sent*, *Viewed*, *Accepted*, *Rejected*, *Expired*, *Cancelled*.
- Duplicate existing quotations, convert accepted quotations into Projects, or print/export a clean quotation document.

### 6. Services & Pricing
- Maintain your **Service Categories**, **Services** (deliverables, base/minimum price, timeline, revision policy, add-ons), and **Packages** for fast insertion into quotations.

### 7. Follow-ups & Tasks
- **Follow-ups**: Filter by *Today*, *Overdue*, *Upcoming*, and *Completed*. Mark complete with an outcome note or snooze to a later date.
- **Tasks & Calendar**: Track internal action items by priority (*Low*, *Medium*, *High*, *Urgent*), category, and due date.

### 8. Delivery: Customers, Projects & Payments
- **Customers**: View agreed project totals, payments received, and outstanding balances per client.
- **Projects & Orders**: Track project codes (`PRJ-0001`), scope, deliverables, start/expected end dates, and status (*Not Started*, *In Progress*, *Under Review*, *Completed*).
- **Payments**: Log `Paid` or `Refunded` transactions with payment method (`Bank Transfer`, `UPI`, `PayPal`, etc.) and reference IDs.

### 9. Insights & Tools
- **Email Templates**: 13 pre-loaded templates with `{{placeholder}}` variables (`{{contact_name}}`, `{{company_name}}`, `{{quotation_number}}`, `{{service_name}}`, `{{website_url}}`, `{{sender_name}}`).
- **Reports & Analytics**: Switch between *Revenue*, *Leads*, and *Pipeline* analytics across configurable date ranges.
- **Activity History**: Chronological audit log of creates, updates, status/stage changes, imports, exports, backups, and deletions, tagged with source badges (`APP`, `MCP`, `AI`).
- **AI Assistant**: Read-only Q&A view against a live CRM snapshot. *Requires external `.z-ai-config` provider setup; see [Configuration](configuration.md).*

### 10. Settings & Data Management
- **Business**: Business name, website, contact email/phone, address, email signature.
- **Sales**: Default currency, quotation prefix, validity days, default tax %, payment terms, terms & conditions.
- **Data**: Download raw `.db` backup, restore `.db` backup, export full JSON snapshot, load demo data (on empty CRM), or clear all CRM data.
