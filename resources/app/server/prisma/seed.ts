/**
 * THE POCKET INFO - SALES OS : database seed
 * Seeds configuration (service catalog, pipeline stages, email templates,
 * business settings) and a realistic demo dataset so every screen and
 * dashboard metric is computed from real database records.
 *
 * Run: bun prisma/seed.ts
 */
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

const now = new Date();
const daysAgo = (n: number, hour = 10, minute = 0) => {
  const d = new Date(now);
  d.setDate(d.getDate() - n);
  d.setHours(hour, minute, 0, 0);
  return d;
};
const daysAhead = (n: number, hour = 10, minute = 0) => daysAgo(-n, hour, minute);
const inr = (rupees: number) => rupees * 100; // major -> minor
const usd = (dollars: number) => dollars * 100;

async function main() {
  console.log("Seeding The Pocket Info - Sales OS ...");

  // ---- wipe (FK-safe order) ----
  await db.activity.deleteMany();
  await db.auditLog.deleteMany();
  await db.payment.deleteMany();
  await db.project.deleteMany();
  await db.customer.deleteMany();
  await db.quotationItem.deleteMany();
  await db.quotation.deleteMany();
  await db.proposal.deleteMany();
  await db.opportunity.deleteMany();
  await db.followUp.deleteMany();
  await db.task.deleteMany();
  await db.leadTag.deleteMany();
  await db.lead.deleteMany();
  await db.contact.deleteMany();
  await db.company.deleteMany();
  await db.package.deleteMany();
  await db.service.deleteMany();
  await db.serviceCategory.deleteMany();
  await db.emailTemplate.deleteMany();
  await db.pipelineStage.deleteMany();
  await db.tag.deleteMany();
  await db.setting.deleteMany();
  await db.user.deleteMany();

  // ---- settings ----
  await db.setting.create({
    data: {
      id: "business",
    value: JSON.stringify({
      businessName: "The Pocket Info",
      websiteUrl: "https://thepocketinfo.com/",
      contactEmail: "",
      contactPhone: "",
      addressLine: "",
      defaultCurrency: "INR",
      quotationPrefix: "QT",
      quotationValidityDays: 15,
      quotationPaymentTerms: "50% advance, 50% on delivery",
      quotationTerms:
        "1. This quotation is valid for 15 days from the date of issue.\n2. 50% advance payment required to commence work; balance on delivery.\n3. Prices are exclusive of applicable taxes unless stated otherwise.\n4. Delivery timelines commence after receipt of advance payment and complete requirements.\n5. Revisions as per the agreed scope. Additional scope billed separately.",
      emailSignature: "",
      taxPercentDefault: 0,
        backupFolder: "",
      }),
    },
  });
  await db.user.create({
    data: { name: "Sales Team", role: "Administrator" },
  });

  // ---- service catalog ----
  const dataCat = await db.serviceCategory.create({
    data: {
      name: "Data Services",
      description: "Primary revenue category - web scraping, B2B lead generation, data extraction and enrichment.",
      sortOrder: 1,
    },
  });
  const webCat = await db.serviceCategory.create({
    data: {
      name: "Website Development",
      description: "Secondary revenue category - WordPress, business and e-commerce website development.",
      sortOrder: 2,
    },
  });

  const dataServices: [string, string, number, number, string][] = [
    ["Website Data Scraping", "Extract structured business data from any website.", 8000, 5000, "3-7 days"],
    ["B2B Lead Generation", "Targeted prospect lists built to your ICP.", 12000, 8000, "3-7 days"],
    ["Business Email Extraction", "Verified business email addresses at scale.", 6000, 4000, "2-5 days"],
    ["Phone Number Extraction", "Business and decision-maker phone numbers.", 6000, 4000, "2-5 days"],
    ["Company Database Building", "Complete company profiles with firmographic data.", 15000, 10000, "5-10 days"],
    ["JustDial Data Extraction", "Category-wise JustDial business listings.", 5000, 3500, "2-4 days"],
    ["IndiaMART Data Extraction", "IndiaMART supplier and product data.", 5000, 3500, "2-4 days"],
    ["Google Maps Business Data", "Maps-based business research with reviews and contacts.", 7000, 4500, "2-5 days"],
    ["E-commerce Data Extraction", "Product, pricing and seller data from marketplaces.", 9000, 6000, "3-7 days"],
    ["Data Cleaning & Deduplication", "Standardize, validate and deduplicate raw lists.", 4000, 2500, "1-3 days"],
    ["Data Enrichment", "Append missing fields to existing databases.", 8000, 5000, "3-6 days"],
    ["Website & Contact Verification", "Verify live websites and contactability.", 3000, 2000, "1-3 days"],
    ["Custom Data Research", "Project-specific research with custom fields.", 15000, 10000, "5-10 days"],
    ["Large-scale Database Extraction", "100k+ record extraction programs.", 50000, 30000, "2-4 weeks"],
    ["Recurring Lead Generation", "Weekly/monthly recurring lead delivery.", 10000, 7000, "Recurring"],
  ];
  for (const [name, description, base, min, timeline] of dataServices) {
    await db.service.create({
      data: {
        categoryId: dataCat.id,
        name,
        description,
        deliverables: JSON.stringify(["Structured CSV/Excel file", "Field-level quality report", "Free replacement for invalid records"]),
        basePriceMinor: inr(base),
        minPriceMinor: inr(min),
        currency: "INR",
        deliveryTimeline: timeline,
        revisionPolicy: "Free corrections within 7 days of delivery",
        addOns: JSON.stringify([
          { name: "Website verification", priceMinor: inr(1500) },
          { name: "Priority delivery", priceMinor: inr(2000) },
        ]),
      },
    });
  }

  const webServices: [string, string, number, number, string][] = [
    ["WordPress Website Development", "Complete WordPress websites for businesses.", 25000, 15000, "2-3 weeks"],
    ["Business Website", "5-8 page professional business website.", 25000, 18000, "2 weeks"],
    ["Website Redesign", "Modernize an existing website.", 20000, 12000, "1-2 weeks"],
    ["Landing Page Development", "High-converting single page sites.", 12000, 8000, "4-7 days"],
    ["E-commerce Website", "WooCommerce / online store setup.", 75000, 50000, "4-6 weeks"],
    ["Website Maintenance", "Monthly updates, backups and monitoring.", 3000, 2000, "Monthly"],
    ["Custom Website Functionality", "Custom plugins and integrations.", 15000, 10000, "1-3 weeks"],
    ["SEO-friendly Development", "On-page SEO foundations baked in.", 10000, 6000, "1 week"],
    ["Website Performance Optimization", "Speed and Core Web Vitals optimization.", 8000, 5000, "3-7 days"],
    ["Business Automation Integrations", "CRM, WhatsApp and workflow automation.", 18000, 12000, "1-3 weeks"],
  ];
  for (const [name, description, base, min, timeline] of webServices) {
    await db.service.create({
      data: {
        categoryId: webCat.id,
        name,
        description,
        deliverables: JSON.stringify(["Design + development", "Responsive pages", "On-page SEO basics", "30 days post-launch support"]),
        basePriceMinor: inr(base),
        minPriceMinor: inr(min),
        currency: "INR",
        deliveryTimeline: timeline,
        revisionPolicy: "2 rounds of design revisions included",
        addOns: JSON.stringify([{ name: "Content writing", priceMinor: inr(5000) }, { name: "Logo design", priceMinor: inr(3000) }]),
      },
    });
  }

  const packages: [string, string, string | null, string, number, number, string[]][] = [
    ["STARTER", "Data Scraping", dataCat.id, "1,000 records with basic business information, CSV/Excel delivery and basic cleaning.", inr(7500), 4, ["1,000 records", "Basic business information", "CSV/Excel delivery", "Basic cleaning"]],
    ["GROWTH", "Data Scraping", dataCat.id, "5,000 records with expanded fields, deduplication and website verification.", inr(24000), 6, ["5,000 records", "Expanded fields", "Deduplication", "Website verification"]],
    ["CUSTOM", "Data Scraping", dataCat.id, "10,000 to 100,000+ records from custom sources with custom fields and advanced filtering.", inr(60000), 14, ["10,000-100,000+ records", "Custom sources", "Custom fields", "Advanced filtering", "Project-specific requirements"]],
    ["Landing Page", "Web Development", webCat.id, "Single high-converting landing page with responsive design.", inr(12000), 5, ["1 page design + build", "Responsive", "Contact form", "Basic SEO"]],
    ["Business Website", "Web Development", webCat.id, "Professional 5-8 page business website on WordPress.", inr(25000), 12, ["5-8 pages", "WordPress CMS", "Mobile responsive", "Contact forms", "On-page SEO"]],
    ["Professional Website", "Web Development", webCat.id, "Premium multi-page website with blog and advanced features.", inr(45000), 20, ["10-15 pages", "Blog + CMS", "Advanced UI", "Speed optimization", "Analytics setup"]],
    ["E-commerce Website", "Web Development", webCat.id, "Complete online store with payments and product management.", inr(75000), 30, ["Product catalog", "Payment gateway", "Order management", "Shipping setup", "Training session"]],
    ["Custom Website", "Web Development", webCat.id, "Fully custom project with bespoke functionality.", inr(150000), 45, ["Custom scope", "Bespoke design", "Integrations", "Dedicated support"]],
  ];
  for (const [name, _group, categoryId, description, priceMinor, deliveryDays, features] of packages) {
    await db.package.create({
      data: { name, categoryId, description, features: JSON.stringify(features), priceMinor, currency: "INR", deliveryDays, sortOrder: 0, active: true },
    });
  }

  // ---- pipeline stages ----
  const stageDefs = [
    ["New Opportunity", 10, "open", "#7a8b99"],
    ["Contacted", 20, "open", "#4a9dd4"],
    ["Discovery", 30, "open", "#3fa7c4"],
    ["Qualified", 45, "open", "#299d72"],
    ["Sample / Demo", 55, "open", "#2f9a84"],
    ["Quotation Prepared", 65, "open", "#d69a42"],
    ["Quotation Sent", 70, "open", "#e47b39"],
    ["Negotiation", 80, "open", "#d4693f"],
    ["Won", 100, "won", "#299d72"],
    ["Lost", 0, "lost", "#d45d5d"],
  ] as const;
  for (let i = 0; i < stageDefs.length; i++) {
    const [name, probability, kind, color] = stageDefs[i];
    await db.pipelineStage.create({ data: { name, probability, kind, color, sortOrder: i } });
  }

  // ---- email templates ----
  const templates: [string, string, string][] = [
    ["First Contact", "Intro - B2B data that actually converts", "Hi {{contact_name}},\n\nI came across {{company_name}} while researching growth-focused teams in your space. We help companies like yours get verified B2B prospect data - emails, phone numbers and firmographics - delivered in days, not weeks.\n\nWould a small free sample for {{website_url}} be useful to evaluate quality?\n\nBest,\n{{sender_name}}"],
    ["Website Redesign Outreach", "Quick note about {{website_url}}", "Hi {{contact_name}},\n\nI visited {{website_url}} today and noticed a few things that may be costing you leads: slow load time on mobile and no clear call-to-action above the fold.\n\nWe recently rebuilt a similar site in your industry and inquiries went up 40%. Happy to share a 2-minute walkthrough video of what we'd change on {{website_url}}.\n\nInterested?\n\n{{sender_name}}"],
    ["Website Development Offer", "Proposal: new website for {{company_name}}", "Hi {{contact_name}},\n\nThanks for the conversation about {{company_name}}'s website. Based on what you shared, here is what we propose:\n\n- 5-8 page responsive WordPress website\n- Modern design aligned to your brand\n- Contact forms + WhatsApp integration\n- On-page SEO foundations\n- Delivered in 2-3 weeks\n\nI am attaching the detailed quotation {{quotation_number}} with pricing and milestones.\n\nBest regards,\n{{sender_name}}"],
    ["Data Scraping Offer", "Sample data for {{company_name}} - and next steps", "Hi {{contact_name}},\n\nAs promised, attached is a free sample dataset for your target category. It includes business names, categories, phone numbers, emails and website URLs.\n\nIf the quality works for you, our GROWTH package covers 5,000 verified records with deduplication and website verification - delivery in about a week.\n\nThe formal quotation {{quotation_number}} is attached for your review.\n\n{{sender_name}}"],
    ["B2B Lead Generation Offer", "Verified {{service_name}} leads for {{company_name}}", "Hi {{contact_name}},\n\nFollowing your requirement for {{service_name}}, here is our plan:\n\n- Target geography and ICP filters agreed upfront\n- Sample batch for approval (first 500 records)\n- Weekly recurring delivery with a live quality dashboard\n\nQuotation {{quotation_number}} is attached. The sample costs nothing - you only pay once you approve quality.\n\nBest,\n{{sender_name}}"],
    ["Sample Delivery", "Your free data sample is ready", "Hi {{contact_name}},\n\nYour free sample dataset for {{service_name}} is attached (500 records).\n\nWhat to check:\n1. Field completeness\n2. Email deliverability\n3. Phone number accuracy\n\nReply with your feedback and I will prepare the full quotation for {{company_name}}.\n\n{{sender_name}}"],
    ["Quotation Sending", "Quotation {{quotation_number}} for {{company_name}}", "Hi {{contact_name}},\n\nPlease find attached quotation {{quotation_number}} covering {{service_name}}.\n\nSummary:\n- Total as per attached PDF\n- Payment: 50% advance, 50% on delivery\n- Delivery: as per the timeline in the document\n\nThe quotation is valid for 15 days. Happy to walk you through any line item on a quick call.\n\nBest regards,\n{{sender_name}}"],
    ["Follow-up", "Following up - {{service_name}} for {{company_name}}", "Hi {{contact_name}},\n\nJust following up on my earlier note about {{service_name}}. I know priorities shift, so I wanted to check if this is still on your radar for {{company_name}}.\n\nIf it helps, I can send a fresh sample or adjust the scope entirely.\n\n{{sender_name}}"],
    ["Proposal Follow-up", "Any questions on our proposal?", "Hi {{contact_name}},\n\nI wanted to make sure the proposal for {{company_name}} reached you and whether the team has any questions on scope, timeline or pricing.\n\nIf useful, I can set up a 15-minute call to walk through the plan.\n\n{{sender_name}}"],
    ["Negotiation", "Flexible options for {{company_name}}", "Hi {{contact_name}},\n\nThanks for the candid feedback on pricing. Here are two options that might work better:\n\n1. Phased scope: start with the highest-value subset now, add the rest next month.\n2. Volume adjustment: reduce record count to hit your budget, keep the same quality bar.\n\nBoth keep delivery timelines intact. Which suits {{company_name}} better?\n\n{{sender_name}}"],
    ["Payment Reminder", "Payment reminder - {{quotation_number}}", "Hi {{contact_name}},\n\nA gentle reminder that payment for {{quotation_number}} ({{company_name}}) is due. Attached is the invoice again for your reference.\n\nIf it is already processed, please ignore this note.\n\nThanks,\n{{sender_name}}"],
    ["Client Onboarding", "Welcome aboard, {{company_name}}", "Hi {{contact_name}},\n\nWelcome aboard! We are excited to start on {{company_name}}'s project.\n\nNext steps:\n1. Share your target category / ICP details\n2. Approve the sample batch\n3. Kickoff within 48 hours of advance payment\n\nA dedicated point of contact will keep you updated at every step.\n\n{{sender_name}}"],
    ["Post-Delivery", "Delivery complete - how did we do?", "Hi {{contact_name}},\n\nThe final files for {{company_name}} have been delivered. A quick checklist:\n\n- Dataset / website handover attached\n- Free replacement window is open for 7 days\n- Happy to schedule a walkthrough if useful\n\nIf everything looks good, a short testimonial would mean a lot to a small team like ours.\n\n{{sender_name}}"],
  ];
  for (const [category, subject, body] of templates) {
    const name = subject.split("\n")[0];
    await db.emailTemplate.create({ data: { category, name, subject, body } });
  }

  // ---- tags ----
  const tagDefs = [["high-value", "#299d72"], ["follow-up-monday", "#d69a42"], ["sample-sent", "#4a9dd4"], ["decision-maker", "#e47b39"], ["retainer", "#b8763e"]];
  const tags: Record<string, { id: string }> = {};
  for (const [name, color] of tagDefs) {
    tags[name] = await db.tag.create({ data: { name, color } });
  }

  // ---- companies ----
  const companies = await Promise.all([
    db.company.create({
      data: {
        name: "Aperture Marketing Co.",
        website: "https://aperturemarketing.in",
        industry: "Marketing Agency",
        location: "Andheri East, Mumbai",
        country: "India",
        size: "11-50 employees",
        description: "Full-service digital marketing agency serving D2C brands.",
        linkedinUrl: "https://www.linkedin.com/company/aperturemarketing",
        source: "LinkedIn",
      },
    }),
    db.company.create({
      data: {
        name: "BlueRock Realty",
        website: "https://bluerockrealty.example.com",
        industry: "Real Estate",
        location: "Gurugram, Haryana",
        country: "India",
        size: "51-200 employees",
        description: "Commercial and residential real estate brokerage.",
        source: "Google Maps",
      },
    }),
    db.company.create({
      data: {
        name: "TalentBridge Recruiters",
        website: "https://talentbridgehr.example.com",
        industry: "Recruitment Agency",
        location: "Whitefield, Bengaluru",
        country: "India",
        size: "11-50 employees",
        description: "Tech and senior-management recruitment firm.",
        source: "Referral",
      },
    }),
    db.company.create({
      data: {
        name: "Northwind Home Services",
        website: "https://northwindhome.example.com",
        industry: "Local Services",
        location: "Austin, Texas",
        country: "United States",
        size: "201-500 employees",
        description: "Home services franchise network across Texas.",
        source: "Website inquiry",
      },
    }),
    db.company.create({
      data: {
        name: "CraftCart India",
        website: "https://craftcart.example.in",
        industry: "E-commerce",
        location: "Jaipur, Rajasthan",
        country: "India",
        size: "1-10 employees",
        description: "Handicrafts marketplace selling on multiple channels.",
        source: "Instagram",
      },
    }),
  ]);
  const [aperture, bluerock, talentbridge, northwind, craftcart] = companies;

  // ---- contacts ----
  const contacts = await Promise.all([
    db.contact.create({ data: { name: "Rohan Mehta", position: "Founder", email: "rohan@aperturemarketing.in", phone: "+91 98200 11223", whatsapp: "+91 98200 11223", companyId: aperture.id, isDecisionMaker: true, communicationPreference: "WhatsApp" } }),
    db.contact.create({ data: { name: "Priya Sharma", position: "Head of Growth", email: "priya.sharma@bluerockrealty.example.com", phone: "+91 99101 44556", companyId: bluerock.id, isDecisionMaker: true, communicationPreference: "Email" } }),
    db.contact.create({ data: { name: "Arvind Kumar", position: "Delivery Manager", email: "arvind@bluerockrealty.example.com", phone: "+91 99101 77889", companyId: bluerock.id } }),
    db.contact.create({ data: { name: "Nisha Iyer", position: "COO", email: "nisha@talentbridgehr.example.com", phone: "+91 98860 33445", whatsapp: "+91 98860 33445", companyId: talentbridge.id, isDecisionMaker: true, communicationPreference: "Phone Call" } }),
    db.contact.create({ data: { name: "Mike Donnelly", position: "VP Marketing", email: "mike.donnelly@northwindhome.example.com", phone: "+1 512 555 0164", companyId: northwind.id, isDecisionMaker: true, communicationPreference: "Email" } }),
    db.contact.create({ data: { name: "Kavita Joshi", position: "Owner", email: "kavita@craftcart.example.in", phone: "+91 94140 66778", whatsapp: "+91 94140 66778", companyId: craftcart.id, isDecisionMaker: true } }),
  ]);
  const [rohan, priya, , nisha, mike, kavita] = contacts;

  // ---- leads (spread over the last ~5 months) ----
  const leadDefs: Array<{
    code: string;
    contactName: string;
    businessName: string;
    websiteUrl?: string;
    email?: string;
    phone?: string;
    whatsapp?: string;
    country?: string;
    state?: string;
    city?: string;
    industry?: string;
    businessSize?: string;
    serviceInterest?: string;
    source: string;
    status: string;
    temperature: string;
    expected?: number;
    currency?: string;
    assignedTo?: string;
    created: number;
    lastContact?: number;
    nextFu?: number;
    notes?: string;
    companyId?: string;
    contactId?: string;
    tagNames?: string[];
  }> = [
    { code: "LD-000001", contactName: "Rohan Mehta", businessName: "Aperture Marketing Co.", websiteUrl: "https://aperturemarketing.in", email: "rohan@aperturemarketing.in", phone: "+91 98200 11223", whatsapp: "+91 98200 11223", country: "India", state: "Maharashtra", city: "Mumbai", industry: "Marketing Agency", businessSize: "11-50 employees", serviceInterest: "B2B Lead Generation", source: "LinkedIn", status: "Won", temperature: "Hot", expected: 96000, assignedTo: "Sales Team", created: 140, lastContact: 30, notes: "Recurring monthly lead delivery for D2C clients. Converted to retainer.", companyId: aperture.id, contactId: rohan.id, tagNames: ["retainer", "decision-maker"] },
    { code: "LD-000002", contactName: "Priya Sharma", businessName: "BlueRock Realty", websiteUrl: "https://bluerockrealty.example.com", email: "priya.sharma@bluerockrealty.example.com", phone: "+91 99101 44556", country: "India", state: "Haryana", city: "Gurugram", industry: "Real Estate", businessSize: "51-200 employees", serviceInterest: "Google Maps Business Data", source: "Google Maps", status: "Negotiation", temperature: "Hot", expected: 78000, assignedTo: "Sales Team", created: 96, lastContact: 4, nextFu: 2, notes: "Needs builder contact data across Gurgaon sectors. Waiting on final record count.", companyId: bluerock.id, contactId: priya.id, tagNames: ["decision-maker"] },
    { code: "LD-000003", contactName: "Nisha Iyer", businessName: "TalentBridge Recruiters", websiteUrl: "https://talentbridgehr.example.com", email: "nisha@talentbridgehr.example.com", phone: "+91 98860 33445", whatsapp: "+91 98860 33445", country: "India", state: "Karnataka", city: "Bengaluru", industry: "Recruitment Agency", businessSize: "11-50 employees", serviceInterest: "Business Email Extraction", source: "Referral", status: "Qualified", temperature: "Hot", expected: 54000, assignedTo: "Sales Team", created: 74, lastContact: 6, nextFu: 1, notes: "Referred by CraftCart. Wants hiring-manager emails in IT sector.", companyId: talentbridge.id, contactId: nisha.id, tagNames: ["high-value"] },
    { code: "LD-000004", contactName: "Mike Donnelly", businessName: "Northwind Home Services", websiteUrl: "https://northwindhome.example.com", email: "mike.donnelly@northwindhome.example.com", phone: "+1 512 555 0164", country: "United States", state: "Texas", city: "Austin", industry: "Local Services", businessSize: "201-500 employees", serviceInterest: "Website Data Scraping", source: "Website inquiry", status: "Proposal Sent", temperature: "Warm", expected: 180000, currency: "USD", assignedTo: "Sales Team", created: 61, lastContact: 9, nextFu: 3, notes: "Scraping competitor service coverage across 12 cities. USD 1,800/mo proposal sent.", companyId: northwind.id, contactId: mike.id, tagNames: ["high-value", "sample-sent"] },
    { code: "LD-000005", contactName: "Kavita Joshi", businessName: "CraftCart India", websiteUrl: "https://craftcart.example.in", email: "kavita@craftcart.example.in", phone: "+91 94140 66778", whatsapp: "+91 94140 66778", country: "India", state: "Rajasthan", city: "Jaipur", industry: "E-commerce", businessSize: "1-10 employees", serviceInterest: "IndiaMART Data Extraction", source: "Instagram", status: "Replied", temperature: "Warm", expected: 22000, assignedTo: "Sales Team", created: 48, lastContact: 12, nextFu: 5, notes: "Wants supplier data for handicrafts category. Sample delivered.", companyId: craftcart.id, contactId: kavita.id, tagNames: ["sample-sent"] },
    { code: "LD-000006", contactName: "Sanjay Gupta", businessName: "MediReach Health Solutions", websiteUrl: "https://medireach.example.com", email: "sanjay@medireach.example.com", phone: "+91 98730 12345", country: "India", state: "Delhi", city: "New Delhi", industry: "Healthcare", businessSize: "51-200 employees", serviceInterest: "Company Database Building", source: "Cold Email", status: "Interested", temperature: "Warm", expected: 120000, assignedTo: "Sales Team", created: 42, lastContact: 15, nextFu: 4, notes: "Clinic + diagnostic-center database across NCR. Requested scope doc." },
    { code: "LD-000007", contactName: "Elena Petrova", businessName: "Wanderlust Travel Co.", websiteUrl: "https://wanderlusttravel.example.com", email: "elena@wanderlusttravel.example.com", phone: "+44 20 7946 0812", country: "United Kingdom", city: "London", industry: "Travel", businessSize: "11-50 employees", serviceInterest: "E-commerce Data Extraction", source: "Upwork", status: "Contacted", temperature: "Cold", expected: 90000, currency: "GBP", assignedTo: "Sales Team", created: 36, lastContact: 20, notes: "Hotel rate scraping project. Discussed scope on Upwork message." },
    { code: "LD-000008", contactName: "Deepak Nair", businessName: "FinSight Advisors", email: "deepak@finsight.example.in", phone: "+91 96000 55667", country: "India", state: "Kerala", city: "Kochi", industry: "Finance", businessSize: "1-10 employees", serviceInterest: "B2B Lead Generation", source: "Google Search", status: "Researched", temperature: "Cold", expected: 30000, created: 30, notes: "Fintech prospect list for mutual fund distributors. Profile reviewed." },
    { code: "LD-000009", contactName: "Sara Ali", businessName: "UrbanNest Interiors", websiteUrl: "https://urbannest.example.in", email: "sara@urbannest.example.in", phone: "+91 98450 22334", whatsapp: "+91 98450 22334", country: "India", state: "Karnataka", city: "Bengaluru", industry: "Local Services", businessSize: "1-10 employees", serviceInterest: "Website Redesign", source: "Instagram", status: "Interested", temperature: "Warm", expected: 45000, created: 25, lastContact: 8, nextFu: 1, notes: "Portfolio site looks dated. Interested in Professional Website package." },
    { code: "LD-000010", contactName: "James Carter", businessName: "Carter Legal Group", email: "jcarter@carterlegal.example.com", phone: "+1 312 555 0189", country: "United States", state: "Illinois", city: "Chicago", industry: "Business Consulting", businessSize: "11-50 employees", serviceInterest: "Landing Page Development", source: "Fiverr", status: "New", temperature: "Cold", expected: 36000, currency: "USD", created: 18, notes: "Fiverr inquiry for PPC landing pages. Awaiting detailed brief." },
    { code: "LD-000011", contactName: "Anita Desai", businessName: "GlowUp Beauty Studio", email: "anita@glowup.example.in", phone: "+91 99870 88990", country: "India", state: "Maharashtra", city: "Pune", industry: "Local Services", businessSize: "1-10 employees", serviceInterest: "JustDial Data Extraction", source: "WhatsApp", status: "Qualified", temperature: "Hot", expected: 15000, created: 14, lastContact: 3, nextFu: 0, notes: "Wants competitor salon data in Pune. Sample approved." },
    { code: "LD-000012", contactName: "Vikram Singh", businessName: "AgroSupply B2B", email: "vikram@agrosupply.example.in", phone: "+91 97690 44332", country: "India", state: "Punjab", city: "Ludhiana", industry: "B2B Services", businessSize: "51-200 employees", serviceInterest: "Data Enrichment", source: "LinkedIn", status: "Proposal Requested", temperature: "Warm", expected: 68000, created: 12, lastContact: 5, nextFu: 2, notes: "Enrichment of 25k existing distributor records with GSTIN + phone." },
    { code: "LD-000013", contactName: "Rachel Kim", businessName: "PetPal Supplies", websiteUrl: "https://petpalsupplies.example.com", email: "rachel@petpalsupplies.example.com", country: "United States", state: "California", city: "San Diego", industry: "E-commerce", businessSize: "1-10 employees", serviceInterest: "E-commerce Data Extraction", source: "Cold Email", status: "Not Interested", temperature: "Cold", created: 22, lastContact: 16, notes: "Budget too small this quarter. Revisit in Q3." },
    { code: "LD-000014", contactName: "Amit Verma", businessName: "EduSpark Tutorials", email: "amit@eduspark.example.in", phone: "+91 96500 77441", whatsapp: "+91 96500 77441", country: "India", state: "Uttar Pradesh", city: "Lucknow", industry: "Education", businessSize: "1-10 employees", serviceInterest: "Business Website", source: "Referral", status: "On Hold", temperature: "Warm", expected: 38000, created: 8, lastContact: 10, nextFu: 9, notes: "Website project postponed to next admission season." },
  ];

  const createdLeads: { id: string }[] = [];
  for (const l of leadDefs) {
    const lead = await db.lead.create({
      data: {
        code: l.code,
        contactName: l.contactName,
        businessName: l.businessName,
        websiteUrl: l.websiteUrl ?? null,
        email: l.email ?? null,
        phone: l.phone ?? null,
        whatsapp: l.whatsapp ?? null,
        country: l.country ?? null,
        state: l.state ?? null,
        city: l.city ?? null,
        industry: l.industry ?? null,
        businessSize: l.businessSize ?? null,
        serviceInterest: l.serviceInterest ?? null,
        source: l.source,
        status: l.status,
        temperature: l.temperature,
        expectedValueMinor: l.expected ? (l.currency === "USD" || l.currency === "GBP" ? usd(l.expected) : inr(l.expected)) : null,
        currency: l.currency ?? "INR",
        assignedTo: l.assignedTo ?? "Sales Team",
        lastContactAt: l.lastContact !== undefined ? daysAgo(l.lastContact, 14) : null,
        nextFollowUpAt: l.nextFu !== undefined ? daysAhead(l.nextFu, 10) : null,
        notes: l.notes ?? null,
        companyId: l.companyId ?? null,
        contactId: l.contactId ?? null,
        createdAt: daysAgo(l.created, 9),
        updatedAt: daysAgo(l.lastContact ?? l.created, 14),
      },
    });
    for (const tn of l.tagNames ?? []) {
      await db.leadTag.create({ data: { leadId: lead.id, tagId: tags[tn].id } });
    }
    createdLeads.push(lead);
  }

  // ---- opportunities ----
  const opps = await Promise.all([
    db.opportunity.create({
      data: {
        name: "BlueRock Realty - Builder contact database",
        leadId: createdLeads[1].id,
        companyId: bluerock.id,
        contactId: priya.id,
        category: "Data Services",
        services: JSON.stringify(["Google Maps Business Data", "Phone Number Extraction"]),
        valueMinor: inr(78000),
        currency: "INR",
        probability: 80,
        expectedCloseDate: daysAhead(12),
        stage: "Negotiation",
        nextAction: "Confirm final record count and send revised quotation",
        notes: "Client wants 8,000 builder contacts across Gurugram sectors.",
      },
    }),
    db.opportunity.create({
      data: {
        name: "Northwind Home Services - Competitor scraping retainer",
        leadId: createdLeads[3].id,
        companyId: northwind.id,
        contactId: mike.id,
        category: "Data Services",
        services: JSON.stringify(["Website Data Scraping", "Data Cleaning & Deduplication"]),
        valueMinor: usd(1800),
        currency: "USD",
        probability: 70,
        expectedCloseDate: daysAhead(9),
        stage: "Quotation Sent",
        nextAction: "Follow up on proposal, offer pilot batch discount",
        notes: "Monthly retainer proposal: USD 1,800 for 12-city coverage.",
      },
    }),
    db.opportunity.create({
      data: {
        name: "TalentBridge Recruiters - IT hiring-manager emails",
        leadId: createdLeads[2].id,
        companyId: talentbridge.id,
        contactId: nisha.id,
        category: "Data Services",
        services: JSON.stringify(["Business Email Extraction"]),
        valueMinor: inr(54000),
        currency: "INR",
        probability: 55,
        expectedCloseDate: daysAhead(16),
        stage: "Qualified",
        nextAction: "Deliver 500-record sample for approval",
      },
    }),
    db.opportunity.create({
      data: {
        name: "UrbanNest Interiors - Professional Website",
        leadId: createdLeads[8].id,
        companyId: null,
        contactId: null,
        category: "Website Development",
        services: JSON.stringify(["Website Redesign", "SEO-friendly Development"]),
        valueMinor: inr(45000),
        currency: "INR",
        probability: 45,
        expectedCloseDate: daysAhead(21),
        stage: "Discovery",
        nextAction: "Share portfolio examples and collect brand assets",
      },
    }),
    db.opportunity.create({
      data: {
        name: "Aperture Marketing - Monthly lead delivery retainer",
        leadId: createdLeads[0].id,
        companyId: aperture.id,
        contactId: rohan.id,
        category: "Data Services",
        services: JSON.stringify(["Recurring Lead Generation"]),
        valueMinor: inr(96000),
        currency: "INR",
        probability: 100,
        expectedCloseDate: daysAgo(28),
        stage: "Won",
        status: "won",
        nextAction: "Maintain monthly delivery schedule",
        notes: "Closed as 6-month retainer. Converted to customer + project.",
      },
    }),
    db.opportunity.create({
      data: {
        name: "CraftCart India - Supplier data extraction",
        leadId: createdLeads[4].id,
        companyId: craftcart.id,
        contactId: kavita.id,
        category: "Data Services",
        services: JSON.stringify(["IndiaMART Data Extraction"]),
        valueMinor: inr(22000),
        currency: "INR",
        probability: 50,
        expectedCloseDate: daysAhead(18),
        stage: "Sample / Demo",
        nextAction: "Review sample feedback call scheduled",
      },
    }),
    db.opportunity.create({
      data: {
        name: "Wanderlust Travel - Hotel rate scraping",
        leadId: createdLeads[6].id,
        companyId: null,
        contactId: null,
        category: "Data Services",
        services: JSON.stringify(["E-commerce Data Extraction"]),
        valueMinor: usd(1100),
        currency: "GBP",
        probability: 20,
        expectedCloseDate: daysAhead(30),
        stage: "Contacted",
        nextAction: "Reply to scope questions on Upwork",
      },
    }),
  ]);

  // ---- quotations ----
  const q1 = await db.quotation.create({
    data: {
      number: "QT-2025-0001",
      leadId: createdLeads[3].id,
      companyId: northwind.id,
      customerName: "Mike Donnelly",
      companyName: "Northwind Home Services",
      clientEmail: "mike.donnelly@northwindhome.example.com",
      category: "Data Services",
      currency: "USD",
      status: "Sent",
      opportunityId: opps[1].id,
      sentAt: daysAgo(8, 11),
      validUntil: daysAhead(7),
      paymentTerms: "50% advance, 50% monthly",
      deliveryTimeline: "First batch in 7 days, then monthly",
      items: {
        create: [
          { description: "Competitor website scraping - 12 cities", detail: "Monthly batch of 25,000 records with service coverage and pricing fields", quantity: 3, unitPriceMinor: usd(400), totalMinor: usd(1200), sortOrder: 1 },
          { description: "Data cleaning and deduplication", detail: "Per monthly batch", quantity: 3, unitPriceMinor: usd(200), totalMinor: usd(600), sortOrder: 2 },
        ],
      },
      subtotalMinor: usd(1800),
      discountType: "none",
      discountValue: 0,
      discountMinor: 0,
      taxPercent: 0,
      taxMinor: 0,
      totalMinor: usd(1800),
      createdAt: daysAgo(9, 10),
      updatedAt: daysAgo(8, 11),
    },
  });
  const q2 = await db.quotation.create({
    data: {
      number: "QT-2025-0002",
      leadId: createdLeads[1].id,
      companyId: bluerock.id,
      customerName: "Priya Sharma",
      companyName: "BlueRock Realty",
      clientEmail: "priya.sharma@bluerockrealty.example.com",
      category: "Data Services",
      currency: "INR",
      status: "Ready for Review",
      opportunityId: opps[0].id,
      validUntil: daysAhead(11),
      paymentTerms: "50% advance, 50% on delivery",
      deliveryTimeline: "8-10 working days",
      items: {
        create: [
          { description: "Google Maps builder data - Gurugram", detail: "4,000 records with builder name, project, phone and website", quantity: 1, unitPriceMinor: inr(28000), totalMinor: inr(28000), sortOrder: 1 },
          { description: "Phone number extraction and verification", detail: "Verified mobile numbers for listed builders", quantity: 1, unitPriceMinor: inr(22000), totalMinor: inr(22000), sortOrder: 2 },
        ],
      },
      subtotalMinor: inr(50000),
      discountType: "percent",
      discountValue: 10,
      discountMinor: inr(5000),
      taxPercent: 0,
      taxMinor: 0,
      totalMinor: inr(45000),
      createdAt: daysAgo(3, 12),
      updatedAt: daysAgo(3, 12),
    },
  });
  const q3 = await db.quotation.create({
    data: {
      number: "QT-2025-0003",
      leadId: createdLeads[0].id,
      companyId: aperture.id,
      customerName: "Rohan Mehta",
      companyName: "Aperture Marketing Co.",
      clientEmail: "rohan@aperturemarketing.in",
      category: "Data Services",
      currency: "INR",
      status: "Accepted",
      opportunityId: opps[4].id,
      acceptedAt: daysAgo(30, 15),
      sentAt: daysAgo(34, 12),
      validUntil: daysAgo(15),
      paymentTerms: "50% advance, 50% on delivery",
      deliveryTimeline: "Monthly batches over 6 months",
      items: {
        create: [
          { description: "Recurring B2B lead generation - D2C verticals", detail: "5,000 verified leads per month for 6 months", quantity: 6, unitPriceMinor: inr(15000), totalMinor: inr(90000), sortOrder: 1 },
          { description: "Data cleaning and deduplication", detail: "Per monthly batch", quantity: 6, unitPriceMinor: inr(1000), totalMinor: inr(6000), sortOrder: 2 },
        ],
      },
      subtotalMinor: inr(96000),
      discountType: "percent",
      discountValue: 5,
      discountMinor: inr(4800),
      taxPercent: 0,
      taxMinor: 0,
      totalMinor: inr(91200),
      createdAt: daysAgo(35, 12),
      updatedAt: daysAgo(30, 15),
    },
  });
  await db.quotation.create({
    data: {
      number: "QT-2025-0004",
      leadId: createdLeads[8].id,
      customerName: "Sara Ali",
      companyName: "UrbanNest Interiors",
      clientEmail: "sara@urbannest.example.in",
      category: "Website Development",
      currency: "INR",
      status: "Draft",
      opportunityId: opps[3].id,
      items: {
        create: [{ description: "Website redesign - Professional package", detail: "10-15 pages, blog + CMS, speed optimization", quantity: 1, unitPriceMinor: 0, totalMinor: 0, sortOrder: 1 }],
      },
      subtotalMinor: 0,
      totalMinor: 0,
      createdAt: daysAgo(1, 9),
      updatedAt: daysAgo(1, 9),
      internalNotes: "Pricing pending approval - awaiting client budget confirmation.",
    },
  });

  // ---- proposal ----
  await db.proposal.create({
    data: {
      number: "PP-2025-001",
      leadId: createdLeads[6].id,
      title: "Hotel Rate Data Extraction Program - Wanderlust Travel Co.",
      clientName: "Elena Petrova",
      status: "Draft",
      currency: "GBP",
      sections: JSON.stringify([
        { heading: "Understanding of Requirements", body: "Wanderlust Travel Co. needs daily hotel rate data across 40 European cities to power dynamic pricing comparisons on their booking platform." },
        { heading: "Proposed Solution", body: "A scheduled scraping pipeline covering 120 hotel supply sites, normalized into a single schema with per-city delivery dashboards." },
        { heading: "Scope of Work", body: "1. Source mapping and robots review\n2. Extraction pipeline build\n3. Data normalization and deduplication\n4. Daily delivery via SFTP / API" },
        { heading: "Timeline", body: "Pipeline build: 2 weeks. Pilot city batch: week 3. Full rollout: weeks 4-5." },
        { heading: "Pricing", body: "Build fee: GBP 1,100. Monthly operations: GBP 650." },
        { heading: "Terms", body: "50% advance on build fee. Monthly operations billed at start of each cycle." },
      ]),
      createdAt: daysAgo(20),
      updatedAt: daysAgo(18),
    },
  });

  // ---- customers (converted from won leads) ----
  const custAperture = await db.customer.create({
    data: {
      leadId: createdLeads[0].id,
      companyId: aperture.id,
      name: "Rohan Mehta",
      email: "rohan@aperturemarketing.in",
      phone: "+91 98200 11223",
      whatsapp: "+91 98200 11223",
      companyName: "Aperture Marketing Co.",
      country: "India",
      notes: "Retainer client - monthly lead batches for D2C verticals.",
      convertedAt: daysAgo(28),
      createdAt: daysAgo(28),
    },
  });
  const custBluerock = await db.customer.create({
    data: {
      leadId: createdLeads[1].id,
      companyId: bluerock.id,
      name: "Priya Sharma",
      email: "priya.sharma@bluerockrealty.example.com",
      phone: "+91 99101 44556",
      companyName: "BlueRock Realty",
      country: "India",
      notes: "Repeat data client - first project delivered, follow-up database in negotiation.",
      convertedAt: daysAgo(75),
      createdAt: daysAgo(75),
    },
  });
  const custNorthwind = await db.customer.create({
    data: {
      leadId: createdLeads[3].id,
      companyId: northwind.id,
      name: "Mike Donnelly",
      email: "mike.donnelly@northwindhome.example.com",
      phone: "+1 512 555 0164",
      companyName: "Northwind Home Services",
      country: "United States",
      notes: "USD retainer prospect - pilot batch pending approval.",
      convertedAt: daysAgo(58),
      createdAt: daysAgo(58),
    },
  });
  await db.lead.update({ where: { id: createdLeads[0].id }, data: { convertedCustomerId: custAperture.id } });
  await db.lead.update({ where: { id: createdLeads[1].id }, data: { convertedCustomerId: custBluerock.id } });
  await db.lead.update({ where: { id: createdLeads[3].id }, data: { convertedCustomerId: custNorthwind.id } });

  // ---- projects ----
  const prj1 = await db.project.create({
    data: {
      code: "PRJ-0001",
      customerId: custAperture.id,
      name: "Monthly B2B lead delivery - 6 month retainer",
      category: "Data Services",
      scope: "5,000 verified D2C leads per month with cleaning and deduplication.",
      agreedAmountMinor: inr(91200),
      currency: "INR",
      startDate: daysAgo(28),
      expectedEndDate: daysAhead(152),
      status: "In Progress",
      owner: "Sales Team",
      quotationId: q3.id,
      deliverables: JSON.stringify(["Monthly lead batches (CSV)", "Field-level quality report", "Replacement window for invalid records"]),
      createdAt: daysAgo(28),
    },
  });
  const prj2 = await db.project.create({
    data: {
      code: "PRJ-0002",
      customerId: custBluerock.id,
      name: "Builder contact database - Gurugram",
      category: "Data Services",
      scope: "4,000 builder records from Google Maps with verified phone numbers.",
      agreedAmountMinor: inr(45000),
      currency: "INR",
      startDate: daysAgo(70),
      expectedEndDate: daysAgo(55),
      status: "Completed",
      owner: "Sales Team",
      quotationId: null,
      deliverables: JSON.stringify(["4,000 builder records", "Verified phone numbers", "Sector-wise segmentation"]),
      createdAt: daysAgo(72),
    },
  });
  const prj3 = await db.project.create({
    data: {
      code: "PRJ-0003",
      customerId: custNorthwind.id,
      name: "Competitor coverage scraping - pilot batch",
      category: "Data Services",
      scope: "Pilot batch of 25,000 records across 4 cities.",
      agreedAmountMinor: usd(600),
      currency: "USD",
      startDate: daysAgo(20),
      expectedEndDate: daysAhead(5),
      status: "Under Review",
      owner: "Sales Team",
      quotationId: q1.id,
      deliverables: JSON.stringify(["Pilot dataset (CSV/Excel)", "Coverage report by city"]),
      createdAt: daysAgo(21),
    },
  });

  // ---- payments (spread over months for revenue charts; one outstanding) ----
  const payments = [
    { customer: custBluerock, project: prj2, amount: inr(45000), method: "Bank Transfer", ref: "UTR-88291H", paid: 68 },
    { customer: custAperture, project: prj1, amount: inr(45600), method: "Bank Transfer", ref: "UTR-90112K", paid: 28 },
    { customer: custAperture, project: prj1, amount: inr(22800), method: "UPI", ref: "UPI-3347A", paid: 8 },
    { customer: custNorthwind, project: prj3, amount: usd(300), method: "PayPal", ref: "PP-991201", paid: 19 },
    { customer: custBluerock, project: null, amount: inr(12000), method: "Bank Transfer", ref: "UTR-77210M", paid: 120 },
  ];
  for (const p of payments) {
    await db.payment.create({
      data: {
        customerId: p.customer.id,
        projectId: p.project?.id ?? null,
        amountMinor: p.amount,
        currency: p.project?.currency ?? "INR",
        method: p.method,
        reference: p.ref,
        paidAt: daysAgo(p.paid, 13),
        status: "Paid",
      },
    });
  }

  // ---- follow-ups ----
  const fuDefs = [
    { lead: createdLeads[1], due: 0, hour: 11, channel: "Phone Call", purpose: "Confirm final record count", priority: "High", status: "pending" },
    { lead: createdLeads[10], due: 0, hour: 15, channel: "WhatsApp", purpose: "Share final pricing", priority: "Medium", status: "pending" },
    { lead: createdLeads[8], due: 0, hour: 17, channel: "Email", purpose: "Send brand asset checklist", priority: "Low", status: "pending" },
    { lead: createdLeads[4], due: -1, hour: 10, channel: "Email", purpose: "Sample feedback call", priority: "High", status: "pending" },
    { lead: createdLeads[3], due: -3, hour: 12, channel: "Email", purpose: "Quotation follow-up", priority: "High", status: "pending" },
    { lead: createdLeads[11], due: -2, hour: 9, channel: "Phone Call", purpose: "Discuss enrichment scope", priority: "Medium", status: "pending" },
    { lead: createdLeads[5], due: 4, hour: 11, channel: "Email", purpose: "Share scope document", priority: "Medium", status: "pending" },
    { lead: createdLeads[2], due: 1, hour: 12, channel: "Email", purpose: "Deliver 500-record sample", priority: "High", status: "pending" },
    { lead: createdLeads[13], due: 9, hour: 10, channel: "WhatsApp", purpose: "Re-open website project", priority: "Low", status: "pending" },
    { lead: createdLeads[0], due: -6, hour: 14, channel: "Meeting", purpose: "Monthly delivery review", priority: "Medium", status: "completed", outcome: "Batch 1 approved" },
    { lead: createdLeads[6], due: -10, hour: 16, channel: "Email", purpose: "Reply to scope questions", priority: "Medium", status: "completed", outcome: "Answered, awaiting reply" },
  ];
  for (const f of fuDefs) {
    await db.followUp.create({
      data: {
        leadId: f.lead.id,
        dueAt: daysAhead(f.due, f.hour),
        channel: f.channel,
        purpose: f.purpose,
        priority: f.priority,
        status: f.status,
        completedAt: f.status === "completed" ? daysAhead(f.due, f.hour + 1) : null,
        outcome: f.outcome ?? null,
        createdAt: daysAhead(f.due - 3, 10),
      },
    });
  }

  // ---- tasks ----
  const taskDefs = [
    { title: "Prepare revised QT for BlueRock (8k records)", due: 0, hour: 12, priority: "High", status: "pending", category: "Quotation", lead: createdLeads[1] },
    { title: "Import new JustDial source list", due: 0, hour: 16, priority: "Medium", status: "pending", category: "Data" },
    { title: "Send pilot batch invoice to Northwind", due: -1, hour: 11, priority: "Urgent", status: "pending", category: "Billing", lead: createdLeads[3] },
    { title: "Collect brand assets from UrbanNest", due: 1, hour: 10, priority: "Medium", status: "pending", category: "Project", lead: createdLeads[8] },
    { title: "Update scraper for new JustDial layout", due: 3, hour: 9, priority: "Low", status: "pending", category: "Engineering" },
    { title: "Review CraftCart sample feedback", due: 2, hour: 15, priority: "High", status: "pending", category: "Sales", lead: createdLeads[4] },
    { title: "Q1 pipeline review notes", due: -5, hour: 12, priority: "Low", status: "completed", category: "Internal" },
    { title: "Clean up duplicate contacts after last import", due: -4, hour: 17, priority: "Medium", status: "completed", category: "Data" },
  ];
  for (const t of taskDefs) {
    await db.task.create({
      data: {
        title: t.title,
        leadId: t.lead?.id ?? null,
        dueAt: daysAhead(t.due, t.hour),
        priority: t.priority,
        status: t.status,
        category: t.category,
        completedAt: t.status === "completed" ? daysAhead(t.due, t.hour) : null,
        createdAt: daysAhead(t.due - 4, 9),
      },
    });
  }

  // ---- activities ----
  const activities: [string, string, string | null, string, string, number][] = [
    ["converted", "lead", createdLeads[0].id, "Aperture Marketing Co. converted to customer", "app", 28],
    ["created", "quotation", q3.id, "Quotation QT-2025-0003 created for Aperture Marketing Co.", "app", 35],
    ["status_changed", "quotation", q3.id, "QT-2025-0003 status changed to Accepted", "app", 30],
    ["payment", "payment", null, "Payment received from BlueRock Realty", "app", 68],
    ["payment", "payment", null, "Payment received from Aperture Marketing Co.", "app", 28],
    ["payment", "payment", null, "Payment received from Northwind Home Services", "app", 19],
    ["created", "quotation", q1.id, "Quotation QT-2025-0001 created for Northwind Home Services", "app", 9],
    ["stage_changed", "opportunity", opps[0].id, "BlueRock Realty - Builder contact database moved to Negotiation", "app", 4],
    ["stage_changed", "opportunity", opps[1].id, "Northwind Home Services - Competitor scraping retainer moved to Quotation Sent", "app", 8],
    ["created", "lead", createdLeads[13].id, "New lead added: EduSpark Tutorials (Referral)", "app", 8],
    ["created", "lead", createdLeads[11].id, "New lead added: AgroSupply B2B (LinkedIn)", "app", 12],
    ["note", "lead", createdLeads[2].id, "Sample of 500 records prepared for TalentBridge Recruiters", "app", 6],
    ["status_changed", "lead", createdLeads[10].id, "GlowUp Beauty Studio status changed to Qualified", "app", 3],
    ["import", "lead", null, "12 leads imported from CSV (JustDial source list)", "app", 14],
    ["created", "project", prj3.id, "Project PRJ-0003 created: Competitor coverage scraping - pilot batch", "app", 21],
    ["backup", "system", null, "Manual database backup created", "app", 2],
  ];
  for (const [type, entity, entityId, description, source, ago] of activities) {
    await db.activity.create({
      data: { type, entity, entityId, entityName: null, description, source, createdAt: daysAgo(ago, 11) },
    });
  }

  // ---- counters (continue from seeded codes) ----
  await db.setting.create({
    data: {
      id: "counters",
      value: JSON.stringify({ lead: 14, quotation: 4, project: 3, proposal: 1 }),
    },
  });

  const counts = {
    companies: await db.company.count(),
    contacts: await db.contact.count(),
    leads: await db.lead.count(),
    opportunities: await db.opportunity.count(),
    quotations: await db.quotation.count(),
    payments: await db.payment.count(),
    followUps: await db.followUp.count(),
    tasks: await db.task.count(),
  };
  console.log("Seed complete:", counts);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
