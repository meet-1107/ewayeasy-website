# Website redesign for SEO and conversion (12 Dec 2026)

Goal: present E-Way Easy as e-way bill generator software for the web and Android, product first, with real
screenshots, without competing pages and without claims the apps cannot back.

## One intent per URL

| Intent | URL | Notes |
|---|---|---|
| Brand / "e-way bill software" | `/` | Product hero with the real dashboard |
| "e-way bill generator" (product) | `/eway-bill-generator` | New page |
| "bulk e-way bill generation" | `/bulk-eway-bill-generation` | Product page in `src/app`, with the old guide (`content/guides/bulk-eway-bill-generation.md`) rendered below as the official Excel → JSON section. The guide is in `PAGE_OWNED_GUIDES` (`src/lib/content.ts`) so `[guide]` does not build it and the guides sitemap does not list it |
| "how to generate an e-way bill" (how-to) | `/eway-bill-generation` | Guide. Has a short E-Way Easy workflow near the top; the portal steps are unchanged |
| Manage after generation (Part B, extend, cancel) | `/eway-bill-management-app` | Retargeted from "generator software" to management |
| App download | `/download` | |
| Pricing | `/pricing` | |
| Comparison | `/compare` | Portal vs E-Way Easy vs accounting software (categories, no named competitors) |

## Metadata before → after

| URL | Title before | Title after | Description after |
|---|---|---|---|
| `/` | E-Way Bill & GST Invoice Generator Software Online \| E-Way Easy | E-Way Bill Generator Software Online \| Web + Android App \| ₹5 Only | Generate GST e-way bills from invoices in 3 steps. Create invoices free, bulk generate from saved invoices and manage bills on web or Android. Pay ₹5 only on success. |
| `/eway-bill-generator` | (new) | E-Way Bill Generator Online \| Create E-Way Bills from Invoice | Create GST e-way bills online from your sales invoice: Part A from the invoice, distance from PIN codes, Part B from your vehicle. Web + Android. ₹5 per successful bill. |
| `/bulk-eway-bill-generation` | Bulk E-Way Bill Generation Tool: Excel to JSON Guide \| E-Way Easy | Bulk E-Way Bill Generation Tool: Multiple Bills from Invoices (61 characters; the first, 87-character version was cut short in results) | Generate bulk e-way bills from your saved invoices in one go. No Excel or JSON upload is needed. Web and Android app. Pay only ₹5 per successful bill. Free to start. |
| `/eway-bill-management-app` | E-Way Bill Generator Software: Generate, Update, Cancel \| E-Way Easy | E-Way Bill Management App: Update Part B, Extend, Cancel | Manage e-way bills on web or Android after generation: update Part B and the vehicle, extend validity, cancel within 24 hours and consolidate. ₹5 per successful action. |
| `/download` | E-Way Bill App for Android: Download E-Way Easy | Download E-Way Easy: E-Way Bill App for Android | Download the E-Way Easy e-way bill app for Android: create GST invoices, import invoice PDFs, generate e-way bills singly or in bulk. Same account as the web app. |
| `/pricing` | Pricing: ₹5 per E-Way Bill, Pay-As-You-Go Credits \| E-Way Easy | (kept) | E-Way Easy pricing: ₹5 (5 credits) per successful e-way bill action, 1 credit = ₹1. Invoices free, no subscription, credits never expire, failed actions refunded. |
| `/compare` | E-Way Bill App vs Portal vs Billing Software \| E-Way Easy | E-Way Bill Portal vs E-Way Easy vs Accounting Software | Compare the official e-way bill portal, E-Way Easy (web and Android) and full accounting software on cost, devices, invoices, bulk generation and setup. |
| `/eway-bill-correction` | How to Edit an E-Way Bill: Part A and Part B Fixes \| E-Way Easy | How to Edit an E-Way Bill: What You Can Change (2026) | There is no edit button. Update Part B (vehicle), the transporter or validity; if Part A is wrong, cancel within 24 hours and generate a new e-way bill. |
| `/eway-bill-common-errors` | E-Way Bill Error Codes: 702, 604, GSTIN and Fixes \| E-Way Easy | E-Way Bill Error Codes and Fixes: 702, 604, 311, GSTIN | What each e-way bill error means and how to fix it: 702 distance, 604 duplicate document, 311 validity lapsed, invalid GSTIN, tax mismatch, Part B missing. |
| `/blog/eway-bill-part-a-and-part-b-explained` | Part A and Part B of E-Way Bill: Fields and Rules \| E-Way Easy | Part A and Part B of E-Way Bill: Who Fills What, When \| E-Way Easy | Part A holds the invoice, GSTINs, HSN, value and PIN codes; Part B the vehicle or transport document. Who fills each, when Part B can wait, and how to update it. |
| `/blog/who-is-responsible-for-generating-eway-bill` | (kept) | (kept) | Usually the supplier or recipient causing the movement; the transporter must if neither has. Unregistered parties, who updates or cancels, and 72-hour rejection. |
| `/blog/what-to-do-when-eway-bill-expires` | E-Way Bill Expired: You May Still Have 8 Hours \| E-Way Easy | E-Way Bill Expired? You May Still Have 8 Hours to Extend | Extend within 8 hours before or after expiry if a genuine delay stopped the goods. How to extend, the reason and distance to enter, who can, and what if it is too late. |
| `/blog/eway-bill-returns-and-special-transactions` | E-Way Bill for Returns, SKD/CKD Lots and Line Sales \| E-Way Easy | E-Way Bill for Sales Returns, SKD/CKD Lots and Line Sales | Sales returns, SKD/CKD lots, line sales, supply on approval and exhibitions: the document, reason and generator for each e-way bill, with a summary table. |
| `/blog/how-to-update-vehicle-details-in-eway-bill` | (kept) | (kept) | Truck changed? Update Part B with the new vehicle number before it moves, as often as needed while the bill is valid. Portal steps, who can update, transhipment. |
| `/documents-required-for-eway-bill` | (kept) | (kept) | Invoice or challan, both GSTINs, HSN, PIN codes, Transporter ID and vehicle number, plus what the driver must carry: the complete e-way bill checklist. |
| `/eway-bill-rules` | (kept) | (kept) | Rule 138 in plain words: the ₹50,000 consignment value, who generates, Part A and B, validity, cancellation, exemptions, and penalties under Sections 122 and 129. |

Guide titles from the 25 Nov 2026 register were changed only where CTR was low (≤ 0.8%); pages with CTR ≥ 1.1% kept
their titles. Re-check these in Search Console after 28 days (around 10 Jan 2027).

## Screenshots

`public/images/product/*.webp`, shown with `src/components/ProductShot.tsx`.

- Web app screens were captured from the real web app running in its development sample-data mode
  (`src/webapp/mock.ts`, never in the production build): "Sample Traders" and parties whose GSTINs carry a PAN
  4th character of Z, which the Income Tax Department never issues, so no real business can hold them.
- Android screens are real phone screenshots from Oct 2026 with the business name and GSTIN pixelated.
- Every image is captioned as a real screen with sample data or blurred details. No drawn or composited screens.

12 Dec 2026: the code-drawn phones (`Phone` in `src/components/AppGraphics.tsx` / `AppScreens.tsx`) were replaced
with real screens everywhere: `/features`, `/how-it-works`, `/invoice-generator`, `/eway-bill-api-setup`,
`/invoice-pdf-to-eway-bill`, `/solutions` and its four pages, `/industries/[slug]`, `DownloadCTA`, and the blog covers.

- Blog covers (`public/images/covers/*.jpg`) are rendered from `/cover/[slug]` with a crop of a real 1600px web shot
  (`RealScreen`, captioned "Real web app screen · sample data") and captured with `node scripts/capture-covers.mjs <dev-server-url>`.
- No longer used anywhere, kept for now: `public/images/app-banner.webp` (Play feature graphic with a drawn phone),
  `public/images/eway-easy-promo.webp`, `GstinAutofillGraphic`, and `WorkflowGraphic` / `HeroVisual` / `AppShowcase` /
  `FloatCard` in `AppGraphics.tsx`. Still drawn on purpose: `PdfExtractGraphic` on `/invoice-pdf-to-eway-bill` (a labelled
  illustration of the import step, not a screen).

## Analytics events (GA4 through `src/lib/analytics.ts`)

Parameters are only `placement` and `page` (path). Never a GSTIN, invoice value, e-mail or typed text.

| Event | Where |
|---|---|
| `hero_signup_click` | Homepage hero "Start Generating Free" |
| `bulk_cta_click` | Every link or button that leads to bulk generation |
| `app_download_click` | Links to `/download`, and every Google Play badge or link (alongside the older `download_click`) |
| `pricing_view` | `/pricing` opened |

`sign_in_cta_click` still fires for every sign-up button, with its placement.

## Social proof

Figures confirmed by the owner on 12 Dec 2026, kept in `PROOF` in `src/lib/offer.ts`: 1,000+ installs and a 4.7★ rating on
Google Play; 250+ GST invoices made and 100+ e-way bills generated in E-Way Easy. Shown as plain text (homepage hero,
`/download` hero, sign-in cards through `SOCIAL_PROOF`, the `/download` sticky bar, `llms.txt`). Never as structured data: no
`aggregateRating`, because Google does not allow ratings taken from another site. No account or "businesses" count.

## Payments and wording (owner, 12 Dec 2026)

- Android: Google Play's official billing. Web: UPI from the wallet. Every Razorpay mention was removed (pricing, refund
  policy, API setup, management app, partners, homepage, two blog posts, editorial brief).
- Removed "in Minutes" (homepage hero) and "Free to install" (`/download` hero and FAQ, sticky bar).
- GSTIN lookups for new parties: 20 free, then 1 credit each (confirmed).
- Footer, About and two blog posts no longer call E-Way Easy "an Android app"; it is web and Android software.
