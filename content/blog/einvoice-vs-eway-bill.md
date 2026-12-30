---
title: "E-Invoice vs E-Way Bill: The Difference and When You Need Both"
slug: "einvoice-vs-eway-bill"
excerpt: "An e-invoice registers a B2B sale; an e-way bill covers goods on the road. Which one you need, when you need both, and how the e-way bill comes from the IRN."
category: "gst-compliance"
tags: ["e-invoice", "e-way bill", "IRN", "GST compliance"]
publishedAt: "2026-12-20"
updatedAt: "2026-12-30"
verifiedAt: "2026-12-20"
seoTitle: "E-Invoice vs E-Way Bill: Differences and When You Need Both"
metaDescription: "E-invoice vs e-way bill: what each covers, the two tests, when you need both, generating the e-way bill from the IRN, and the mistakes that cause trouble."
imageAlt: "A tax invoice with an IRN and QR code on one side and a truck with an e-way bill on the other"
sources:
  - title: "E-Invoice System (IRP, official portal)"
    url: "https://einvoice1.gst.gov.in/"
  - title: "E-Way Bill System (official portal)"
    url: "https://ewaybillgst.gov.in/"
  - title: "CBIC GST (Acts, Rules and notifications)"
    url: "https://cbic-gst.gov.in/"
faq:
  - q: "Is an e-invoice the same as an e-way bill?"
    a: "No. An e-invoice is a B2B invoice registered on the Invoice Registration Portal, with an IRN and a signed QR code. An e-way bill is the electronic record that goods are moving, generated on the e-way bill system."
  - q: "Can I generate an e-way bill without an e-invoice?"
    a: "Yes, when e-invoicing does not apply to you or to the document, such as a delivery challan. When an IRN exists, generating the e-way bill from it saves typing Part A again."
  - q: "Does every e-invoice need an e-way bill?"
    a: "No. An e-way bill is needed only when goods move and the movement requires one. Services, and goods below the e-way bill threshold, need only the IRN where e-invoicing applies."
  - q: "Which should I cancel first, the e-way bill or the IRN?"
    a: "The e-way bill. The portal does not cancel an IRN while an e-way bill made with it is active. Each can be cancelled only within 24 hours of its own generation."
related: ["who-is-responsible-for-generating-eway-bill", "einvoice-in-eway-easy-app", "eway-bill-part-a-and-part-b-explained"]
---
> **Quick answer:** An e-invoice registers a B2B sale on the Invoice Registration Portal (IRP) and gives it an IRN and a signed QR code. An e-way bill records goods moving on the road. A business covered by e-invoicing that ships goods above the e-way bill threshold needs both, and the e-way bill can be generated from the IRN.

The two names sound alike, and both are filed on official government systems. That is where the likeness ends. One is about the sale document, the other about the truck.

Mixing them up causes real trouble: a vehicle stopped with only an IRN, or an invoice the buyer cannot rely on because it never got one. This article sets out the difference, the two tests, and how to make both from one invoice.

## The difference in one table

An e-invoice is about the sale document; an e-way bill is about goods in transit. They sit on different official systems, are triggered by different tests, and carry different numbers and time limits. The table compares them side by side, so you can see which rule belongs to which document.

| | E-invoice | E-way bill |
| --- | --- | --- |
| **What it covers** | A B2B tax invoice, credit note or debit note | Goods moving from one place to another |
| **Official system** | E-invoice system (IRP), einvoice1.gst.gov.in | E-way bill system, ewaybillgst.gov.in |
| **Who makes it** | The supplier whose turnover crossed the limit | The supplier, the recipient or the transporter |
| **The test** | Aggregate turnover above ₹5 crore in any year from 2017-18, B2B or export supply, entity not exempt | Consignment value above ₹50,000, or a state's own limit within that state, unless an exception applies |
| **Services** | Covered, for B2B services | Not covered: goods only |
| **What you get** | IRN, Ack No., Ack date and a signed QR code | An e-way bill number: 12 digits, or 14 digits from 1 January 2027 under the GSTN advisory |
| **Time to cancel** | Within 24 hours of the IRN | Within 24 hours of generation, unless verified in transit |
| **Expiry** | None. It is the invoice itself | Valid by distance: 1 day per 200 km for normal cargo |
| **Travels with the goods?** | The invoice does, carrying the IRN and QR | Yes, as a copy, the number or mapped to an RFID tag |

**Tip:** the e-invoice test is about your business; the e-way bill test is about each dispatch. Check the first once a year and the second for every truck.

## When you need an e-invoice, an e-way bill, or both

If your turnover crossed the e-invoice limit and the sale is B2B, you need an e-invoice. If goods move and the consignment value is above ₹50,000, or your state's limit for movement within the state, you need an e-way bill. When both tests are met, you need both, for the same invoice.

| Example (illustrative) | E-invoice? | E-way bill? |
| --- | --- | --- |
| A covered Ludhiana fastener maker sells goods worth ₹1,20,000 with GST to a dealer, sent by truck | Yes | Yes, generated from the IRN |
| The same business bills a GST-registered customer for machine repair, with no goods moving | Yes | No |
| A trader with ₹3 crore turnover sends goods worth ₹80,000 with GST to another state | No | Yes |
| A covered business sells goods worth ₹60,000 with GST to a consumer (B2C), delivered by van | No IRN for B2C | Yes, if no exception or higher state limit applies |
| A covered business sends goods to a job worker in another state on a delivery challan | No: a challan is not an invoice | Yes, whatever the value |

Two points trip people up. The e-way bill value includes GST, so ₹45,000 plus 18% GST is ₹53,100 and crosses ₹50,000. And a B2C sale escapes the IRN but not the e-way bill.

To test your own business, use the free [e-invoice applicability checker](/tools/einvoice-applicability-checker). For a single dispatch, the [e-way bill eligibility checker](/tools/eway-bill-eligibility-checker) does the same job.

## Generating the e-way bill from the IRN

When an e-invoice exists, the e-way bill can be generated using the IRN instead of typing Part A again. Part A fills from the e-invoice data, so the GSTINs, document number, value and HSN match the invoice. You still add Part B, the vehicle or transport details, before the goods leave.

- **Same time or later.** Depending on your software, the e-way bill can be made in the same step as the IRN or afterwards from it.
- **E-way bill rules still apply.** Validity runs by distance, Part B can be updated during validity, and extension works as usual.
- **Retyping is where mismatches start.** Typing Part A by hand when the IRN already holds the data invites a wrong digit in the GSTIN or value.
- **Cancel in order.** Cancel the e-way bill first, then the IRN, each within its own 24 hours.

In EwayEasy, on the web or in the Android app, the e-way bill can be made in the same step as the IRN, and it then appears with your other e-way bills. The steps and the plans are in [e-invoice (IRN) in the EwayEasy app](/blog/einvoice-in-eway-easy-app).

## Corrections: why the order matters

Both documents can be cancelled only within 24 hours, and neither can be edited, except the e-way bill's Part B. If an e-way bill was made with the IRN, it must be cancelled first. A cancelled invoice number never gets an IRN again, so the corrected invoice needs a new number and, if goods move, a new e-way bill.

| Problem found | Within 24 hours | After 24 hours |
| --- | --- | --- |
| Wrong vehicle number only | Update Part B of the e-way bill; the IRN is fine | Same: update Part B during validity |
| Wrong buyer GSTIN, value or HSN | Cancel the e-way bill, cancel the IRN, reissue under a new number, generate both again | IRN cannot be cancelled; correct through a credit or debit note and take advice on the e-way bill |
| Sale called off before dispatch | Cancel the e-way bill, then the IRN | Credit note for the invoice; the e-way bill can no longer be cancelled |

**Tip:** review both numbers on the day they are made. Next afternoon may already be too late.

## Mistakes that cause trouble

Most errors come from treating the two documents as one. An IRN does not let goods move, an e-way bill does not make an invoice valid, and each has its own 24-hour window. These are the mistakes that most often lead to refused requests, blocked invoice numbers or detained vehicles.

- **Sending goods with only an IRN.** The e-invoice is not an e-way bill. Without a valid e-way bill where one is required, goods and vehicle can be detained under Section 129.
- **Treating a software-drawn QR as an e-invoice.** Only the QR signed and returned by the IRP counts.
- **Cancelling the IRN first.** The portal keeps the IRN while an e-way bill made with it is active.
- **Reusing a cancelled invoice number.** It can never get an IRN again.
- **Forgetting Part B.** An e-way bill from the IRN still needs vehicle or transport details for movement.
- **Testing the e-way bill limit on taxable value.** The consignment value includes GST.
- **Reporting late.** At ₹10 crore turnover and above, e-invoices must be reported within 30 days of the invoice date, from 1 April 2025, as reported.

## Quick action checklist

1. Run the e-invoice test once: highest turnover from 2017-18 above ₹5 crore, entity not exempt, B2B supplies made.
2. Run the e-way bill test for each dispatch: consignment value with GST above ₹50,000, or your state's limit, and no exception.
3. If both apply, generate the IRN first and the e-way bill from it.
4. Add Part B before the vehicle leaves.
5. If something is wrong, act within 24 hours: cancel the e-way bill first, then the IRN.

**Next step:** for the full e-invoicing rules, from exempt entities to the 30-day limit, read the [e-invoice guide](/einvoice-guide). It also explains how the IRP registers an invoice.

## Official sources

E-invoices are governed by the CGST Rules and notifications on [CBIC GST](https://cbic-gst.gov.in/) and registered on the [e-invoice system](https://einvoice1.gst.gov.in/). E-way bills are generated on the [e-way bill system](https://ewaybillgst.gov.in/). Check the current notifications and advisories before you rely on any limit.
