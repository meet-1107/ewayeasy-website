# EwayEasy — Editorial Brief (read before writing any content)

Site: EwayEasy marketing + education website (India-wide). Author of all content: **Bhavesh Akabari**.
Today's date: 15 October 2026. Language: natural, professional Indian English, readable by small business owners.

## Hard rules
- Never invent credentials, experience or anecdotes for Bhavesh Akabari (no "I helped a client", no CA/GST practitioner claims, no years of experience).
- Never invent notification numbers, circular numbers, dates or thresholds. If unsure, say "check the latest notification on the official portal" instead of stating a number.
- Clearly label worked scenarios as **Example (illustrative)**. Use made-up businesses like "a Rajkot pipe manufacturer" — never real company names or real GSTINs. Use obviously sample GSTINs like `24ABCDE1234F1Z5`.
- EwayEasy is NOT a government portal and is not affiliated with GSTN/NIC. Don't imply endorsement.
- Never claim an e-way bill is "officially generated" by a tool unless through the official system / authorised integration.
- No keyword stuffing, no filler intros like "In today's fast-paced world". Get to the point.
- Vary article length (900–1800 words) and structure (some step lists, some tables, some Q&A, some checklists). Not every article needs the same headings.
- Every article: explain the problem, the practical answer, common mistakes, exceptions/limitations, and end with a short note pointing to official sources. Where natural, mention EwayEasy app or the site's free tools (links below) — once or twice, not salesy.

## Writing standard (added 16 Nov 2026; applies to every page, article, tool and template text)
Write like a senior copywriter who also knows GST practice: sharp, warm, direct, never like an encyclopedia. This is a voice, not a claim: never say the author or EwayEasy has "20 years of experience".
1. **Start with the answer.** No warm-up intros ("In today's world…", "Are you struggling with…"). First sentence answers the query or states a sharp, relatable truth.
2. **Banned words and phrases:** delve, landscape (except page orientation), game-changer, unlock, elevate, crucial, tapestry, testament, realm, bustling, seamless/seamlessly, leverage, robust, streamline, navigate the complexities, in today's fast-paced, it's important to note, look no further, ultimate guide, revolutionise.
3. **Plain and punchy:** 7th–8th grade reading level, sentences mostly under 20 words, active voice, strong verbs, "you" language. Paragraphs of 2–3 sentences max.
4. **Citation block under every main H2:** the first paragraph after each `##` is a self-contained 40–60 word direct answer, using a clear definition where it fits ("A delivery challan is…"). Bullets, tables and examples come after.
5. **Information gain in every main section:** at least one practical tip, common mistake or real-world nuance the top results usually miss (for example how the portal actually behaves, what dispatch desks get wrong, a spreadsheet trap). It must be true and general; never invent anecdotes, clients or numbers.
6. **Decision rules and frameworks:** prefer "If X, then Y" rules, short named checklists and comparison tables that an AI answer can quote.
7. **Radical honesty:** state limits, costs and exceptions. Never invent statistics, case studies, reviews or legal facts. If a number is not in this brief or an official source, leave it out (never publish a placeholder like "[insert stat]").
8. **Structure for articles:** quick answer box → body H2/H3 → **Quick action checklist** (4–5 steps the reader can do today) → a soft, two-sentence next step to one relevant tool or app page → FAQ (only real questions, 2–3 sentence answers).
9. **Internal links:** 2–4 contextual links to existing pages (see list below), with descriptive anchor text. Never link to pages that do not exist.
10. **Final audit before saving:** no banned words; every main H2 opens with a 40–60 word answer; no paragraph over 3 sentences; nothing claimed that this brief does not allow.

## Verified EwayEasy app capabilities (only these may be claimed)
From the actual app screens and the official promo creative:
- Android app, mobile-first. Dashboard shows business name + GSTIN, total sales for the financial year, invoice and e-way bill counts, recent activity.
- Create invoice flow in 3 steps: **1 Invoice → 2 Review EWB → 3 Generated**.
- Seller (you) details saved; Buyer section: enter buyer GSTIN and name, address, state and PIN fill automatically (leave empty if unregistered).
- Saved Buyers list and Products list; product selection with search; HSN code fills from the product (manual edit possible).
- Distance calculated automatically from PIN codes (manual edit possible).
- Invoice number pre-series / auto numbering in your own series.
- Sales invoice is created as part of the e-way bill workflow (invoice preview before saving). Invoices can also be saved, downloaded and shared on their own, without generating an e-way bill.
- Name (owner, 27 Dec 2026): write "EwayEasy", one word, as in the app. The website address, slugs and social handles stay as they are.
- Pricing (owner, 26–27 Dec 2026; replaces the wallet with credits): 1 free month, then a subscription plan. Prices and limits live in `src/lib/plans.ts` and the wording in `src/lib/offer.ts`; quote them from there. ₹ a month / 6 months / year: Basic 49/249/499 (no e-way bills), Basic+ 149/799/1499 (20 e-way bills a month), Standard 299/1499/2999 (20 e-way bills + 20 e-invoices, customer orders, stock), Pro 399/1999/3999 (50 + 50), Enterprise 999/4999/9999 (200 + 200). GST invoices, parties and products are unlimited in every paid plan; every plan is for 1 company (GSTIN), so never claim several GSTINs in one account.
  - The free month: 20 GST invoices, 20 parties, 50 products, 5 e-way bills, 5 e-invoices, 10 catalogue products, 10 customer orders, no stock. No payment details needed.
  - Only an e-way bill or e-invoice the portal makes is counted. Part B updates, extensions, cancellations and consolidated e-way bills are included.
  - Plans are bought in the Android app through Google Play only (never on the website), renew until cancelled in Google Play, and work in the web app too. Changing plan: Google Play turns what is left of the old plan into extra days.
  - Without a running plan everything saved can still be seen, printed and shared. Credits bought earlier (5 per e-way bill or e-invoice) work until they are used up; new ones are not sold.
  - Never write "invoices are free", "₹5 per e-way bill", "no subscription" or "pay as you go" about the app. The website's own tools, templates and invoice generator are free, without sign-up.
  - Refunds: `/refund-policy`. A payment without an active plan is fixed or refunded; other refunds follow Google Play's policy.
- Help/support inside the app.
- From the official Play Store listing (October 2026):
  - Generate an e-way bill on mobile directly from a GST invoice; Bill To / Ship To and Dispatch From supported; road distance between PIN codes filled automatically; details checked before filing; e-way bill number returned instantly.
  - Invoice PDF import was taken out of the app by the owner (version 1.3.45, December 2026). Do not claim it anywhere; `/invoice-pdf-to-eway-bill` redirects to `/eway-bill-generator`.
  - Manage e-way bills: update Part B / vehicle number and transporter, extend validity, cancel, consolidated e-way bill for multiple consignments in one vehicle, download the e-way bill PDF and share it on WhatsApp, email or print.
  - GST invoices with business details, HSN, tax rates and bank details; saved buyers, products, transporters and vehicles; GSTIN verification fills the buyer's name and address.
  - Payments: Google Play's official billing in the Android app. Never mention Razorpay.
  - Security: sign in with email or Google; the user's e-way bill system API login is stored encrypted and used only for the bills the user asks for; data can be exported at any time.
  - Setup: 1) sign up and add business GSTIN, 2) connect the e-way bill portal API login (one-time, guided in the app), 3) create an invoice, 4) tap Generate.
  - Filing route: e-way bills are filed on the official NIC e-way bill system (ewaybillgst.gov.in) through an authorised GST Suvidha Provider (GSP), using the user's own portal API credentials. EwayEasy is independent and not affiliated with the Government of India, GSTN or NIC.
  - Audience: GST-registered traders, manufacturers, wholesalers, distributors and transporters.
- Launch (founder, 21 Nov 2026): consolidated e-way bill is now live in the app for transporters. You may call it "new" in November–December 2026; don't describe screens or steps the founder hasn't shown.
- Verified from the apps' code (12 Dec 2026): the web app at ewayeasy.in/app uses the same account and data as the Android app. Bulk e-way bills from saved invoices exist on the web (src/app/app/eway-bill/bulk) and in the Android app (ewb/bulk.tsx): ticked invoices are generated one after the other, each as its own request with the same checks, plan limits and duplicate protection; there is no Excel or JSON upload. GSTIN lookups are free (up to 100 new parties and 100 new transporters a day).
- Launch (owner, 20 Dec 2026): e-invoice (IRN) generation is live in the Android app (latest version on Google Play). Since 27 Dec 2026 the web app has it too, with the product catalogue, customer orders, stock, product variants and the CSV upload of products: `/app` shows the app's own screens for them (`public/app-view`, built with `scripts/build-app-view.mjs`). Only buying a plan is Android-only. Verified from the app and server code:
  - For B2B tax invoices, credit notes and debit notes to GST-registered buyers (buyer GSTIN present), not purchases. E-invoice is switched on per GSTIN in the app's E-invoice tab.
  - Filed on the official e-invoice system (IRP, einvoice1.gst.gov.in) through the same authorised GSP, with the user's API login. The e-way bill API login made for our GSP works for e-invoices too; a separate e-invoice API login is needed only when the e-invoice portal refuses it. Never say e-invoice credentials are always different from e-way bill credentials.
  - The invoice and its PDF show the IRN, Ack No., Ack date and the signed QR code. The e-way bill can be made in the same step. The app checks the invoice before sending; additional charges go on as items with their SAC code.
  - Counted in the plan only when the portal makes it; an e-way bill made in the same step counts as one e-way bill; cancelling is included. Asking again returns the same IRN and is not counted twice. One IRN per document number.
  - Cancel within 24 hours, cancelling the e-way bill first; a cancelled number never gets an IRN again.
  - Do not claim: bulk e-invoices, B2C dynamic QR, export invoices.
NOT verified — do not claim: multi-user/team accounts, offline mode, iOS app, ratings, any user number other than the one below, "cheapest" or any speed guarantee beyond the listing wording.
- User count (confirmed by the founder from app records, 14 Nov 2026): "Trusted by 100+ businesses" creating invoices and e-way bills. Use only this figure and wording; Play Store showed 50+ downloads at that time. **Replaced 12 Dec 2026:** the owner confirmed these figures instead, to be used as written: 1,000+ installs and a 4.7★ rating on Google Play; 250+ GST invoices made and 100+ e-way bills generated in EwayEasy. Do not publish an account or "businesses" count. Never put the rating in structured data (no aggregateRating).

## Rules you may state (generally accepted position; still tell readers to verify current law)
- Legal basis: Section 68 of the CGST Act and Rule 138 of the CGST Rules, 2017 (plus Rules 138A–138E).
- E-way bill (EWB) is generally required for movement of goods where consignment value exceeds ₹50,000 (consignment value = taxable value + GST, excluding value of exempt supplies in the same invoice per the rule's definition). Some states have notified different (higher) thresholds for intra-state movement — tell readers to check their state's notification; don't list specific state numbers.
- Required irrespective of value for: inter-state movement of goods by a principal to a job worker, and inter-state transport of specified handicraft goods by a person exempt from registration.
- Annexure to Rule 138(14) lists goods/situations where EWB is not required (e.g. non-motorised conveyance, certain exempt goods, goods moving from port/airport/air cargo complex/land customs station to ICD/CFS for customs clearance, etc.). Refer generally; don't over-enumerate.
- Who generates: the registered supplier/consignor, or the recipient, or the transporter (if neither did, transporter must generate before movement where value > threshold). Unregistered transporters can enrol on the portal to get a Transporter ID (TRANSIN).
- Form GST EWB-01: **Part A** (GSTIN of supplier & recipient, place of dispatch and delivery PIN, document type, number & date, value of goods, HSN code, reason for transportation; Transporter ID and approximate distance are also entered with Part A on the portal) and **Part B** (mode of transport, vehicle number, transport document number & date such as LR/RR/airway bill/bill of lading). EWB is valid for movement only after Part B is filled (except the distance exemption below), and validity is counted from when Part B is first entered.
- Part B not required where goods move within the same State/UT up to 50 km from consignor's place to transporter's place for further transport (or from transporter to consignee) — Part A still required.
- Validity (Rule 138(10)): 1 day for every 200 km or part thereof for normal cargo; for over-dimensional cargo (ODC), 1 day per 20 km. A "day" ends at midnight of the following day after generation (period counted from the time of generation, the first day ends at midnight of the next day).
- Extension: can be extended by the transporter/generator within 8 hours before or after expiry, when goods can't reach in time due to exceptional circumstances (e.g. accident, natural calamity, law & order, trans-shipment delay).
- Cancellation: within 24 hours of generation, if goods not transported or not as per details; cannot be cancelled if verified in transit.
- Recipient may accept/reject within 72 hours (or by delivery, whichever is earlier); deemed accepted otherwise.
- Corrections: EWB cannot be edited. If Part A details are wrong, cancel within 24 hours and generate a new one. Part B (vehicle) can be updated any number of times within validity (e.g. vehicle change, trans-shipment). Transporter can be updated.
- Distance: portal auto-calculates PIN-to-PIN distance; user can enter actual distance up to 10% more than the auto-calculated distance. Max distance 4,000 km. Same PIN-code movement: up to 100 km can be entered.
- Consolidated EWB (EWB-02) for multiple consignments in one vehicle.
- Bulk generation on the official portal: the portal provides a bulk generation facility via a JSON file prepared with the official "Bulk Generation Tools" (Excel-based utility) and uploaded on the portal. Large taxpayers can use API via GSP/ERP integration. Explain generally; no fabricated field limits.
- E-invoicing: for e-invoice-applicable taxpayers, EWB can be generated using IRN (Part A auto-populated from e-invoice data).
- Penalty: transporting without a valid EWB can attract detention/seizure and penalty under Section 129 (and general penalty under Section 122). Describe in general terms; don't quote exact amounts beyond "penalty can be substantial; see Section 129".
- Documents to carry: invoice/bill of supply/delivery challan + EWB (physical or electronic/number, or RFID mapped). 
- Delivery challan used for job work, supply on approval, line sales, SKD/CKD in lots, transfer of goods without sale etc.

## Recent updates (state as reported by GSTN advisories; ask readers to verify on official portal)
- From 1 January 2027 (GSTN advisory 4 Nov 2026, as reported; confirm on the portal): e-way bill number 12 → 14 digits, consolidated e-way bill number 10 → 11 digits. Rules unchanged. Founder confirmed on 16 Nov 2026 that the EwayEasy app is ready for 14-digit numbers; say "ready", without extra technical claims.
- From 1 January 2025: e-way bill cannot be generated for base documents (invoice/challan) dated more than 180 days before the generation date.
- From 1 January 2025: an e-way bill can be extended only up to a total of 360 days from its original generation date.
- Multi-Factor Authentication (MFA/2FA) on the e-way bill portal phased in: taxpayers with AATO above ₹20 crore from 1 January 2025, then extended in phases to all taxpayers from 1 April 2025.
- E-Way Bill 2.0 portal (ewaybill2.gst.gov.in) launched by GSTN/NIC in 2024 as an additional portal with synchronised data for continuity.
- E-invoice reporting time limit: taxpayers with AATO ≥ ₹10 crore must report e-invoices to IRP within 30 days of invoice date, from 1 April 2025.

## Official sources (use these root URLs; do not invent deep links)
- E-Way Bill portal: https://ewaybillgst.gov.in/
- E-Way Bill 2.0 portal: https://ewaybill2.gst.gov.in/
- E-Way Bill user documentation: https://docs.ewaybillgst.gov.in/
- GST portal: https://www.gst.gov.in/
- GST tutorials: https://tutorial.gst.gov.in/
- CBIC: https://www.cbic.gov.in/
- CBIC GST: https://cbic-gst.gov.in/

## Internal links you can use
Guides: /eway-bill-guide, /eway-bill-generation, /documents-required-for-eway-bill, /eway-bill-rules, /eway-bill-validity, /eway-bill-distance-rules, /eway-bill-cancellation, /eway-bill-correction, /bulk-eway-bill-generation, /eway-bill-common-errors, /eway-bill-vs-sales-invoice, /eway-bill-faq
Tools: /tools/gst-calculator, /tools/gst-inclusive-exclusive-calculator, /tools/eway-bill-eligibility-checker, /tools/distance-calculator, /sales-invoice-templates/gst-tax-invoice, /sales-invoice-templates, /tools/hsn-code-lookup, /tools/quantity-and-tax-calculator
App: /download, /features
Blog posts: /blog/<slug>

## File format — blog articles: `content/blog/<slug>.md`
```
---
title: "What Is an E-Way Bill? A Complete Guide for Indian Businesses"
slug: "what-is-an-eway-bill"
excerpt: "One or two sentences, max ~160 chars."
category: "eway-bill"          # one of: eway-bill | gst-compliance | invoicing | product-updates
tags: ["e-way bill", "basics"]
publishedAt: "2026-11-14"      # the real date the article is added to the site; never backdate
updatedAt: "2026-11-14"        # >= publishedAt; change only for a real content edit
verifiedAt: "2026-11-14"       # the day facts were checked against official sources; compliance articles only
seoTitle: "What Is an E-Way Bill? Rules, Parts & Process (2026 Guide)"   # <= 60 chars ideally
metaDescription: "<= 155 chars"
imageAlt: "Describe the cover graphic in words"
sources:
  - title: "E-Way Bill System (official portal)"
    url: "https://ewaybillgst.gov.in/"
faq:                            # optional, 2–5 items, only where natural
  - q: "Question?"
    a: "Answer."
related: ["other-slug", "another-slug"]   # 2–3 slugs from the article list
---
Markdown body. Start directly with an intro paragraph (no H1 — the title is rendered by the page).
Use ## for main sections and ### for sub-sections (these build the table of contents).
Tables in GFM pipe format are fine. Use > blockquotes for "Note:" callouts.
```

## File format — guide pages: `content/guides/<slug>.md`
Same frontmatter but with `description` instead of `excerpt`, no `category`/`tags`, and add `updateHistory:` list of `{date, note}` (1–3 items). Slug must equal the route (e.g. `documents-required-for-eway-bill`).
