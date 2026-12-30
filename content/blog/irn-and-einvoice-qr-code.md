---
title: "What Is IRN in GST? Verify an E-Invoice and Its QR Code"
slug: "irn-and-einvoice-qr-code"
excerpt: "An IRN is the 64-character reference the IRP gives a B2B invoice. What the signed QR code holds, how to verify both, and what a wrong one means."
category: "gst-compliance"
tags: ["IRN", "e-invoice QR code", "verify e-invoice", "input tax credit", "GST compliance"]
publishedAt: "2026-12-30"
updatedAt: "2026-12-30"
verifiedAt: "2026-12-30"
seoTitle: "What Is IRN in GST? Verify an E-Invoice and QR Code"
metaDescription: "IRN means Invoice Reference Number, a 64-character code from the IRP. See what the signed QR code contains and three official ways to verify an e-invoice."
imageAlt: "Sample e-invoice PDF with the QR code, IRN and Ack No. printed above the buyer’s details"
sources:
  - title: "Verify B2B e-Invoice (official e-invoice portal)"
    url: "https://einvoice.gst.gov.in/verify-b2b-einvoice"
  - title: "GST e-Invoice FAQs (official e-invoice portal)"
    url: "https://einvoice.gst.gov.in/faqs"
  - title: "E-Invoice System (NIC-IRP): search and QR code app"
    url: "https://einvoice1.gst.gov.in/"
  - title: "Rule 46, CGST Rules (CBIC)"
    url: "https://taxinformation.cbic.gov.in/content/html/tax_repository/gst/rules/cgst_rules/active/chapter6/rule46_v1.00.html"
faq:
  - q: "What is the full form of IRN in GST?"
    a: "Invoice Reference Number. It is a unique 64-character code that the Invoice Registration Portal gives to a B2B invoice, credit note or debit note when it registers the document."
  - q: "How can I check whether an IRN is genuine?"
    a: "Search it on the official page Verify B2B e-Invoice at einvoice.gst.gov.in, or scan the QR code with an official GST app. The result shows whether the IRN exists and its status. Then compare the data with the printed invoice."
  - q: "Is an IRN the same as the invoice number?"
    a: "No. The invoice number comes from the seller's own series and has up to 16 characters. The IRN comes from the IRP, has 64 characters and is built from the seller's GSTIN, the document number, the document type and the financial year."
  - q: "Must the IRN be printed on the invoice?"
    a: "The QR code with the IRN inside it must be printed. Printing the IRN as text is optional, but most software prints it because it is useful when a QR code doesn't scan."
  - q: "Can I scan an e-invoice QR code with a normal camera app?"
    a: "A normal scanner shows a long coded text, because the data is digitally signed. Use an official GST app that reads the code and checks the signature."
  - q: "Can I pay an invoice by scanning the e-invoice QR code?"
    a: "No. The signed QR code holds invoice details, not a UPI address. If the seller wants payment by QR, it is a separate code and should be marked as such."
related: ["einvoice-vs-gst-invoice", "einvoice-cancellation", "invoice-vs-bill-vs-receipt"]
---
> **Quick answer:** IRN stands for Invoice Reference Number. It is a 64-character code that an Invoice Registration Portal (IRP) gives a B2B invoice when it registers it, together with a signed QR code. To verify an e-invoice, search the IRN on einvoice.gst.gov.in or scan the QR code with an official GST app, then compare the result with the paper.

A long code and a black square look official on any bill. Anyone can print them. What counts is whether the IRP knows the number and whether its data matches the invoice in your hand.

## What an IRN is

An IRN is the reference of one registered document. It is built from four things: the supplier's GSTIN, the document number, the type of document and the financial year. Because of that, the same invoice can't get a second IRN, and no other invoice in the country can have the same one.

You will see up to three items on the invoice, and they are easy to mix up:

| Item | Who gives it | What it looks like |
| --- | --- | --- |
| **Invoice number** | The seller | Up to 16 characters, such as `RJ/26-27/0412` |
| **IRN** | The IRP | 64 letters and digits |
| **Ack No. and date** | The IRP | A 15-digit number with date and time |

Only the QR code with the IRN inside is a required field under Rule 46. The IRN as text and the Ack No. are printed for convenience. Which businesses need them at all is explained in [e-invoice vs GST invoice](/blog/einvoice-vs-gst-invoice).

## What the signed QR code contains

The QR code on an e-invoice holds nine details of the invoice, signed digitally by the IRP. It does not hold the full item list. The signature is the important part: if someone changes a single value and draws a new code, the check in an official app fails.

These are the nine details:

1. GSTIN of the supplier
2. GSTIN of the recipient
3. Invoice number given by the supplier
4. Date of the invoice
5. Invoice value, with tax
6. Number of line items
7. HSN code of the main item, the line with the highest taxable value
8. The IRN
9. Date on which the IRN was generated

**Tip:** the code shows only one HSN and only the total. If a bill has ten items, check the rates and quantities on the paper yourself. The QR code can't tell you that item seven is wrong.

## Three official ways to verify an e-invoice

You can verify an e-invoice on the official e-invoice website by IRN, by QR code or by uploading the signed file, or with the government's own mobile apps. All of them ask the same two questions: does the IRP know this document, and is it still active? Use whichever fits what you have in hand.

| You have | Use | Good to know |
| --- | --- | --- |
| The IRN, or the invoice details | [Verify B2B e-Invoice](https://einvoice.gst.gov.in/verify-b2b-einvoice) on einvoice.gst.gov.in | Search by IRN, or by supplier GSTIN, year, document type and number |
| A printed invoice and a phone | GSTN's e-Services app | Scans the QR code and shows the live status of the IRN |
| The signed JSON file, or a phone with the NIC app | The NIC portal, einvoice1.gst.gov.in | **Verify Signed Invoice** under Search, and the **Verify QR Code App** under Help. Both ask for an OTP on your mobile |

The first page asked for no login when we opened it in December 2026. It shows the IRN, its status, the portal that registered it and the date and time. It covers IRNs made on or after 1 April 2021.

**Then compare.** A live IRN alone proves only that some invoice exists. Check these four against the paper:

- your own GSTIN as the buyer
- the invoice number and date
- the invoice value
- the status, which must not say cancelled

**Tip:** download the apps only through the links on the official portals. Search results for "GST QR scanner" also show apps that have nothing to do with GSTN.

## What a wrong or missing IRN means for the buyer

If the supplier is covered by e-invoicing and the invoice has no valid IRN, the rules don't treat the document as an invoice. Your input tax credit on it is at risk, even if you have paid the bill. If the supplier isn't covered, a missing IRN means nothing, and the bill is judged like any other GST invoice.

| What you find | What it can mean | What to do |
| --- | --- | --- |
| No QR code, supplier is covered | The invoice was never reported | Ask for the registered invoice before you pay |
| IRN not found | A typing mistake, or an invented number | Search by GSTIN and invoice number, then ask the supplier |
| Status is cancelled | The supplier cancelled it within 24 hours | Ask for the replacement invoice |
| IRN is live, but the value or GSTIN differs | The paper was changed after registration | Don't book it. Ask for a correct one |
| QR code doesn't scan | A poor print, or an unsigned code | Search by IRN instead |

**Example (illustrative):** a Nashik hardware dealer gets a bill for ₹2,36,000. The QR code shows ₹2,06,000. The supplier had corrected the PDF by hand after reporting it. The dealer returns the bill, and the supplier issues a debit note for the ₹30,000 difference with its own IRN.

To find out whether a supplier is covered, use the search for the e-invoice status of a taxpayer on the NIC portal. Also look at GSTR-2B, where invoices from e-invoicing show the source and the IRN. A blank there is a reason to ask, not proof, because the entry changes when the supplier edits it in GSTR-1.

## E-invoice QR code and payment QR code

These are two different codes. The signed QR code on a B2B e-invoice comes from the IRP and proves registration. The dynamic QR code on a B2C bill comes from the seller and lets a consumer pay. One can't replace the other, and scanning the first one will never open a payment.

| | E-invoice QR code | B2C dynamic QR code |
| --- | --- | --- |
| **On which bills** | B2B invoices, exports, credit and debit notes | Sales to consumers |
| **Who needs it** | Suppliers covered by e-invoicing | Sellers with turnover above ₹500 crore |
| **Who makes it** | The IRP | The seller |
| **Purpose** | Verify the invoice | Pay the bill |
| **What it holds** | Nine invoice details and a signature | Payment details such as a UPI ID |

A third kind is common in small shops: a plain UPI code for payment, printed on the bill by choice. It has no meaning in GST. If a bill carries more than one code, each should be marked clearly so that nobody scans the wrong one.

## Where the IRN comes from in your software

You never create an IRN yourself. Your software sends the invoice to the IRP, and the IRP sends back the IRN, the Ack No. and the signed QR code. In EwayEasy you save the invoice and press **Generate e-invoice**. All three then print on the PDF, on the web and in the Android app.

EwayEasy does not verify invoices you receive, and it does not make B2C dynamic QR codes. For received invoices, use the official pages above. What you need for your own is on the [e-invoice generation page](/einvoice-generation), and the full rules are in the [e-invoice guide](/einvoice-guide).

## Quick action checklist

1. Ask each new supplier whether e-invoicing applies to them.
2. For covered suppliers, look for the QR code on every B2B invoice.
3. Scan it or search the IRN on the official site.
4. Compare GSTIN, number, date, value and status with the paper.
5. Clear up a mismatch before you pay or claim credit.

**Next step:** a wrong buyer GSTIN is the mistake that costs you the credit. Check yours and your supplier's with the free [GSTIN validator](/tools/gstin-validator) when you open a new account.

## Official sources

The verification steps are from the official pages [Verify B2B e-Invoice](https://einvoice.gst.gov.in/verify-b2b-einvoice) and the [NIC e-invoice system](https://einvoice1.gst.gov.in/). The contents of the QR code are in the [GST e-invoice FAQs](https://einvoice.gst.gov.in/faqs), and the rule for printing it is in [Rule 46](https://taxinformation.cbic.gov.in/content/html/tax_repository/gst/rules/cgst_rules/active/chapter6/rule46_v1.00.html). Portals change their menus, so names may differ by the time you read this.
