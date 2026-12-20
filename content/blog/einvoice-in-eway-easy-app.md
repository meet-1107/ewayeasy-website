---
title: "E-Invoice (IRN) Is Now in the E-Way Easy App"
slug: "einvoice-in-eway-easy-app"
excerpt: "The E-Way Easy Android app now generates e-invoices for B2B invoices, credit notes and debit notes, with the e-way bill in the same step if you need it."
category: "product-updates"
tags: ["E-Way Easy", "e-invoice", "IRN", "app update"]
publishedAt: "2026-12-20"
updatedAt: "2026-12-20"
verifiedAt: "2026-12-20"
seoTitle: "E-Invoice (IRN) Now in the E-Way Easy Android App"
metaDescription: "Generate the IRN and signed QR for B2B invoices, credit and debit notes in the E-Way Easy Android app. 5 credits, or 10 with the e-way bill in one step."
imageAlt: "A phone showing a B2B tax invoice with its IRN, acknowledgement number and signed QR code"
sources:
  - title: "E-Invoice System (IRP, official portal)"
    url: "https://einvoice1.gst.gov.in/"
  - title: "E-Way Bill System (official portal)"
    url: "https://ewaybillgst.gov.in/"
  - title: "GST portal"
    url: "https://www.gst.gov.in/"
faq:
  - q: "Can I make e-invoices in the E-Way Easy web app?"
    a: "No. E-invoices are generated in the Android app. The web app uses the same account and invoices, so an invoice saved on the web can get its IRN from the Android app."
  - q: "Does E-Way Easy generate the IRN itself?"
    a: "No. The IRN comes from the official e-invoice system (IRP). E-Way Easy sends your invoice there through an authorised GSP, using your own API login, and shows what the IRP returns."
  - q: "What happens if I tap Generate e-invoice twice?"
    a: "You get the same IRN back and are not charged again. The portal allows one IRN per document number, per GSTIN and document type."
  - q: "Can I make an e-invoice for a credit note or debit note?"
    a: "Yes. B2B tax invoices, credit notes and debit notes to GST-registered buyers can all get an IRN in the app. The buyer's GSTIN is required."
related: ["einvoice-vs-eway-bill", "how-eway-easy-simplifies-eway-bill-workflow"]
---
> **Quick answer:** In the E-Way Easy Android app, turn e-invoice on for your GSTIN, open a saved B2B tax invoice, credit note or debit note, and tap **Generate e-invoice**. The IRN, Ack No., Ack date and signed QR come back from the official IRP and print on the invoice PDF. It costs 5 credits, or 10 with the e-way bill in the same step.

If your business is covered by e-invoicing, each B2B invoice needs an IRN before it is a valid tax invoice. Until now that meant a second system next to E-Way Easy. The Android app now does it from the invoice you already saved.

E-invoice is live in the latest version of the app on Google Play. The web app at ewayeasy.in does not make e-invoices.

> **Note:** E-Way Easy is independent. It is not an IRP or a government portal and is not affiliated with GSTN or NIC. E-invoices are filed on the official e-invoice system (einvoice1.gst.gov.in) through an authorised GST Suvidha Provider (GSP), using your own API login.

## What the e-invoice feature does

The app sends a saved B2B tax invoice, credit note or debit note to the official e-invoice system (IRP) through an authorised GSP, using your own API login. The IRP returns the IRN, Ack No., Ack date and a signed QR code. The app shows them on the invoice and prints them on the invoice PDF.

- **Documents covered:** B2B tax invoices, credit notes and debit notes to GST-registered buyers. The buyer's GSTIN is required.
- **Checked before sending:** the app checks the invoice for details the portal would refuse, so problems show up before anything is filed.
- **Additional charges:** freight and similar charges go on the e-invoice as items with their SAC code. If a SAC code is missing, the app asks for it.
- **E-way bill in the same step (optional):** tick it when the goods move. The e-way bill then appears in the app's e-way bills like any other.
- **One IRN per number:** if the invoice number already has an IRN on the portal, made outside the app, the app says so and does not charge. That invoice needs a new number.

Sales to consumers (B2C) do not need an IRN, so they stay ordinary invoices.

## How to turn it on

Setup is a one-time step per GSTIN. Update the app from Google Play, open the E-invoice tab and turn e-invoice on for the GSTIN, but only if that business is covered. Your e-way bill API login made for our GSP usually works for e-invoices, so most users add nothing new.

1. **Update E-Way Easy** to the latest version from Google Play.
2. **Check that e-invoicing applies.** The free [e-invoice applicability checker](/tools/einvoice-applicability-checker) gives a first answer; confirm it against the notification.
3. **Open the E-invoice tab** and turn e-invoice on for that GSTIN.
4. **Let the app check your API login.** It tries your e-way bill API login once with the e-invoice portal and asks for a separate e-invoice API login only if the portal refuses it.

Have more than one GSTIN? Each one is switched on separately, so turn it on only where e-invoicing applies.

## How to generate an e-invoice

Open a saved B2B tax invoice, credit note or debit note and tap Generate e-invoice. The app checks the details first and asks for anything missing, such as a SAC code for freight. Choose whether to make the e-way bill in the same step, confirm, and the IRN comes back from the portal.

1. **Save the invoice** as usual, with the buyer's GSTIN.
2. **Tap Generate e-invoice** on the saved invoice, credit note or debit note.
3. **Fix anything the app flags.** If the invoice has additional charges such as freight, enter their SAC code when asked.
4. **Choose e-invoice only, or e-invoice with the e-way bill.**
5. **Confirm.** The invoice now shows the IRN, Ack No., Ack date and the signed QR code.
6. **Share or print the PDF.** The IRN, acknowledgement details and QR are printed on it.

### Example (illustrative)

A Rajkot hardware manufacturer (GSTIN `24ABCDE1234F1Z5`) saves a tax invoice for a dealer in Ahmedabad, with a freight charge added at the bottom. On **Generate e-invoice**, the app asks for the freight charge's SAC code, which the accounts clerk enters.

The goods leave the same afternoon, so the clerk ticks the e-way bill as well. The IRN and the e-way bill come back together for 10 credits, and the e-way bill appears in the app's e-way bill list.

## What it costs

E-invoices use the same wallet as e-way bills, where 1 credit is ₹1. An IRN costs 5 credits, an IRN with its e-way bill in one step 5 + 5 = 10, and cancelling an IRN 5. Credits are taken only for what the portal actually made, and refunded automatically if it refuses.

| Action | Credits |
| --- | --- |
| E-invoice (IRN) | 5 |
| E-invoice with its e-way bill, in one step | 5 + 5 = 10 |
| Cancel an e-invoice | 5 |
| The portal refuses the request | 0, refunded automatically |
| Generate again for the same invoice | 0, the same IRN comes back |
| The number already has an IRN made outside the app | 0, the app tells you |

If the IRN is made but the portal refuses the e-way bill in the same step, you pay only the 5 credits for the IRN.

## Cancelling an e-invoice

You can cancel an e-invoice from the app within 24 hours of the IRN, the portal's limit. If an e-way bill was made with the IRN, cancel the e-way bill first. A cancelled invoice number can never get an IRN again, so issue the invoice under a new number, or use a credit note after 24 hours.

- **Cost:** 5 credits, refunded automatically if the portal refuses the cancellation.
- **Order:** e-way bill first, then the e-invoice.
- **After 24 hours:** the portal does not cancel the IRN. Correct the sale with a credit note, which can get its own IRN.
- **Check the same day.** An error found at the next afternoon's review may already be past the 24 hours.

The full rules, including the 30-day reporting limit for larger businesses, are in the [e-invoice guide](/einvoice-guide).

## The API login: most users need nothing new

E-invoices are filed with your own API login, just like e-way bills. A GSTIN's e-way bill API login made for our GSP, Chartered Information Systems Private Limited, is used for e-invoices too. The app checks it once with the e-invoice portal and asks for a separate e-invoice API login only if that portal does not accept it.

So do not create a new login just because other software asked for one. An API user works only with the GSP it was made for, and other software may use a different GSP.

If the app does ask for a separate login, it takes about ten short steps on the e-invoice portal. They are in [E-invoice API login](/einvoice-api-login), along with the three common reasons a login is refused.

## Quick action checklist

1. Check whether e-invoicing applies to your GSTIN, using your highest turnover across every GSTIN under your PAN.
2. Update E-Way Easy from Google Play.
3. Turn e-invoice on for that GSTIN in the E-invoice tab.
4. Generate the e-invoice for your next B2B invoice, with the e-way bill if the goods move.
5. Check the IRN, Ack No. and QR on the PDF the same day, while cancellation is still possible.

**Next step:** see every step, credit and portal rule on one page in [e-invoice generation in E-Way Easy](/einvoice-generation). Keep it open beside the app for your first live e-invoice.

## Official sources

E-invoices are registered on the official [e-invoice system](https://einvoice1.gst.gov.in/), and e-way bills made with an IRN appear on the [e-way bill system](https://ewaybillgst.gov.in/). Check the current rules and advisories there and on the [GST portal](https://www.gst.gov.in/).
