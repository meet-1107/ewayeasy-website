---
title: "E-Way Bill Generation: How to Generate an E-Way Bill Online"
slug: "eway-bill-generation"
description: "Step-by-step process to generate an e-way bill on the official portal: login, Generate New, transaction type, sub-type, document details, Part A, Part B, submit and print. Also covers SMS, app, API and IRN-based generation."
publishedAt: "2026-10-16"
updatedAt: "2026-12-30"
verifiedAt: "2026-12-15"
seoTitle: "E-Way Bill Generation: How to Generate E-Way Bill Online"
metaDescription: "E-way bill generation step by step on the portal, a short video, and direct answers: multiple invoices, no GSTIN, blocked GSTIN, private vehicle and more."
video:
  id: "ea3dGE3bLds"
  title: "How to generate an e-way bill in the EwayEasy app"
  description: "A 96-second Short from the EwayEasy YouTube channel: the invoice-to-e-way-bill flow in the app."
  uploadDate: "2026-12-07T09:35:17-08:00"
  duration: "PT1M36S"
  caption: "96 seconds"
imageAlt: "Flow diagram showing login, Part A entry, Part B entry and a generated e-way bill with a 12-digit number"
sources:
  - title: "E-Way Bill System (official portal)"
    url: "https://ewaybillgst.gov.in/"
  - title: "E-Way Bill 2.0 portal"
    url: "https://ewaybill2.gst.gov.in/"
  - title: "E-Way Bill user documentation"
    url: "https://docs.ewaybillgst.gov.in/"
  - title: "GST tutorials"
    url: "https://tutorial.gst.gov.in/"
faq:
  - q: "Do I need a separate registration for the e-way bill portal?"
    a: "GST-registered taxpayers register on the e-way bill portal using their GSTIN and the mobile number registered with GST, and create a username and password. Unregistered transporters enrol separately to get a Transporter ID."
  - q: "Can I generate an e-way bill without a vehicle number?"
    a: "You can generate Part A without the vehicle number, but the e-way bill is not valid for movement until Part B is filled, unless the 50 km same-state exemption applies."
  - q: "What is the difference between transaction type and sub-type?"
    a: "Transaction type is mainly outward or inward from your side. Sub-type is the reason for the movement, such as supply, job work, export, import, sales return or exhibition."
  - q: "Can I generate an e-way bill from an e-invoice?"
    a: "Yes. Taxpayers who issue e-invoices can generate the e-way bill using the IRN. Part A is filled from the e-invoice data, and you add transport details."
  - q: "Does EwayEasy generate the e-way bill?"
    a: "EwayEasy files the e-way bill on the official NIC e-way bill system through an authorised GST Suvidha Provider (GSP), using your own e-way bill API login, and the e-way bill number comes back from that system. EwayEasy itself is not a government portal."
  - q: "Can I edit an e-way bill after generating it?"
    a: "Part A cannot be edited. If Part A is wrong, cancel within 24 hours (if not verified in transit) and generate a new one. Part B, the vehicle details, can be updated during validity."
  - q: "How do I generate an e-way bill for an unregistered buyer?"
    a: "On the portal, enter URP (unregistered person) in place of the recipient GSTIN, then type the buyer’s name, address, state and PIN. Everything else, including the ₹50,000 test and Part B, works as for a registered buyer. In the EwayEasy app, leave the buyer GSTIN empty and fill in the details."
related: ["documents-required-for-eway-bill", "eway-bill-distance-rules", "eway-bill-validity", "eway-bill-common-errors"]
updateHistory:
  - date: "2026-12-30"
    note: "Corrected the answer on blocked GSTINs: since May 2021 the block covers only goods going out from that GSTIN."
  - date: "2026-12-15"
    note: "Added the how-to video and quick answers on multiple invoices and vehicles, timing, generating without a GSTIN, blocked GSTINs, which portal to use, and who can generate or cancel."
  - date: "2026-12-12"
    note: "Moved the EwayEasy workflow to the top as a short route, with bulk generation and the one-time API login; the portal steps are unchanged."
  - date: "2026-11-21"
    note: "Added an answer on e-way bills for unregistered buyers."
  - date: "2026-10-28"
    note: "Updated the EwayEasy section with how the app files through an authorised GSP."
  - date: "2026-10-22"
    note: "Merged our separate article on generating an e-way bill step by step into this guide"
  - date: "2026-10-16"
    note: "First published."
---
> **Quick answer:** Log in to the official e-way bill portal, choose Generate New, enter the transaction, document and goods details in Part A, add the vehicle or transport details in Part B, and submit to get a 12-digit e-way bill number. SMS, the official app, bulk upload, authorised API and IRN are other routes.

Generating an e-way bill takes a few minutes once your invoice is ready, but small slips — a wrong PIN code, the wrong sub-type, a missing vehicle number — cause most of the trouble later. Part A cannot be edited after generation, so a wrong GSTIN or invoice number means cancelling and starting again. The way to get it right first time is to have the details ready before you log in and move through the form in order.

This guide starts with the shorter EwayEasy workflow, then walks through the official portal flow field by field and the other generation routes. Screen labels can change between portal updates, so treat it as a map and the official user documentation as the final reference.

## The EwayEasy workflow

EwayEasy is independent web and Android software, not a government portal. It makes the e-way bill from the invoice, so most of Part A is never typed twice:

1. **Invoice** — create the GST sales invoice or pick a saved one. Enter the buyer's GSTIN and the name, address, state and PIN fill in (leave it empty for an unregistered buyer). Products bring their HSN code and tax rate.
2. **Transport details** — choose road, rail, air or ship, enter the vehicle number or transporter ID for Part B, and check the distance, which is filled from the PIN codes.
3. **Generate** — the bill is filed on the official NIC e-way bill system through an authorised GSP using your own API login, and the 12-digit number and validity come back. Download the PDF, print it or share it on WhatsApp.

Before the first bill you create an e-way bill **API login** once per GSTIN on the portal (Registration → For GSP). It is separate from your normal portal login; the [API login guide](/eway-bill-api-setup) shows each screen. The first month is free, with 5 e-way bills; after it, plans with e-way bills start at ₹149 a month.

For many invoices at once, [bulk generation](/bulk-eway-bill-generation) runs the same steps for each ticked invoice, one after the other. The product page for the [e-way bill generator](/eway-bill-generator) shows the screens. The rest of this guide covers the portal itself.

## Before you start

Keep these ready:

- The tax invoice, bill of supply or delivery challan for the goods.
- Recipient GSTIN (or "URP" for an unregistered recipient), name and address.
- Dispatch-from and ship-to PIN codes.
- HSN code, quantity, unit and taxable value of each item, with tax rates.
- Transporter name and ID (the transporter's GSTIN, or TRANSIN for an unregistered transporter) and vehicle number if known, or the transport document number for rail, air or ship.
- A rough idea of the road distance between the dispatch and delivery PIN codes.
- Access to the mobile number registered for OTP-based login.

The full list, split into Part A and Part B, is in [Documents and Data Required](/documents-required-for-eway-bill).

> **Note:** As reported by GSTN advisories, from 1 January 2025 an e-way bill cannot be generated against a base document dated more than 180 days before the generation date. Generate promptly.

## Step-by-step on the official portal

### Step 1: Log in

Go to the [official e-way bill portal](https://ewaybillgst.gov.in/) (or the [E-Way Bill 2.0 portal](https://ewaybill2.gst.gov.in/), which works with synchronised data). Enter your username, password and captcha. Multi-factor authentication now applies to all taxpayers, so you will be asked for an OTP on the registered mobile number or an authenticator.

First-time users register on the portal with their GSTIN and the mobile number registered with GST.

### Step 2: Choose Generate New

From the e-way bill menu on the dashboard, choose the option to generate a new e-way bill. The Part A form opens.

### Step 3: Select transaction type

- **Outward** — you are the supplier sending goods out.
- **Inward** — you are the recipient bringing goods in (for example, when buying from an unregistered supplier).

The portal also asks for the transaction pattern: a regular movement, or a "bill to–ship to" / "bill from–dispatch from" arrangement where the billing and delivery parties or places differ. Pick the one that matches your invoice.

### Step 4: Select sub-type

Sub-type is the reason for movement. Common options:

| Sub-type | When to use |
|---|---|
| Supply | Normal sale |
| Export / Import | Cross-border movement |
| Job Work / Job Work Returns | Goods sent to or returned from a job worker |
| SKD/CKD/Lots | Machinery sent in parts or lots |
| Recipient Not Known | Line sales where the buyer is not fixed at dispatch |
| For Own Use | Stock transfer or own goods moved |
| Exhibition or Fairs | Goods taken to a trade fair |
| Line Sales | Goods sent to sell along a route |
| Sales Return | Goods coming back from the buyer |
| Others | Movement not covered above (describe it) |

The sub-type controls which document types the portal accepts in the next step, so choose it carefully. A branch stock transfer, for instance, is not a sale and usually moves on a delivery challan, not a tax invoice.

### Step 5: Enter document details

Choose the document type (tax invoice, bill of supply, delivery challan, bill of entry or others), then enter the document number and date exactly as on the paper or PDF document. The combination of GSTIN, document type and document number must be unique — the portal will not accept the same document twice. A missing prefix or wrong year is a common cause of mismatch later: "INV/25-26/104" and "INV-104" are not the same document.

### Step 6: Fill the rest of Part A

- **From:** supplier name, GSTIN, dispatch address and PIN. Your own details usually fill from your GSTIN, but the dispatch address is where goods actually leave — a godown or factory may differ from your principal place of business.
- **To:** recipient name, GSTIN (or URP), ship-to address and PIN, state. The portal fetches the registered name from the GSTIN. In a bill-to/ship-to arrangement the ship-to place can differ from the billing address; use the PIN of the actual delivery location, because the PIN codes drive distance and validity.
- **Item details:** product name, description, HSN code, quantity, unit, taxable value, and tax rates (CGST + SGST for intra-state, IGST for inter-state, plus cess if any).
- **Totals:** the portal adds up the consignment value. Check it against your invoice. Charges billed on the invoice, such as packing, form part of the taxable value.
- **Transporter details:** Transporter ID and name, if a transporter is involved.
- **Approximate distance:** the portal suggests the PIN-to-PIN distance. You can enter up to 10% more if the actual route is longer. See [Distance Rules](/eway-bill-distance-rules).

### Step 7: Fill Part B

Select the mode of transport:

- **Road:** enter the vehicle number (format like GJ03AB1234), vehicle type (regular or over-dimensional cargo).
- **Rail, air or ship:** enter the transport document number (RR, airway bill, bill of lading) and date.

If the transporter will add the vehicle later, you can leave Part B blank and enter the Transporter ID in Part A. The transporter then updates Part B from their login before the goods move.

### Step 8: Submit

Click submit. The portal validates the data — GSTIN status, document date, distance range and so on. If something is wrong, it shows a message near the field or at the top. Fix the underlying data rather than looking for a workaround, and submit again. On success, you get the e-way bill with a 12-digit EWB number, generation date and time, and validity.

Before the vehicle leaves, check the generated bill against the invoice:

- GSTINs of both parties
- document number and date
- total value
- PIN codes and distance
- vehicle number
- the "valid upto" date and time — long routes may need more days than the driver expects

### Step 9: Print or share

Print the e-way bill or share the number with the driver. The person in charge of the vehicle must carry the invoice or challan and the e-way bill (printed, as the number, or via a mapped RFID device).

## Other ways to generate

The official system supports several routes. The exact steps for each are in the [user documentation](https://docs.ewaybillgst.gov.in/).

| Route | Who it suits | How it works in general |
|---|---|---|
| Web portal | Most businesses | Manual entry as described above |
| SMS | Users who need to generate from a basic phone | Register the mobile number on the portal, then send coded SMS messages in the prescribed format |
| Official mobile app | Taxpayers and transporters on the move | Register the device on the portal, then use the official app |
| Bulk upload | Businesses with many invoices a day | Prepare a JSON file with the official Excel-based bulk generation tool and upload it — see [Bulk Generation](/bulk-eway-bill-generation) |
| API / GSP integration | Large taxpayers with ERP systems | Authorised integration sends data directly to the e-way bill system |
| Using IRN | Taxpayers issuing e-invoices | Part A is filled from the e-invoice; you add transport details |

## After generation, in any tool

Later actions on the same bill (updating Part B, cancelling, consolidating or extending validity) are available on the portal and in software such as EwayEasy, where they are included in the plan; see [managing e-way bills](/eway-bill-management-app). Whichever tool you use, you can always check an EWB number on the official portal, and the same rules (consignment value, distance margin, Part B) apply.

## Example (illustrative): intra-state sale

A Rajkot pipe manufacturer (GSTIN `24ABCDE1234F1Z5`) sells PVC pipes worth ₹1,20,000 plus 18% GST to a builder in Ahmedabad (GSTIN `24PQRSX5678K1Z2`).

| Field | Entry |
|---|---|
| Transaction type | Outward, regular |
| Sub-type | Supply |
| Document | Tax invoice RPM/26-27/0412, 14-10-2026 |
| HSN | Code from the product master |
| Taxable value | ₹1,20,000 |
| CGST 9% + SGST 9% | ₹10,800 + ₹10,800 |
| Consignment value | ₹1,41,600 |
| From PIN → To PIN | 360xxx → 380xxx |
| Distance | About 220 km (portal suggestion; up to 10% more allowed) |
| Part B | Road, vehicle GJ03AB1234 |

Because the distance is between 201 and 400 km, validity is 2 days.

## Example (illustrative): inter-state sale close to the threshold

A Surat textile trader sends goods to a buyer in Indore. The movement is inter-state, so IGST applies.

| Line | Qty | Taxable value | IGST rate | IGST |
|---|---|---|---|---|
| Cotton fabric | 600 m | ₹54,000 | 5% | ₹2,700 |
| Packing charges | — | ₹1,000 | 5% | ₹50 |
| **Total** | | **₹55,000** | | **₹2,750** |

Consignment value = ₹55,000 + ₹2,750 = **₹57,750**. That is above ₹50,000, so an e-way bill is needed. Note that the threshold is tested on the consignment value including GST, not on the taxable value alone. Sub-type is Supply, and the tax lines are IGST only. (Rates are illustrative; confirm the correct HSN and rate for your goods with the [HSN code lookup](/tools/hsn-code-lookup).)

## Quick answers: e-way bill generation questions

Short, direct answers to the questions people ask most while generating e-way bills, with how EwayEasy handles each one. Rules are general; check the official portal for your case.

### Multiple invoices, vehicles and repeat e-way bills

#### Can I generate one e-way bill for multiple invoices?

No. One e-way bill covers one document: one invoice, bill of supply or delivery challan. If several invoices travel in one vehicle, generate an e-way bill for each invoice, then a [consolidated e-way bill](/consolidated-eway-bill) so the driver carries one document for all of them.

**In EwayEasy:** tick the saved invoices to generate their e-way bills in bulk, then combine them into a consolidated e-way bill for the vehicle.

#### Can we generate 2 e-way bills on a single invoice?

Not with the same document number. The portal allows one e-way bill per document, and a second attempt is rejected as a duplicate (error 604). If the first one is wrong, cancel it within 24 hours, then generate a new one. If one invoice's goods must go in several vehicles, see the next question.

**In EwayEasy:** each e-way bill is generated from one saved invoice, and bulk generation has duplicate protection, so the same invoice is not filed twice by mistake.

#### How do I generate e-way bills when one invoice goes in multiple vehicles?

If the goods are split from the start, treat them as lots. Issue the full invoice once, move each vehicle's share on a **delivery challan** that refers to the invoice, and generate a separate e-way bill for each challan with the sub-type SKD/CKD/Lots. If the goods leave in one vehicle and have to be split midway (for example at a transhipment point), the portal's multi-vehicle option adds the extra vehicles under the same e-way bill. The full method is in [e-way bill for SKD/CKD and lots](/blog/eway-bill-for-skd-ckd-lots).

**In EwayEasy:** in the web app, a delivery challan can be the base document with the SKD/CKD/Lots reason, and each challan gets its own e-way bill.

#### Do I need an e-way bill against each invoice?

Yes, for every invoice whose consignment value crosses the threshold (generally ₹50,000, including GST; some states set a higher limit for movement within the state). Each invoice is a separate consignment with its own e-way bill.

**In EwayEasy:** the [bulk screen](/bulk-eway-bill-generation) lists your saved invoices, and you tick the ones that need an e-way bill.

#### Can an e-way bill be generated many times against the same invoice?

Only one active e-way bill at a time. After a cancellation you can generate again against the same invoice; the cancelled e-way bill number cannot be used again.

### Timing: when to generate

#### Is there a due date to generate an e-way bill after the invoice date?

There is no fixed number of days. The e-way bill must exist **before the goods start moving**. One outer limit: since 1 January 2025 the portal does not accept base documents (invoice or challan) dated more than 180 days before the generation date.

#### Can an e-way bill be generated the next day after the invoice date?

Yes. The invoice can be dated earlier than the e-way bill. What matters is that the e-way bill is generated before dispatch. Validity counts from when Part B is entered, not from the invoice date.

#### Can an e-way bill be generated while the goods are in transit?

No. Goods that need an e-way bill must not leave without one, and a vehicle caught without it risks detention and a penalty. What you can do in transit is update Part B: change the vehicle after a breakdown or transhipment, or extend the validity near expiry.

**In EwayEasy:** update Part B or extend the validity from the phone in the Android app while the truck is on the road.

### Without a GST number, and blocked GSTINs

#### How do I generate an e-way bill without a GST number?

It depends on who has no GSTIN:

| Who has no GSTIN | What to do |
| --- | --- |
| The **buyer** | The supplier generates it and enters **URP** (unregistered person) in place of the recipient's GSTIN, with the buyer's state and PIN. |
| The **supplier** (an unregistered person) | Enrol on the e-way bill portal with **Form ENR-03** to get a 15-character enrolment ID, which is used in place of a GSTIN. |
| The **transporter** | Enrol on the portal to get a **Transporter ID (TRANSIN)**. |

**In EwayEasy:** leave the buyer's GSTIN empty and the buyer is treated as unregistered. EwayEasy itself is for GST-registered businesses, because it files with your GSTIN's API login; an unregistered supplier uses the portal with the ENR-03 enrolment ID.

#### Why is e-way bill generation blocked when GST returns are not filed?

Under Rule 138E, the portal blocks e-way bills for a GSTIN that has not filed its returns for two consecutive tax periods (GSTR-3B for regular taxpayers, CMP-08 for composition dealers). The block covers goods going out from that GSTIN, whoever makes the e-way bill. Since 18 May 2021 (Notification No. 15/2021–Central Tax), goods coming to it are not covered. To restore generation, file the pending returns; the portal lifts the block after it updates. A taxpayer can also apply to the tax officer for unblocking in Form EWB-05.

**In EwayEasy:** the app cannot get past a block. The portal rejects the request, and because only a generated bill is counted, it does not use up your plan.

#### Is the e-way bill amount with GST or without GST?

With GST. The consignment value for the ₹50,000 test is the taxable value plus CGST, SGST, IGST and cess, excluding exempt goods on the same invoice. The e-way bill shows the taxable value and each tax separately. More in [e-way bill limit ₹50,000](/blog/eway-bill-limit-50000-threshold-exceptions).

**In EwayEasy:** the values come straight from the invoice, so the e-way bill matches it.

### Which portal to use

#### Is the e-way bill generated on the GST portal?

No. The GST portal (gst.gov.in) is for registration and returns. E-way bills are generated on the separate e-way bill portal, [ewaybillgst.gov.in](https://ewaybillgst.gov.in/), with its own username and password. See [e-way bill login](/eway-bill-login).

#### Is there a separate e-way bill portal for Tamil Nadu or Chennai?

No. Under GST, every state, including Tamil Nadu, uses the same national e-way bill portal, ewaybillgst.gov.in. The state's rules differ only in the intra-state value limit.

**In EwayEasy:** the same app works for businesses in every state.

### Who can generate, and what they can change

#### Can a buyer generate the e-way bill?

Yes. A registered recipient can generate it when the supplier has not, for example when the buyer arranges the transport. Who should generate in each case is in [who is responsible for generating an e-way bill](/blog/who-is-responsible-for-generating-eway-bill).

#### Can composition dealers generate an e-way bill?

Yes. A composition dealer is GST-registered and generates e-way bills like anyone else. The document is a **bill of supply** instead of a tax invoice, and no GST is charged on it.

#### Can a casual taxable person (CTP) generate an e-way bill?

Yes. A casual taxable person has a GSTIN for the period of registration and generates e-way bills with it while the registration is active.

#### Can an e-way bill be generated for a private vehicle?

Yes. Enter that vehicle's registration number in Part B with the mode "Road". Your own vehicle or a hired private vehicle both work; what matters is a correct vehicle number.

**In EwayEasy:** save your own vehicles once and pick them for Part B.

#### Can I cancel an e-way bill generated by the sender?

No. Only the person who generated it can cancel it, within 24 hours. As the buyer, you can **reject** it on the portal within 72 hours of the details being made available, or before delivery if that is earlier.

**In EwayEasy:** you can cancel the e-way bills you generated within 24 hours, from the web or the phone.

#### Can the bill be amended after the e-way bill is generated?

Part A of the e-way bill cannot be edited. If the invoice changes (value, items, buyer), cancel the e-way bill within 24 hours and generate a new one from the corrected invoice. After 24 hours, see [what you can fix](/eway-bill-correction).

**In EwayEasy:** cancel, correct the invoice, and generate again from it.

## Common mistakes

- Choosing "Supply" for a stock transfer to your own branch, or for a job work dispatch — use the sub-type that matches the actual reason, or the e-way bill will not match your challan.
- Entering IGST for an intra-state movement, or CGST/SGST for inter-state.
- Typing a different invoice number from the one printed on the invoice.
- Using the office PIN instead of the godown PIN as the dispatch location.
- Leaving Part B blank and forgetting to tell the transporter to fill it — the truck then leaves with a bill that is not valid for movement.
- Entering a distance more than 10% above the portal suggestion and getting rejected.
- Not checking the "valid upto" time for long routes.

If something has already gone wrong, see [Common E-Way Bill Errors](/eway-bill-common-errors) and [Cancellation](/eway-bill-cancellation).

## Limitations

- Part A cannot be edited. Cancellation is possible only within 24 hours and only if the bill has not been verified in transit; then generate afresh. See [Correction](/eway-bill-correction).
- The recipient can reject an e-way bill within 72 hours (or before delivery, if earlier).

Some situations — imports with bill of entry, SKD/CKD lots, consolidated e-way bills for many consignments in one vehicle — have extra steps. Check the official user documentation for those.

## Official sources

Follow the current screens on the [official e-way bill portal](https://ewaybillgst.gov.in/) and the [user documentation](https://docs.ewaybillgst.gov.in/). Screen labels can change after portal updates. Read [Rule 138](https://cbic-gst.gov.in/) for the legal position.
