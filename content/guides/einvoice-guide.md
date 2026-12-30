---
title: "E-Invoice Under GST: IRN, Signed QR and Who Needs It"
slug: "einvoice-guide"
description: "What an e-invoice, IRN and signed QR code are, who must issue e-invoices under GST, how the Invoice Registration Portal works, the 30-day reporting limit, the 24-hour cancellation rule and the e-way bill from the IRN."
publishedAt: "2026-12-20"
updatedAt: "2026-12-30"
verifiedAt: "2026-12-20"
seoTitle: "E-Invoice Under GST: IRN, QR Code, ₹5 Crore Limit, Rules"
metaDescription: "E-invoicing explained: IRN and signed QR, the ₹5 crore turnover test, exempt entities, the 30-day reporting limit, 24-hour cancellation and the e-way bill."
imageAlt: "A GST tax invoice with an IRN and a QR code stamped on it, next to a phone"
sources:
  - title: "E-Invoice System (IRP, official portal)"
    url: "https://einvoice1.gst.gov.in/"
  - title: "GST portal"
    url: "https://www.gst.gov.in/"
  - title: "CBIC GST (Acts, Rules and notifications)"
    url: "https://cbic-gst.gov.in/"
  - title: "Notification No. 04/2026-Central Tax (GST portal PDF)"
    url: "https://tutorial.gst.gov.in/einvoice/files/Notification_No._04_2026.pdf"
  - title: "E-Way Bill System (official portal)"
    url: "https://ewaybillgst.gov.in/"
faq:
  - q: "What is the turnover limit for e-invoicing?"
    a: "Aggregate turnover above ₹5 crore in any financial year from 2017-18, the threshold that has applied since 1 August 2023. Exactly ₹5 crore does not cross it. Turnover is counted across every GSTIN under the same PAN."
  - q: "Do I need an e-invoice for sales to consumers (B2C)?"
    a: "No. E-invoicing covers B2B supplies and exports, not invoices to unregistered consumers. Separately, businesses with aggregate turnover above ₹500 crore are generally required to print a dynamic QR code on B2C invoices."
  - q: "Can I edit an e-invoice after the IRN is generated?"
    a: "No. The IRP has no edit option. Within 24 hours you can cancel the IRN and issue the invoice again under a new number; after that, correct it with a credit note or debit note."
  - q: "Can I reuse an invoice number after cancelling its IRN?"
    a: "No. The portal never gives a cancelled invoice number another IRN. Issue the corrected invoice under a new number."
  - q: "Does an e-invoice replace the e-way bill?"
    a: "No. The e-invoice registers the sale; the e-way bill covers goods on the move. If an e-way bill is required, it can be generated using the IRN, and Part B is added before the goods leave."
related: ["einvoice-api-login", "gst-invoice-rules", "eway-bill-cancellation"]
updateHistory:
  - date: "2026-12-30"
    note: "Added the self-invoices that need an IRN from 1 January 2027 (Notification 04/2026-Central Tax)."
  - date: "2026-12-20"
    note: "First published, with the ₹5 crore test, the 30-day reporting limit, the 24-hour cancellation rule and the e-way bill from the IRN."
---
> **Quick answer:** An e-invoice is a B2B tax invoice, credit note or debit note reported to the government's Invoice Registration Portal (IRP). The IRP returns an Invoice Reference Number (IRN) and a signed QR code. E-invoicing applies if your aggregate turnover exceeded ₹5 crore in any financial year from 2017-18, unless your type of business is exempt.

An e-invoice is not a PDF you email to a buyer. It is your normal invoice, registered on a government system that stamps it with a unique number and a signed QR code. Where e-invoicing applies, an invoice without that stamp is generally not a valid tax invoice.

EwayEasy is independent software, not a government site or an IRP. Confirm the latest notifications on the official portals before you act.

## What an e-invoice, IRN and signed QR code are

An e-invoice is a B2B invoice, credit note or debit note that has been reported to the Invoice Registration Portal (IRP) and registered there. The IRP checks it, gives it a unique Invoice Reference Number (IRN) and returns a digitally signed QR code. The invoice carrying that IRN and QR is the valid tax invoice.

| Term | What it is | Where you see it |
| --- | --- | --- |
| **E-invoice** | Your B2B invoice, credit note or debit note, reported to the IRP in the government's standard format | Your billing software and the IRP |
| **IRN** | The unique reference the IRP gives one document number of one GSTIN | Printed on the invoice |
| **Ack No. and Ack date** | The IRP's acknowledgement number and time for that registration | Printed on the invoice |
| **Signed QR code** | A code with the key invoice details and the IRN, digitally signed by the IRP | Printed on the invoice; anyone can scan it to check |

You still make the invoice yourself. The IRP runs its checks on the format and the data, but it cannot know whether the HSN or the tax rate suits your goods. That part stays your job.

**Tip:** a QR code that your billing software draws on its own is not a signed QR. Only the QR returned by the IRP counts for an e-invoice.

## Who must issue e-invoices

E-invoicing applies to a GST-registered business whose aggregate annual turnover exceeded ₹5 crore in any financial year from 2017-18 onwards, the threshold in force since 1 August 2023. It covers B2B supplies and exports, not sales to consumers. Some types of business are exempt whatever their turnover.

The test has three parts. All three must point the same way:

1. **Turnover:** your highest aggregate turnover in any financial year from 2017-18 is above ₹5 crore. Exactly ₹5 crore does not cross it. Add up every GSTIN under the same PAN across India.
2. **Entity type:** you are not in an exempt category. Generally exempt are SEZ units (not SEZ developers), insurers, banking companies, financial institutions including NBFCs, goods transport agencies, passenger transport service providers, suppliers of admission to films in multiplex screens, government departments and local authorities.
3. **Supply type:** you make B2B supplies (including supplies to SEZs) or exports. B2C invoices to consumers are not e-invoices.

Three decision rules settle most cases:

- **If** your turnover exceeded ₹5 crore in a financial year, **then** e-invoicing generally applies from the following financial year. Confirm the start date in the notification for your case.
- **If** your turnover later falls below ₹5 crore, **then** e-invoicing generally continues, because the test is "any year" from 2017-18.
- **If** you sell only to consumers, **then** you need no IRN. Above ₹500 crore turnover, B2C invoices generally need a dynamic QR code, which is a separate rule.

**New from 1 January 2027:** Notification No. 04/2026-Central Tax adds two kinds of self-invoice for businesses already covered. They are reverse-charge purchases from unregistered persons, and import of services. The turnover test does not change. EwayEasy makes e-invoices for sales only, so ask your accountant how you will report these.

For a first answer with your own figures, use the free [e-invoice applicability checker](/tools/einvoice-applicability-checker).

### Example (illustrative): two GSTINs, one PAN

A Coimbatore pump maker's Tamil Nadu GSTIN (`33ABCDE1234F1Z5`) sold ₹3.6 crore in 2025-26, and its Karnataka GSTIN under the same PAN sold ₹1.7 crore.

Neither GSTIN crosses ₹5 crore alone. At PAN level the total is ₹5.3 crore, so e-invoicing is likely to apply to both GSTINs' B2B invoices from the next year.

## How an e-invoice is generated through the IRP

You prepare the invoice in your own software, which sends its details to the IRP in the government's standard format. The IRP validates them, registers the document and sends back the IRN, the acknowledgement number and date, and a signed QR code. You print these on the invoice before giving it to the buyer.

1. **Make the invoice** with the buyer's GSTIN, the HSN codes, values and tax.
2. **Send it to the IRP.** Software usually does this through a GST Suvidha Provider (GSP). Large ERPs can connect directly.
3. **The IRP checks it.** If a check fails, it refuses the document with an error and registers nothing.
4. **The IRP registers it** and returns the IRN, Ack No., Ack date and signed QR code.
5. **Print and share.** The IRN and QR go on the invoice the buyer receives.
6. **The data moves on** to the GST system for your returns, and to the e-way bill system when an e-way bill is made from the IRN.

Software reports for your GSTIN through an API login that you create on the e-invoice portal. An e-way bill API login made through a GSP can usually make e-invoices through the same GSP, so you may not need a new one. The details are in [E-invoice API login](/einvoice-api-login).

**One number, one IRN.** The IRP gives one IRN per document number, per GSTIN and document type. If a number already has an IRN, the portal will not register it again, even through different software.

## The 30-day reporting limit

Taxpayers with aggregate turnover of ₹10 crore or more must report e-invoices to the IRP within 30 days of the invoice date. This applies from 1 April 2025, as reported in the GSTN advisory, and the IRP may refuse a late invoice. Below ₹10 crore the limit does not apply, but prompt reporting is still the safe habit.

The 30 days count from the date printed on the document, not from the dispatch date. Invoices that wait for a manager's sign-off are the usual cause of a missed deadline.

- **Report when the invoice is final,** not in a month-end batch.
- **Watch old drafts.** An invoice dated 1 March and reported on 5 April is outside the 30 days.

## Cancelling an e-invoice: the 24-hour rule

An e-invoice can be cancelled on the IRP only within 24 hours of its IRN. If an e-way bill was made with that IRN, cancel the e-way bill first. A cancelled invoice number can never get an IRN again, so issue the corrected invoice under a new number, or use a credit note after 24 hours.

There is no edit option on the IRP. A registered e-invoice is either kept or cancelled as a whole.

| Situation | What to do |
| --- | --- |
| Wrong details found within 24 hours, no e-way bill made | Cancel the IRN, issue the corrected invoice under a new number, then generate its IRN |
| An e-way bill was made with the IRN | Cancel the e-way bill first, within its own 24 hours, then cancel the IRN |
| More than 24 hours since the IRN | No cancellation on the IRP. Issue a credit note or debit note and e-invoice that |
| Trying the cancelled number again | Refused. That number cannot get a new IRN |

The e-way bill has its own cancellation rules, including the bar once it is verified in transit. See [how to cancel an e-way bill](/eway-bill-cancellation).

## E-way bill from the IRN

When goods move, the e-way bill can be generated using the IRN instead of typing Part A again. Part A fills from the e-invoice data, so the GSTINs, document number, value and HSN match the invoice. You still need Part B, the vehicle or transport details, before the goods leave.

- **The e-invoice does not replace the e-way bill.** The e-way bill rules still decide whether one is needed: the ₹50,000 consignment value, state limits for movement within a state, and the exceptions.
- **Not every e-invoice needs an e-way bill.** Services, and goods below the threshold, need only the IRN.
- **Validity and Part B work as usual,** and the e-way bill is cancelled before the IRN.

## Common mistakes

Most e-invoice problems come from the wrong turnover test, late reporting and trying to fix a registered invoice. The list below covers the mistakes that cause refusals at the IRP, blocked invoice numbers, and invoices that a buyer cannot rely on for input tax credit.

- **Looking only at this year's turnover.** The test uses the highest year from 2017-18.
- **Counting one GSTIN.** Aggregate turnover covers every GSTIN under the same PAN.
- **Leaving out credit notes and debit notes.** For covered supplies, they need an IRN too.
- **Assuming an SEZ developer is exempt.** The exemption is for SEZ units.
- **Reusing a cancelled invoice number.** The portal refuses it for good.
- **Using an API login made for other software.** An API user works only with the GSP it was made for.
- **Issuing the invoice without an IRN.** Where e-invoicing applies, the buyer's input tax credit is at risk.

## Where EwayEasy fits

EwayEasy generates e-invoices, on the web and in the Android app, for saved B2B tax invoices, credit notes and debit notes. It files them on the IRP through an authorised GSP, using your own API login. The IRN, Ack No., Ack date and signed QR print on the invoice PDF.

It is an independent app, not an IRP or a government portal, and you stay responsible for the details you file. Steps and plans are on the [e-invoice generation page](/einvoice-generation).

## Quick action checklist

1. Find your highest aggregate turnover in any financial year from 2017-18, adding every GSTIN under your PAN.
2. Check your entity type against the exempt list, and list what you sell: B2B, exports, B2C.
3. If e-invoicing applies, choose your route: billing software that works through a GSP, or an ERP integration.
4. Create or confirm the API login for that route on the e-invoice portal.
5. Report each invoice when it is final, and check every IRN within 24 hours while you can still cancel.

**Next step:** not sure whether you are covered? The free [e-invoice applicability checker](/tools/einvoice-applicability-checker) gives a first answer from your turnover, entity type and supplies, which you can then confirm against the notification.

## Official sources

Check the current rules and advisories on the [e-invoice portal](https://einvoice1.gst.gov.in/), the [GST portal](https://www.gst.gov.in/) and [CBIC GST](https://cbic-gst.gov.in/). For e-way bills made from an IRN, see the [e-way bill portal](https://ewaybillgst.gov.in/).
