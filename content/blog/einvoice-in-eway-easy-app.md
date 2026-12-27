---
title: "E-Invoice (IRN) Is Now in the EwayEasy App"
slug: "einvoice-in-eway-easy-app"
excerpt: "EwayEasy now generates e-invoices, on the web and Android, for B2B invoices, credit notes and debit notes, with the e-way bill in the same step if you need it."
category: "product-updates"
tags: ["EwayEasy", "e-invoice", "IRN", "app update"]
publishedAt: "2026-12-20"
updatedAt: "2026-12-27"
verifiedAt: "2026-12-20"
seoTitle: "E-Invoice (IRN) in EwayEasy: Web and Android App"
metaDescription: "Generate the IRN and signed QR for B2B invoices, credit and debit notes in EwayEasy, on the web or Android, with the e-way bill in the same step if the goods move."
imageAlt: "A phone showing a B2B tax invoice with its IRN, acknowledgement number and signed QR code"
sources:
  - title: "E-Invoice System (IRP, official portal)"
    url: "https://einvoice1.gst.gov.in/"
  - title: "E-Way Bill System (official portal)"
    url: "https://ewaybillgst.gov.in/"
  - title: "GST portal"
    url: "https://www.gst.gov.in/"
faq:
  - q: "Can I make e-invoices in the EwayEasy web app?"
    a: "Yes. Sign in at ewayeasy.in and open E-Invoice. The web app and the Android app use the same account and invoices, so you can save the invoice on one and get its IRN on the other."
  - q: "Does EwayEasy generate the IRN itself?"
    a: "No. The IRN comes from the official e-invoice system (IRP). EwayEasy sends your invoice there through an authorised GSP, using your own API login, and shows what the IRP returns."
  - q: "What happens if I tap Generate e-invoice twice?"
    a: "You get the same IRN back and it is not counted again. The portal allows one IRN per document number, per GSTIN and document type."
  - q: "Can I make an e-invoice for a credit note or debit note?"
    a: "Yes. B2B tax invoices, credit notes and debit notes to GST-registered buyers can all get an IRN in the app. The buyer's GSTIN is required."
related: ["einvoice-vs-eway-bill", "how-to-make-gst-invoice-on-mobile"]
---
> **Quick answer:** In EwayEasy, on the web or in the Android app, turn e-invoice on for your GSTIN, open a saved B2B tax invoice, credit note or debit note, and choose **Generate e-invoice**. The IRN, Ack No., Ack date and signed QR come back from the official IRP and print on the invoice PDF. E-invoices are part of the free month and of plans from ₹299 a month.

If your business is covered by e-invoicing, each B2B invoice needs an IRN before it is a valid tax invoice. Until now that meant a second system next to EwayEasy. Now it is done from the invoice you already saved.

E-invoice is live in the latest version of the app on Google Play and in the web app at ewayeasy.in, with one account for both.

> **Note:** EwayEasy is independent. It is not an IRP or a government portal and is not affiliated with GSTN or NIC. E-invoices are filed on the official e-invoice system (einvoice1.gst.gov.in) through an authorised GST Suvidha Provider (GSP), using your own API login.

## What the e-invoice feature does

The app sends a saved B2B tax invoice, credit note or debit note to the official e-invoice system (IRP) through an authorised GSP, using your own API login. The IRP returns the IRN, Ack No., Ack date and a signed QR code. The app shows them on the invoice and prints them on the invoice PDF.

- **Documents covered:** B2B tax invoices, credit notes and debit notes to GST-registered buyers. The buyer's GSTIN is required.
- **Checked before sending:** the app checks the invoice for details the portal would refuse, so problems show up before anything is filed.
- **Additional charges:** freight and similar charges go on the e-invoice as items with their SAC code. If a SAC code is missing, the app asks for it.
- **E-way bill in the same step (optional):** tick it when the goods move. The e-way bill then appears in the app's e-way bills like any other.
- **One IRN per number:** if the invoice number already has an IRN on the portal, made outside the app, the app says so and does not charge. That invoice needs a new number.

Sales to consumers (B2C) do not need an IRN, so they stay ordinary invoices.

## How to turn it on

Setup is a one-time step per GSTIN. Open E-Invoice in the web app or the updated Android app and turn e-invoice on for the GSTIN, but only if that business is covered. Your e-way bill API login made for our GSP usually works for e-invoices, so most users add nothing new.

1. **Open EwayEasy**: sign in at ewayeasy.in, or update the Android app from Google Play.
2. **Check that e-invoicing applies.** The free [e-invoice applicability checker](/tools/einvoice-applicability-checker) gives a first answer; confirm it against the notification.
3. **Open E-Invoice** and turn e-invoice on for that GSTIN.
4. **Let the app check your API login.** It tries your e-way bill API login once with the e-invoice portal and asks for a separate e-invoice API login only if the portal refuses it.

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

The goods leave the same afternoon, so the clerk ticks the e-way bill as well. The IRN and the e-way bill come back together, and the e-way bill appears in the app's e-way bill list.

## What it costs

There is no charge per e-invoice: your plan has a number of them a month. The first month is free, with 5 e-invoices and 5 e-way bills to try.

| Plan | E-invoices a month | E-way bills a month | Price a month |
| --- | --- | --- | --- |
| Standard | 20 | 20 | ₹299 |
| Pro | 50 | 50 | ₹399 |
| Enterprise | 200 | 200 | ₹999 |

- **Counted once:** an e-invoice counts when the portal makes it. An e-way bill made in the same step counts as one e-way bill.
- **Refused by the portal:** it does not count. If the IRN is made but the e-way bill is refused, only the e-invoice counts.
- **Generate again for the same invoice:** the same IRN comes back and nothing more is counted.
- **An IRN made outside the app:** the app tells you, and nothing is counted.

Everything in each plan, with 6-month and yearly prices, is on the [pricing page](/pricing).

## Cancelling an e-invoice

You can cancel an e-invoice from the app within 24 hours of the IRN, the portal's limit. If an e-way bill was made with the IRN, cancel the e-way bill first. A cancelled invoice number can never get an IRN again, so issue the invoice under a new number, or use a credit note after 24 hours.

- **Cost:** nothing extra; cancelling is included in the plan.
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
2. Update EwayEasy from Google Play.
3. Turn e-invoice on for that GSTIN in the E-invoice tab.
4. Generate the e-invoice for your next B2B invoice, with the e-way bill if the goods move.
5. Check the IRN, Ack No. and QR on the PDF the same day, while cancellation is still possible.

**Next step:** see every step and portal rule on one page in [e-invoice generation in EwayEasy](/einvoice-generation). Keep it open beside the app for your first live e-invoice.

## Official sources

E-invoices are registered on the official [e-invoice system](https://einvoice1.gst.gov.in/), and e-way bills made with an IRN appear on the [e-way bill system](https://ewaybillgst.gov.in/). Check the current rules and advisories there and on the [GST portal](https://www.gst.gov.in/).
