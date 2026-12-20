# ewayeasy.in: new free tools proposal (part 2 of 3)

Status: **tools 2 and 4 approved and live (20 Dec 2026)**: /tools/igst-or-cgst-sgst-checker is new, and /tools/eway-bill-eligibility-checker is upgraded on the same URL. Tools 1 (Excel or CSV to bulk JSON) and 3 (e-invoice QR reader) still wait for the owner's OK.

Part 1 (the 90-day plan and the 11 page merges) is live: commit 920516a, deployed 20 Dec 2026.

The brief for this part: 2–4 free tools that people already search for, each with a natural step into the app ("do this in E-Way Easy"), and none duplicating a tool we already have.

Evidence comes from two places:

- our own Search Console export (28 days, 21 Nov – 18 Dec 2026, top 1,000 queries)
- a check of what Google shows for each idea today

## 1. Summary

| # | Tool | Proposed URL | Search evidence | Step into the app | Effort |
| --- | --- | --- | --- | --- | --- |
| 1 | Excel / CSV to bulk e-way bill JSON | /tools/eway-bill-json-generator | Strong. 848 impressions and 7 clicks in 28 days on "bulk tool / Excel converter" queries | Skip the file: tick saved invoices in the app and generate them in bulk | Large |
| 2 | IGST or CGST + SGST checker (goods) | /tools/igst-or-cgst-sgst-checker | Medium. The merged CGST/SGST/IGST content plus inter-state queries; competitors rank with this exact tool | The app picks the tax on every line of the invoice | Small |
| 3 | E-invoice QR code reader | /tools/einvoice-qr-code-reader | Medium, mostly from Google results; little in our own data yet | Make the e-invoice (IRN) and its signed QR in the Android app | Medium |
| 4 | Upgrade, not new: "Is an e-way bill required?" checker | /tools/eway-bill-eligibility-checker (same URL) | 242 impressions, 0 clicks on "required / limit" questions where we already rank 4–10 | Required? Make the invoice and e-way bill in the app | Small |

Recommended order: 2 and 4 first (small, low risk, one build), then 1, then 3.

## 2. The tools in detail

### 2.1 Excel / CSV to bulk e-way bill JSON (recommended, strongest demand)

**What it does.** The user pastes or uploads their sheet (CSV now, .xlsx if we add a reader). It works in the browser, nothing is uploaded:

1. The existing bulk data checker runs first (GSTIN, 180-day document age, duplicates, HSN, PIN, tax split).
2. Rows that pass go into a JSON file in the portal's bulk generation format, ready for **Generate Bulk** on the e-way bill portal.

**Why people need it.** The official converter is an Excel macro file (.xlsm). Our own guide already notes the limit: it works only in desktop Microsoft Excel with macros enabled, not in Google Sheets or Excel on a phone.

**Search evidence (our Search Console, 28 days).**

| Query | Impressions | Clicks | Position |
| --- | --- | --- | --- |
| bulk e way bill generation tool | 106 | 0 | 9.2 |
| e way bill bulk generation tool | 73 | 0 | 9.9 |
| excel tool converter for e way bill | 61 | 0 | 8.9 |
| bulk e way bill generation excel file | 54 | 0 | 11.4 |
| new version of bulk e way bill generation tool | 40 | 1 | 9.2 |
| please download the new version of bulk e-waybill generation tool (1.1.1026) | 35 | 1 | 5.0 |

- Across the whole group: 46 queries, 848 impressions, 7 clicks.
- The /bulk-eway-bill-generation guide gets 2,018 impressions at position 9.4, but only 12 clicks. Many of those searchers want a tool, not a guide.

**What Google shows.** A free browser converter of this kind already ranks (calcguru.in, "Excel to E-way Bill JSON Converter"), next to Tally, ClearTax and Zoho guides. So the format of result Google likes for this search is a tool.

**Step into the app.** The step is factual and already on the site: "Already making your invoices in E-Way Easy? Skip the file. Tick the saved invoices and generate their e-way bills in bulk, on web or Android." We would add a SignInCTA under the download button, placement `tool_ewb_json`, with next= set to the saved-invoices screen (path to confirm in the web app).

**Before building (must do).**

- Download the current **E-Waybill JSON Preparation** attributes file (the JSON schema and sample) from Tools → Bulk Generation Tools. Build only to that schema and record its date in the page.
- Test one file with a real upload. This needs an owner or test GSTIN login on the portal, and the owner would have to do it.
- Change the bulk checker FAQ that today says "Does this tool generate the JSON? No".

**Risk.** If the portal changes its format, our file will be refused. We will show the schema date on the page. We also re-check the portal monthly in the plan's check-in, and say plainly when we last checked.

### 2.2 IGST or CGST + SGST checker, for goods

**What it does.** The user enters:

- the supplier's state
- the buyer's (bill-to) state
- the delivery (ship-to) state
- special cases: SEZ unit, export, import, bill-to-ship-to

The result says IGST or CGST + SGST/UTGST. It explains the rule in one line (place of supply of goods, IGST Act sections 7, 8, 10, and 16 for SEZ) and shows a worked example, using our new section in the GST-on-invoice article.

It covers goods only. Services have many place-of-supply rules and would need their own careful page.

**Search evidence.**

- Our inter-state and intra-state queries: "e way bill requirement for intra state" (16), "e way bill requirement for inter state" (10), "intra state e way bill" (11).
- The CGST/SGST/IGST article we just merged had no clicks of its own. Its topic now lives in one section, which a tool can anchor.
- Google already shows a dedicated "Place of Supply Calculator (IGST vs CGST/SGST)" and ClearTax's place-of-supply guide for this search, so a tool fits the intent.

**Step into the app.** The step is factual and already said on the GST calculator page: "E-Way Easy works out CGST/SGST or IGST on every line of your sales invoice, then makes the e-way bill from it." We would add a SignInCTA, placement `tool_tax_type`.

**Before building.** Check the result table against the IGST Act text (sections 7, 8, 10, 12 and 16) and the CBIC IGST flier. Write out the bill-to-ship-to case (section 10(1)(b)) as a worked example.

**Risk.** Low, if we keep it to goods and say so on the page.

### 2.3 E-invoice QR code reader

**What it does.** The user scans the QR with the phone camera, uploads a photo or PDF page, or pastes the signed QR text. The tool shows what it holds:

- seller GSTIN and buyer GSTIN
- document number, type and date
- invoice value and item count
- main HSN code
- IRN and IRN date

The user then checks those against the printed invoice. It works in the browser.

The page says clearly that the tool reads the QR but **does not verify the IRP's signature**. For a real verification it links to the official e-invoice portal search and to GSTN's QR verifier app.

**Search evidence.**

- Little in our own data so far: "irn applicability check" has 6 impressions. We do not rank for QR searches, so we cannot see the demand in Search Console.
- Google shows a busy result page: GSTN's verifier app, myBillBook's e-invoice QR scanner, a browser QR decoder on calcguru.in, and ClearTax and Masters India guides.
- So people do search for it. The size is the least certain of the four.

**Step into the app.** "Need to make e-invoices with this QR? Generate the IRN in the E-Way Easy Android app. The signed QR prints on your invoice PDF, with the e-way bill in the same step." These are facts from the /einvoice-generation page. We would add a SignInCTA, placement `tool_einv_qr`.

**Before building.** Confirm the signed QR field names against the NIC e-invoice API documentation. Choose a small, maintained QR library (for example jsQR, MIT licence) and check its size on mobile.

**Risk.** People may read "reader" as "verifier". The page title and the result box will say "Read the QR. To verify it, use the official portal".

### 2.4 Upgrade the "Is an e-way bill required?" checker (same URL)

**Why an upgrade, not a new tool.** We already rank 4–10 for these questions, but get no clicks.

| Query | Impressions | Position |
| --- | --- | --- |
| eway bill required for how much amount | 27 | 9.6 |
| e way bill limit 50,000 including gst or not (two spellings) | 19 | 4.5–6.6 |
| is e way bill required for sales return | 9 | 4.8 |
| is part b mandatory in e way bill | 9 | 5.7 |

Across the group: 38 queries, 242 impressions, 0 clicks. The tool page itself has 71 impressions, 1 click, position 5.8, and only 868 words.

**What changes.**

- A title and first answer that match the top question, for example "Is an e-way bill required? ₹50,000 limit (with GST) checker".
- Questions for sales return, the Part B 50 km case and bill-to-ship-to.
- A result card that links to the matching section of the merged guides.
- When the result is "required", the card offers making the invoice and e-way bill in the app.

**Risk.** Low. Per-state intra-state limits stay as "check your state's notification". We do not have a verified state-by-state table, and we will not invent one.

## 3. Ideas checked and not proposed

| Idea | Why not |
| --- | --- |
| E-way bill validity / expiry calculator | Already inside /tools/distance-calculator: validity days, exact expiry and extension window. That page has 107,005 impressions, and a second page would compete with it. |
| HSN code to GST rate finder | High demand, but it needs a verified rate for every HSN after the September 2025 rate changes. We do not have a source we can keep current, so the risk of wrong rates is too high. |
| 14-digit e-way bill number checker | Almost no searches: "e way bill no check" has 6 impressions. The conversion rule for old numbers is not confirmed. |
| GST registration threshold checker | People search for it, but it has no natural step into an e-way bill and invoice app. |

## 4. How we measure (fits the 90-day plan)

- Each tool sends a `tool_use` event when the result is shown; ToolUsageTracker is already on every tool page. Each tool's SignInCTA gets its own placement, so GA4 shows sign-ins per tool.
- Targets by 14 March 2027:
  - Each new tool has at least 300 impressions a month.
  - The eligibility checker CTR rises from 1.4% to 4%.
  - Tool pages together give at least 15% of new sign-ins.
- Tools that miss by a wide margin are reviewed in the monthly check-in: improved, merged or removed.

## 5. What I need from you

- OK for tools 2 and 4 now (one build, one deploy).
- OK for tool 1, and someone with a portal login to test one JSON upload before launch.
- OK, or no, for tool 3.

## Sources

- Search Console export, 21 Nov – 18 Dec 2026 (Queries.json, Pages.json), and the page inventory used in part 1.
- Google results checked on 20 Dec 2026:
  - [calcguru.in: Excel to e-way bill JSON converter](https://calcguru.in/excel-to-e-way-bill-json/)
  - [Tally: bulk e-way bill generation format](https://tallysolutions.com/gst/bulk-eway-bill-generation-format/)
  - [Place of supply calculator (IGST vs CGST/SGST)](https://gst-pro-toolkit.web.app/place-of-supply-calculator/)
  - [ClearTax: place of supply under GST](https://cleartax.in/s/place-of-supply-gst/)
  - [CBIC IGST flier](https://cbic-gst.gov.in/hindi/pdf/e-version-igst-fliers/eflier-IGST-23062017.pdf)
  - [ClearTax: QR code verify app for e-invoicing](https://cleartax.in/s/qr-code-verify-app-e-invoicing)
  - [myBillBook: e-invoice QR scanner](https://mybillbook.in/s/gst-e-invoice/einvoice-scanner/)
  - [GSTN e-Invoice QR Code Verifier app (App Store)](https://apps.apple.com/in/app/e-invoice-qr-code-verifier/id6450592928)
  - [Tally: e-way bill validity calculator](https://tallysolutions.com/business-tools-templates/e-way-bill-validity-calculator/)
- Our own pages for the app facts: /bulk-eway-bill-generation, /tools/bulk-eway-bill-data-checker, /tools/gst-calculator, /einvoice-generation.
