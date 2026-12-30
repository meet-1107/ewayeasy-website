---
title: "Bulk E-Way Bill Generation: Complete Guide"
slug: "bulk-eway-bill-generation"
description: "Generate bulk e-way bills from invoices saved in EwayEasy, with no Excel or JSON upload, and how the official Excel-to-JSON Bulk Generation Tool compares: data checks, errors and safe retries."
publishedAt: "2026-10-16"
updatedAt: "2026-12-30"
verifiedAt: "2026-12-15"
seoTitle: "Bulk E-Way Bill Generation Tool: Multiple Bills from Invoices"
metaDescription: "Generate bulk e-way bills from your saved invoices in one go. No Excel or JSON upload is needed. Web and Android app, in every plan with e-way bills. Free for 1 month."
imageAlt: "Spreadsheet of invoice rows flowing into a JSON file and then to a list of generated and failed e-way bills"
sources:
  - title: "E-Way Bill System (official portal)"
    url: "https://ewaybillgst.gov.in/"
  - title: "E-Way Bill 2.0 portal"
    url: "https://ewaybill2.gst.gov.in/"
  - title: "E-Way Bill user documentation"
    url: "https://docs.ewaybillgst.gov.in/"
  - title: "GST portal"
    url: "https://www.gst.gov.in/"
faq:
  - q: "What is bulk e-way bill generation?"
    a: "Generating many e-way bills in one go instead of entering each bill by hand: by ticking saved invoices in software such as EwayEasy, by uploading one JSON file made with the official Bulk Generation Tool, or through an authorised API integration from an ERP."
  - q: "Which file format does the portal accept for bulk generation?"
    a: "The portal accepts a JSON file. The official Bulk Generation Tool, an Excel-based utility downloadable from the portal, converts your filled-in sheet to that JSON file."
  - q: "What happens if some records fail?"
    a: "The portal generates e-way bills for valid records and shows errors for the failed ones. Fix only the failed records and upload them again."
  - q: "Can re-uploading the same file create duplicate e-way bills?"
    a: "The system checks document uniqueness, so records already generated are normally rejected as duplicates. Still, remove successful records before re-uploading so you do not create confusion or unintended bills."
  - q: "Does the EwayEasy app offer bulk generation?"
    a: "Yes, from invoices saved in EwayEasy, in the web app and the Android app. Tick the invoices and their e-way bills are generated one after the other, each as its own request with the same checks as a single bill, and each counted in your plan only if it is generated. It does not take an Excel or JSON upload file; for that, use the official bulk tool."
  - q: "Is it allowed to use scripts or bots to log in and upload?"
    a: "No. Do not bypass the portal's authentication, OTP or captcha, and do not use unauthorised automation. For system-to-system generation, use an authorised API/GSP integration."
  - q: "Can e-invoice taxpayers generate e-way bills at volume without a separate upload?"
    a: "Often, yes. An e-way bill can be generated using the IRN of an e-invoice, with Part A taken from the e-invoice data. When e-invoices are produced in bulk through an ERP, the e-way bills can usually follow in the same process."
  - q: "Is there a new version of the bulk e-way bill generation tool?"
    a: "Yes, the portal replaces the tool when formats change. On 15 December 2026 the E-Waybill JSON Preparation file on the portal was marked New, dated 23/11/2026. If the portal says to download the new version, download the current file from Tools → Bulk Generation Tools, copy your rows into it and create the JSON again."
  - q: "Where do I download the bulk e-way bill generation tool?"
    a: "From the official e-way bill portal: open ewaybillgst.gov.in, then Tools → Bulk Generation Tools, and download the E-Waybill JSON Preparation file (.xlsm). It is free and needs no login. Avoid copies from chat groups or third-party sites."
  - q: "How do I print many e-way bills at once?"
    a: "After a bulk upload the portal shows the e-way bill number for each record; download or print each bill from the portal’s print option. You may not need paper at all: the driver can carry the e-way bill number or an RFID mapping instead of a printout, so sharing the numbers is often enough."
related: ["documents-required-for-eway-bill", "eway-bill-common-errors", "eway-bill-generation", "eway-bill-correction"]
updateHistory:
  - date: "2026-12-30"
    note: "Gave the ERP and API route for large taxpayers a heading of its own."
  - date: "2026-12-20"
    note: "Merged in our separate article on preparing invoice data for bulk processing: spreadsheet traps that change data silently, how to find duplicates before upload, and the freeze-convert-upload-reconcile routine."
  - date: "2026-12-15"
    note: "Added the portal menu path (Tools → Bulk Generation Tools), the list of official tools with their dates, and the fix for the new version message, and quick answers on setup, old version numbers, uploading and Tally."
  - date: "2026-12-12"
    note: "Rebuilt as the bulk generation page: EwayEasy's bulk screen first, a comparison with the official tool, and this guide below. Fixed the table note that said only the official route produces e-way bills in bulk."
  - date: "2026-10-16"
    note: "First published."
---
If your dispatch desk makes 40 e-way bills a day, typing each one into the portal is slow and error-prone. Besides software that works from saved invoices, the official e-way bill system has its own free bulk route: you prepare the data once in a structured Excel sheet, convert it to a JSON file and upload it together. One bad row then becomes one failed e-way bill rather than a delayed truck, if you know how to read the results and retry safely.

This guide explains that official route in general terms, how to prepare and check data, and how to deal with errors.

## Three different things

People use "bulk e-way bill" to mean three separate things. Keep them apart.

| # | What it is | Who does it | Is an e-way bill generated? |
|---|---|---|---|
| 1 | **Bulk preparation of invoice data** — collecting many invoices into a clean, validated sheet | You, in your accounting software or a spreadsheet | No. This is preparation only |
| 2 | **Bulk generation through official channels** — uploading a JSON file on the official e-way bill portal, or sending data through an authorised API/GSP integration | You on the portal, or your ERP via an authorised integration | Yes, by the official system |
| 3 | **Bulk e-way bills in EwayEasy** — tick invoices saved in the app (web or Android) and their e-way bills are generated one after another | You, from your saved invoices | Yes, on the official system through your API login; no upload file is used |

If someone offers you bulk generation, ask which of these three they mean. Rows 2 and 3 both produce real e-way bills on the official system; row 1 is preparation only. The difference between 2 and 3 is the input: one uploaded JSON file (or an ERP integration) for row 2, invoices already saved in EwayEasy for row 3.

## What bulk generation means on the official portal

The official e-way bill system provides a bulk generation facility:

1. Download the official **Bulk Generation Tool** (an Excel-based utility) from the portal.
2. Fill one row per e-way bill (with item rows as the tool requires) in the tool's format.
3. Use the tool to validate the sheet and convert it to a **JSON file**.
4. Log in to the portal, choose the bulk generation option, and upload the JSON file.
5. The portal processes each record and shows which e-way bills were generated and which records failed, with reasons.
6. Download or print the generated e-way bills and share each e-way bill number with the transporter or driver.

The portal also offers bulk options for some other functions, such as updating Part B or generating consolidated e-way bills. Which bulk operations are available at any time is listed in the user documentation.

### Download the bulk generation tool (official, free)

The official tools are free Excel macro files (.xlsm) on the e-way bill portal. On [ewaybillgst.gov.in](https://ewaybillgst.gov.in/), open **Tools → Bulk Generation Tools**. You do not need to log in to download them. On 15 December 2026 the page listed these tools:

| Tool on the portal | What it prepares | Latest file on the page |
| --- | --- | --- |
| E-Waybill JSON Preparation | New e-way bills in bulk | Marked New, 23/11/2026 |
| Consolidated E-Waybill JSON Preparation | Consolidated e-way bills | Marked New, 23/11/2026 |
| Vehicle No. Updation JSON Preparation | Part B / vehicle updates in bulk | Marked New, 23/11/2026 |
| Transporter Updation JSON Preparation | Transporter ID updates in bulk | No date shown |
| Masters JSON Preparation | Customer, supplier, product and transporter masters | No date shown |

The same page has an attributes file for each tool (the JSON schema with a sample JSON file) and a short bulk upload video. Open the tool in Microsoft Excel on a computer and enable macros, or the convert button does nothing.

### "Please download the new version of Bulk e-Waybill generation tool"

This message means the JSON file was made with an older copy of the tool than the portal now accepts. The data may be fine. The fix:

1. Download the current **E-Waybill JSON Preparation** file from Tools → Bulk Generation Tools.
2. Copy your rows into the new file. Paste values only, so old formats and hidden columns do not come along.
3. Validate and create the JSON again, then upload that new file.

Delete old copies saved months ago or shared in chat groups, so nobody on the team uses one by mistake. If the whole file fails at once rather than row by row, check the tool version before you check your data.

### Quick answers on the bulk generation tool

**Is there a setup file or installer?** No. The tool is a single Excel macro file (.xlsm). Download it, open it in Microsoft Excel on a computer and click Enable Content so the macros run. It does not work in Google Sheets or in Excel on a phone, because neither runs the macros.

**My copy says version 1.0.0219 (or another old number). Can I use it?** Not if the portal rejects it. A version number printed in an old file or an old error message tells you which copy you have, not which one the portal wants today. Download the current E-Waybill JSON Preparation file and prepare the JSON again.

**How do I upload the bulk file?** Log in to the portal, open the e-waybill menu and choose **Generate Bulk**. Select the JSON file made by the tool, upload it, then generate. The portal shows the e-way bill number for each row that passed and the reason for each row that failed.

**Can I generate bulk e-way bills from Tally?** Tally has its own e-way bill features, and Tally partners sell TDL add-ons (TDL is Tally's customisation language) that prepare e-way bill data from vouchers. Steps differ by Tally release, such as older Tally.ERP 9 6.x versions and TallyPrime, so follow Tally's help for your release. If it produces a JSON file in the portal's format, upload it through Generate Bulk as above. Install TDL files only from Tally or a partner you trust, because they handle your invoice data.

**Is there a way to skip the Excel file?** Yes. In EwayEasy you tick saved invoices and their e-way bills are generated one after the other, with no Excel tool, no JSON file and no upload.

### ERP and API integration for large taxpayers

Large taxpayers usually connect their ERP to the e-way bill system via **API**, either directly (where eligible) or through a **GST Suvidha Provider (GSP)**. That is system-to-system integration with its own registration, credentials and security requirements. The ERP sends e-way bill data when the invoice is finalised and receives the e-way bill number back, so there is no manual upload at all. In return it needs:

- API access registration on the e-way bill portal,
- a compatible ERP or GSP solution,
- IT effort to map fields and handle errors.

For most small and mid-sized businesses, the portal's bulk tool is the more practical route.

### The e-invoice route

If your business must issue e-invoices, the e-way bill can be generated using the **IRN**. Part A is auto-populated from the e-invoice data, so you mostly add transport details. When your ERP produces e-invoices in bulk, e-way bills can often follow in the same process — another way of getting volume without a separate JSON upload.

## Who benefits

- Manufacturers and distributors dispatching many invoices daily from one location.
- Traders who make invoices in accounting software and want to avoid re-typing.
- Transporters' clients who send many small consignments to different buyers.
- Businesses that dispatch in a batch at fixed times (morning loading, evening loading).

## When it is useful — and when it is not

| Useful | Not worth it |
|---|---|
| 15+ e-way bills per batch | 2–3 e-way bills a day |
| Invoice data already in software | Handwritten invoices |
| Stable product list with correct HSN | Frequently changing items with unclear HSN |
| A person dedicated to checking errors | No one available to fix failed records |

**Example (illustrative):** a Nagpur FMCG distributor has 48 invoices to dispatch by 10 am. At around 4 minutes to key in and check each bill, single entry takes over 3 hours. Exporting the invoices from billing software into the bulk tool, validating, converting, uploading and reviewing results might take around 30 minutes. Actual timings depend on your data quality and connection, but the gap widens as volume grows.

## Preparing structured data

Good bulk generation is 80% data preparation. Every row needs the same fields you would type manually (see [Documents and Data Required](/documents-required-for-eway-bill)).

### Fix your masters first

Most failed rows trace back to the customer and item masters in your billing software, not to the upload itself. Before your first upload:

- **Standardise and verify GSTINs** in the customer master. One wrong character fails the record.
- **Fix HSN codes** at item master level, at the digit length that applies to your turnover.
- **Use actual dispatch and delivery PIN codes**, not billing addresses.
- **Keep date formats consistent** with what the tool expects.

Keep one row per document and one sheet per purpose (for example, sales and job work challans apart), so a filter never mixes two kinds of movement in one upload.

### Bulk upload Excel format: the common fields

Fill the official Excel template in its own column order rather than building your own sheet, because the converter reads the template exactly as published. These are the fields it usually asks for:

- Supply type and sub-type
- Document type, number and date
- Supplier GSTIN, name, dispatch-from address, PIN, state
- Recipient GSTIN (or URP), name, ship-to address, PIN, state
- Item lines: product name, description, HSN, quantity, unit, taxable value, tax rates and amounts
- Total invoice value and consignment value
- Transport mode, approximate distance, Transporter ID, transport document number and date, vehicle number

### Validations to run before upload

Run these checks in your sheet before converting to JSON. Each one prevents a failed record.

| Check | What to look for |
|---|---|
| **Duplicate document detection** | No two rows with the same supplier GSTIN + document type + document number. Also check against e-way bills already generated today |
| **GSTIN format** | 15 characters, correct state code for the address, valid structure. Use URP for unregistered recipients |
| **GSTIN status** | Recipient registration active, not cancelled |
| **HSN validation** | Code exists, has the required number of digits, and matches the product |
| **Tax type** | Same state → CGST + SGST; different state → IGST |
| **Tax arithmetic** | Tax amount = taxable value × rate, within rounding |
| **Value totals** | Item totals add up to the invoice total; consignment value logic is right |
| **Threshold** | Rows below the threshold do not need an e-way bill unless required irrespective of value |
| **Document date** | Not in the future, not older than 180 days (as reported by GSTN, from 1 January 2025) |
| **PIN codes** | Six digits, matching the state |
| **Distance** | Within 10% above the PIN-to-PIN distance; not above 4,000 km |
| **Transport info** | Vehicle number in the right format for road, or transport document details for rail/air/ship |

### Spreadsheet traps that change your data silently

Spreadsheets quietly change data they think they understand: they drop leading zeros, flip day and month, and turn long numbers into scientific notation. None of this shows as an error, so you only find out when the portal rejects a row or, worse, accepts a wrong value.

| Trap | What happens | Fix |
|---|---|---|
| Leading zeros | HSN `0402` becomes `402`; document `0007` becomes `7` | Format code columns as text before pasting |
| Date locale | `04-09-2026` read as 9 April on a different system setting | Use one format and check a few dates after opening |
| CSV re-save | Re-saving as CSV strips text formatting | Keep the master in .xlsx; export a copy only for the tool |
| Hidden spaces | `24ABCDE1234F1Z5 ` fails a match | Use `=TRIM()` on pasted columns |
| Live formulas | Values change after checks pass | Paste as values in the upload copy |

HSN codes from chapters 01 to 09 are the usual victims of the leading-zero trap; see the [HSN codes practical guide](/blog/hsn-codes-practical-guide).

### Remove duplicates before every upload

A duplicated row is the costliest bulk error, because it can create a second e-way bill for the same goods, which then has to be cancelled within 24 hours. Check three kinds before every upload:

1. **Exact duplicates:** the same document number and supplier GSTIN twice. Review before deleting.
2. **Near duplicates:** sort by recipient GSTIN, then value and date. Same buyer, value and date with different document numbers deserves a second look.
3. **Already processed:** keep an "E-way bill number" column and filter out rows that already have one.

### Freeze, convert, upload, reconcile

Once the checks pass, save a dated copy and stop editing the source. Copy the frozen data into the official tool, generate the JSON and upload it. Then paste each e-way bill number against its source row, fix rejected rows at the source, and run the checks again before re-uploading them.

## Example (illustrative): a morning batch

A Morbi tile distributor (GSTIN `24ABCDE1234F1Z5`) has 22 invoices for the morning loading. Before upload, the sheet checks find:

- 1 duplicate row (invoice MT/0912 entered twice) — removed.
- 1 recipient with state code 27 but an address in Gujarat — buyer called, correct GSTIN obtained.
- 2 rows with IGST for intra-state buyers — corrected to CGST + SGST.

The cleaned 21 rows are converted to JSON and uploaded. The portal generates 20 e-way bills; 1 fails because the distance entered was above the allowed margin. The team corrects that one row, saves it in a new file, and uploads only that record. Result: 21 e-way bills, no duplicates.

## Common upload and validation errors (in plain words)

These describe situations, not specific error codes. Read the actual message the portal shows.

| Situation | Likely cause | Fix |
|---|---|---|
| File not accepted | Old tool version, edited JSON by hand, wrong file type | Re-create the JSON with the latest official tool |
| Document already used | E-way bill already generated for that document | Do not regenerate; find the existing EWB number |
| Invalid GSTIN | Typo, wrong state code, cancelled registration | Verify GSTIN and correct |
| Invalid HSN | Code does not exist or too few digits | Correct from the HSN list |
| Tax mismatch | Wrong tax type or arithmetic | Recalculate |
| Distance not allowed | Above the 10% margin or 4,000 km | Use the PIN-to-PIN figure |
| Document date issue | Future date or too old | Use the correct date; old documents may not be eligible |
| Vehicle format | Spaces, wrong pattern | Use the standard registration format |
| Login/session expired | Long gap between login and upload | Log in again with OTP and upload |

## Reviewing results and failed records

After each upload:

1. Download or note the results: EWB numbers for successful records, error reasons for failures.
2. Match each EWB number back to its invoice in your register.
3. Separate failed records into a new sheet.
4. Do not share any e-way bill with a driver until its own record shows success.

## Printing bulk e-way bills

After a bulk upload, the portal shows the e-way bill number for each successful record, and each bill can be downloaded or printed from the portal's print option. Most dispatch desks do not need paper at all: the driver may carry the e-way bill number or an RFID mapping instead of a printout.

- Share each e-way bill number with its driver or transporter, matched to the invoice.
- Print only where a transporter or customer insists on paper.
- Keep the results list with your dispatch register for the day.

## Correcting and retrying safely

The goal is to retry only what failed and never create a second e-way bill for the same consignment.

- **Remove successful rows** before re-uploading. Upload a fresh file containing only the corrected failures.
- **Never change the document number** just to get past a "duplicate" message. That creates a second e-way bill for the same goods.
- If a record shows as failed but you suspect it was actually generated (for example, the session dropped mid-upload), search the portal for that document before retrying.
- If a wrong e-way bill was generated, cancel it within 24 hours and generate the correct one — see [Cancellation](/eway-bill-cancellation).
- Keep the original and corrected files for your records.

## Common mistakes

- **Editing the JSON file by hand.** Fix the sheet and regenerate the JSON with the tool instead.
- **Re-uploading the whole file after partial errors**, which invites duplicates for records already generated.
- **Using an old version of the bulk tool** after the portal has changed its format.
- **Not reconciling.** Match every e-way bill number generated back to your invoice list the same day.
- **Leaving Part B blank in bulk and forgetting it.** If vehicle details were not in the file, update Part B for each bill before the truck leaves; the e-way bill is not valid for movement without it (except the short-distance case allowed by the rules).

## Security and privacy

Bulk files contain your buyers' GSTINs, addresses and sales values.

- Store files on business devices, not personal chat apps.
- Do not email JSON files to unknown "service providers".
- Limit portal logins to people who need them; use sub-users with limited roles where available.
- Keep the OTP device with a responsible person; multi-factor authentication now applies to all taxpayers.
- Delete old working files on a schedule your business follows.

## Never bypass authentication or use unauthorised automation

Do not use scripts, browser bots or third-party tools that log in to the portal for you by capturing passwords, OTPs or captchas. This can breach the portal's terms, risk your credentials, and expose your data. If you need automated generation, use the official bulk upload or an **authorised API/GSP integration** with its own credentials.

## Where EwayEasy fits

EwayEasy's bulk screen, described at the top of this page, works from invoices saved in EwayEasy and sends each e-way bill as its own request; each is checked like a single bill and counted in your plan only when it is generated. It does not accept Excel or JSON upload files, so for data exported from an ERP, use the official bulk tool or an authorised integration. The free [quantity and tax calculator](/tools/quantity-and-tax-calculator) and [HSN code lookup](/tools/hsn-code-lookup) can help when checking rows in your sheet.

## Official sources

Download the current Bulk Generation Tool and read the instructions on the [official e-way bill portal](https://ewaybillgst.gov.in/) and in the [user documentation](https://docs.ewaybillgst.gov.in/). For API access, follow the procedures published on the official portals.
