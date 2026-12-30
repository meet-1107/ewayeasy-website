---
title: "How to Cancel an E-Invoice (IRN): 24-Hour Limit and Mistakes"
slug: "einvoice-cancellation"
excerpt: "An e-invoice can be cancelled on the IRP within 24 hours, never in part and not while its e-way bill is active. What to do before and after the limit."
category: "gst-compliance"
tags: ["e-invoice cancellation", "IRN", "credit note", "GSTR-1", "e-way bill"]
publishedAt: "2026-12-30"
updatedAt: "2026-12-30"
verifiedAt: "2026-12-30"
seoTitle: "How to Cancel an E-Invoice (IRN) Within 24 Hours"
metaDescription: "Cancel an e-invoice on the IRP within 24 hours, after its e-way bill. No edits, no partial cancel, no reuse of the number. What to do after the limit."
imageAlt: "A worried business owner beside a sales invoice screen and the words Cancel E-Invoice, 24-hour limit"
sources:
  - title: "GST e-Invoice FAQs (official e-invoice portal)"
    url: "https://einvoice.gst.gov.in/faqs"
  - title: "Section 34, CGST Act: credit and debit notes (CBIC)"
    url: "https://taxinformation.cbic.gov.in/content/html/tax_repository/gst/acts/2017_CGST_act/active/chapter7/section34_v1.00.html"
  - title: "Cancel IRN: official API documentation (NIC)"
    url: "https://einv-apisandbox.nic.in/version1.03/cancel-irn.html"
  - title: "GST portal"
    url: "https://www.gst.gov.in/"
faq:
  - q: "Can I cancel an e-invoice after 24 hours?"
    a: "Not on the IRP. After 24 hours you correct the sale with a credit note or debit note, or change the reported details while filing GSTR-1. Which one fits depends on the mistake, so confirm it with your accountant."
  - q: "Can I edit an e-invoice instead of cancelling it?"
    a: "No. The IRP has no edit option. Within 24 hours you cancel the whole e-invoice and issue a new invoice under a new number."
  - q: "Can I use the same invoice number again after cancelling the IRN?"
    a: "No. The IRP rejects a number that already had an IRN, even if you cancelled it a minute ago. Use the next number in your series and keep the cancelled one in your records."
  - q: "Why does the portal refuse to cancel my IRN?"
    a: "The usual reasons are that 24 hours have passed or that an e-way bill made for the invoice is still active. Cancel the e-way bill first, then the IRN. If an officer has verified the e-way bill on the road, neither can be cancelled."
  - q: "Can I cancel only one item of an e-invoice?"
    a: "No. An e-invoice is cancelled as a whole. For one returned or wrong item, keep the invoice and issue a credit note for that item."
  - q: "Do I have to tell the buyer?"
    a: "Yes, do it yourself. The IRP does not send invoices to buyers, so the buyer may still hold a PDF that looks valid. Send the new invoice and ask them to discard the old one."
related: ["einvoice-vs-gst-invoice", "irn-and-einvoice-qr-code", "einvoice-in-eway-easy-app"]
---
> **Quick answer:** You can cancel an e-invoice on the Invoice Registration Portal (IRP) only within 24 hours of reporting it, and only after its active e-way bill is cancelled. The whole invoice goes, never one line, and its number can't be used again. After 24 hours, correct the sale with a credit or debit note.

Most people search for this with a wrong invoice open in front of them. So start with the clock, then with the e-way bill, and only then with the mistake itself.

## Decision table: what to do with your mistake

The right step depends on two things: how many hours have passed since the IRN was made, and whether an e-way bill exists for the invoice. Within 24 hours you can cancel and start again. After that the e-invoice stays, and you correct the sale with a note or in your return.

| Your situation | Within 24 hours | After 24 hours |
| --- | --- | --- |
| Wrong buyer GSTIN | Cancel, issue a new invoice with a new number | Ask your accountant: a change in GSTR-1, or a credit note and a new invoice |
| Rate or quantity too high | Cancel and reissue | Credit note for the difference |
| Rate or quantity too low | Cancel and reissue | Debit note for the difference |
| Order called off before dispatch | Cancel | Ask your accountant how to report it; see below |
| Goods came back | Keep the invoice, issue a credit note | The same |
| One item wrong out of five | Cancel the whole invoice and reissue, or a note for that item | A note for that item |
| Same sale invoiced twice | Cancel the second one | Credit note for the second one |
| Only the vehicle number is wrong | Don't cancel. Update Part B of the e-way bill | The same, while the e-way bill is valid |

**Tip:** if the goods have already left with the right quantity and value, a small spelling mistake in an address is rarely worth a cancellation. A wrong GSTIN, value or tax is.

## How to cancel an IRN, step by step

You cancel an IRN in the same software or portal that made it. First cancel the e-way bill if there is one. Then open the invoice, choose cancel, pick a reason and confirm. The IRP marks the IRN as cancelled, and your GSTR-1 data is updated with that status.

1. **Check the time.** The 24 hours run from the moment the IRP registered the invoice. The Ack date on the invoice shows it.
2. **Cancel the e-way bill,** if one was made. It has its own 24 hours, explained in [how to cancel an e-way bill](/eway-bill-cancellation).
3. **Cancel the IRN.** The official reasons are duplicate, data entry mistake, order cancelled and others.
4. **Check the status.** Search the IRN on the portal and see that it says cancelled.
5. **Issue the correct invoice** under the next number, and report that one.
6. **Inform the buyer** and replace the PDF you sent.

**In EwayEasy:** open the saved invoice and cancel the e-invoice there within the 24 hours, on the web or in the Android app. If you made an e-way bill for it, cancel that first. The screens are shown in [e-invoice in the EwayEasy app](/blog/einvoice-in-eway-easy-app).

## When the IRP refuses the cancellation

The IRP refuses a cancellation in two main cases: more than 24 hours have passed, or the e-way bill for the invoice is active. It also refuses when an officer has verified that e-way bill while the goods were moving. There is no request form or late fee that opens the window again.

- **Active e-way bill:** cancel it, then try the IRN again.
- **E-way bill verified on the road:** the invoice stands. Correct it with a note.
- **Time over by a few minutes:** the invoice stands. Don't make a second invoice for the same goods and hope the first one disappears.

**Tip:** make the check a daily habit. Go through the day's IRNs before you close the shop, while each of them can still be cancelled.

## Why the number is gone for good

An IRN belongs to one combination: your GSTIN, the document type, the document number and the financial year. Once that combination has had an IRN, the IRP rejects it, even inside the 24 hours. So the corrected invoice needs a new number, and the old one stays in your records as cancelled.

**Example (illustrative):** a Ludhiana hosiery maker reports invoice LH/26-27/0218 at 11:10 a.m. for ₹84,000. At 4 p.m. the office notices the wrong buyer GSTIN.

- They cancel the e-way bill, then the IRN of 0218, with "data entry mistake" as the reason.
- They issue LH/26-27/0219 to the right buyer and report it.
- In the register, 0218 stays with the note "cancelled, replaced by 0219".

The gap is fine. GSTR-1 has a table for documents issued, where cancelled numbers are counted. What isn't fine is deleting 0218 and giving the number to another buyer. The rules for the series are in [GST invoice rules](/gst-invoice-rules).

## After 24 hours: credit note or debit note

After 24 hours the e-invoice can't be cancelled, so you change its effect with a new document under Section 34. A credit note lowers the value or tax of an invoice, or records returned goods. A debit note raises it. For covered suppliers, both need their own IRN when the buyer is registered.

- **If** you charged too much or goods came back, **then** issue a credit note.
- **If** you charged too little, **then** issue a debit note.
- **If** you gave a discount later without changing the tax, **then** it is a commercial credit note, which is not reported to the IRP.

A credit note has a deadline too. Declare it in a return by 30 November after the financial year of the sale, or by the date of your annual return, whichever comes first.

You can reduce your own tax with it only if the registered buyer has reversed the credit they took. Agree on the note with the buyer before you file.

**Example (illustrative):** 100 fans were invoiced at ₹1,250 instead of ₹1,200. The difference is ₹5,000. With GST at 18% as a sample rate, the credit note is for ₹5,000 plus ₹900 tax, ₹5,900 in total.

## What happens in GSTR-1

E-invoice data flows into GSTR-1 by itself, and a cancelled IRN is shown there as cancelled. The auto-filled data is a help, not a filing. You stay responsible for checking it against your own register before you file, and for removing documents that were cancelled in that period.

Changes that the IRP does not allow can be made in GSTR-1 while filing, or later through its amendment tables. The portal flags changed e-invoice details to the tax officer, so keep a written reason for every change.

If a sale never took place and the 24 hours are over, ask your accountant before you file. The right treatment depends on whether the invoice was handed to the buyer.

## Quick action checklist

1. Look at the Ack date and work out how much of the 24 hours is left.
2. Cancel the e-way bill first, then the IRN.
3. Issue the corrected invoice under a new number and report it.
4. Note the cancelled number and the reason in your register.
5. After 24 hours, use a credit or debit note and check GSTR-1.

**Next step:** most cancellations start with a typing mistake in the GSTIN. Test it with the free [GSTIN validator](/tools/gstin-validator) before you report the invoice, or let the buyer's details fill in from the GSTIN when you [generate the e-invoice](/einvoice-generation).

## Official sources

The cancellation rules are in the [GST e-invoice FAQs](https://einvoice.gst.gov.in/faqs) and the [official API documentation for cancelling an IRN](https://einv-apisandbox.nic.in/version1.03/cancel-irn.html). Credit and debit notes are governed by [Section 34 of the CGST Act](https://taxinformation.cbic.gov.in/content/html/tax_repository/gst/acts/2017_CGST_act/active/chapter7/section34_v1.00.html). Check the current text before you rely on a deadline.
