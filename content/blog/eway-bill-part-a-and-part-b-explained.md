---
title: "E-Way Bill Part A and Part B: Meaning, Fields and Example"
slug: "eway-bill-part-a-and-part-b-explained"
excerpt: "What goes into Part A and Part B of Form GST EWB-01, side by side. Is Part B compulsory, what a Part-A slip is, who fills each part, and how to update Part B."
category: "eway-bill"
tags: ["e-way bill", "Part A", "Part B", "EWB-01"]
publishedAt: "2026-10-16"
updatedAt: "2026-12-20"
verifiedAt: "2026-12-20"
seoTitle: "E-Way Bill Part A and Part B: Meaning, Fields, Example"
metaDescription: "Part A holds the invoice, GSTINs, PIN codes, HSN and value; Part B the vehicle or LR number. Is Part B compulsory, who fills each, and how to update it."
imageAlt: "E-way bill form split into two halves, Part A with consignment details and Part B with a truck and vehicle number"
sources:
  - title: "E-Way Bill System (official portal)"
    url: "https://ewaybillgst.gov.in/"
  - title: "E-Way Bill user documentation"
    url: "https://docs.ewaybillgst.gov.in/"
  - title: "CBIC GST (CGST Rules, Rule 138)"
    url: "https://cbic-gst.gov.in/"
faq:
  - q: "Is an e-way bill with only Part A valid?"
    a: "It is not valid for movement, except where goods move within the same state up to 50 km between consignor and transporter (or transporter and consignee). Elsewhere Part B must be filled before goods move."
  - q: "How many times can Part B be updated?"
    a: "Part B can be updated any number of times during the validity of the e-way bill, for example on change of vehicle or trans-shipment."
  - q: "Can I edit the invoice value in Part A?"
    a: "No. Part A cannot be edited. Cancel the e-way bill within 24 hours and generate a new one with correct details."
  - q: "What is a Part-A slip?"
    a: "A temporary number the portal gives when Part A is filled but Part B is not. It is not an e-way bill yet. When the vehicle or transport document is known, you or the transporter enter Part B against it, and that turns it into the e-way bill."
  - q: "Who fills Part B of an e-way bill?"
    a: "Whoever knows the vehicle: the supplier, the recipient, or the transporter whose ID was entered on the bill. Once a bill is assigned to a transporter, that transporter can update Part B, and so can the person who generated the bill."
related: ["how-to-update-vehicle-details-in-eway-bill", "who-is-responsible-for-generating-eway-bill"]
---
> **Quick answer:** Part A of Form GST EWB-01 holds the consignment details: GSTINs, document, value, HSN and places of dispatch and delivery. Part B holds the vehicle number or transport document. Part A cannot be edited, while Part B can be updated any number of times during validity.

Form GST EWB-01, the e-way bill form, is split into two parts. The split is not arbitrary: **Part A** describes the consignment — what is moving, from whom, to whom, for how much — and **Part B** describes the conveyance — which vehicle or transport document is carrying it. Different people often know these two sets of facts at different times, which is exactly why the form separates them.

## Part A vs Part B at a glance

Part A answers "what is moving, between whom, for how much"; Part B answers "in which vehicle or under which transport document". Part A comes from the invoice and is fixed once the bill is generated. Part B comes from the transporter and can change as often as the vehicle does.

| | Part A | Part B |
|---|---|---|
| Meaning | The consignment | The conveyance |
| Main fields | GSTINs, dispatch and delivery PIN, document number and date, value, HSN, reason | Mode, vehicle number, or LR / RR / airway bill / bill of lading number and date |
| Comes from | Invoice, bill of supply or delivery challan | Transporter or whoever arranges the vehicle |
| Usually filled by | Supplier (or recipient) | Supplier, recipient or assigned transporter |
| Can it change later? | No: cancel within 24 hours and generate again | Yes, any number of times while the bill is valid |
| Needed to move goods? | Always | Yes, except the 50 km intra-state leg to or from the transporter |

## Part A: the consignment

Part A captures the details that come from your invoice, bill of supply or delivery challan.

| Field | What to enter | Tip |
|---|---|---|
| GSTIN of supplier | Your GSTIN (or the supplier's, if you are the recipient generating) | Auto-fills on login |
| GSTIN of recipient | Buyer's GSTIN, or "URP" if unregistered | Verify the GSTIN is active |
| Place of dispatch | Actual dispatch address and PIN | Use the godown/factory PIN |
| Place of delivery | PIN code of the actual delivery location | Drives distance and validity |
| Document number | Invoice / bill of supply / challan number | Must match the printed document exactly |
| Document date | Date of that document | Not more than 180 days old (from 1 Jan 2025, per advisory) |
| Value of goods | Taxable value and tax amounts | Consignment value includes GST |
| HSN code | For each item | Check digit length required for your turnover |
| Reason for transportation | Supply, job work, own use, sales return, etc. | Must fit the document type |

## Part B: the conveyance

Part B captures how the goods are moving.

| Mode | What to enter |
|---|---|
| Road | Vehicle number (and LR number and date, if available) |
| Rail | Railway receipt (RR) number and date |
| Air | Airway bill number and date |
| Ship | Bill of lading number and date |

Part B is what makes the e-way bill **valid for movement**. Validity is counted from when Part B is first entered.

## Who fills which part?

The supplier usually fills Part A because they have the invoice. Part B can be filled by:

- the **supplier**, if they know the vehicle at the time of generation;
- the **recipient**, if they are arranging transport; or
- the **transporter**, if the supplier or recipient enters the transporter's ID (GSTIN or TRANSIN) on the e-way bill.

A common arrangement: the supplier generates Part A in the morning when invoicing; the transporter fills Part B when the vehicle is assigned and loaded.

> Note: Part A details entered without Part B remain on the portal for a limited period, after which they can no longer be used. Don't generate Part A too far ahead of dispatch. Check the current time limit in the user documentation.

## Is Part B compulsory?

Yes, for almost every movement. The official FAQ says an e-way bill is complete only when Part B is entered; a printout without it is not valid for moving goods. The one exception is a leg of up to 50 km inside the same state between your place and the transporter's, or the transporter's and the buyer's.

## How to fill only Part A (the Part-A slip)

Fill Part A on the portal and leave the vehicle details blank: the portal then gives a Part-A slip instead of an e-way bill. The slip is a temporary number. It helps when the invoice is ready but the vehicle is not. When the vehicle is known, you or the transporter enter Part B against the slip, and that turns it into the e-way bill.

- Put the transporter's ID on Part A if the transporter will fill Part B, so they can find and complete it.
- If you move the goods yourself, the official FAQ says you can enter your own GSTIN as the transporter ID and fill Part B later.
- Do not hand a Part-A slip to the driver as if it were an e-way bill.

## The Part B exemption: 50 km within a state

Part B is **not required** where goods move within the same state or UT for up to **50 km**:

- from the consignor's place of business to the transporter's place of business for further transportation, or
- from the transporter's place of business to the consignee's place of business.

Part A is still required. When the goods move onward from the transporter's place in a vehicle, Part B must be filled for that movement.

### Example (illustrative): the 50 km leg

A Rajkot pipe manufacturer's consignment worth ₹1,18,000 (₹1,00,000 + 18% GST) is going to a buyer in Kolkata.

1. **Factory to transporter's Rajkot hub, 22 km, same state.** Part A is generated with full details. Part B not required for this leg.
2. **Transporter's hub to Kolkata by truck, about 2,000 km.** The transporter enters the vehicle number in Part B before the truck leaves.
3. **Validity** starts when Part B is entered: 2,000 ÷ 200 = **10 days**.

If the truck is changed at Nagpur due to a breakdown, the transporter updates Part B with the new vehicle number before the goods move further. Validity does not reset.

(Distance is illustrative; the actual figure comes from the portal's PIN-to-PIN calculation.)

## How to update Part B (and fix Part A)

Part B is updated on the portal with the Update Vehicle Number option: enter the e-way bill number, the new vehicle or transport document, the place of change and the reason. The generator or the assigned transporter can do it, any number of times while the bill is valid. Part A cannot be updated at all.

The full portal steps are in [how to update Part B on the portal](/eway-bill-correction#how-to-update-part-b-on-the-portal). In the E-Way Easy app, Update Part-B is a button on the e-way bill (5 credits, refunded if the portal refuses).

| Action | Part A | Part B |
|---|---|---|
| Edit after generation | Not allowed | Update allowed any number of times within validity |
| Fix a mistake | Cancel within 24 hours, generate new | Update with correct vehicle |
| Change transporter | — | Transporter can be changed/reassigned |
| Trans-shipment | — | Update with new vehicle details |

For the practical steps, read [How to Update Vehicle Details in an E-Way Bill](/blog/how-to-update-vehicle-details-in-eway-bill) and [How to Cancel an E-Way Bill](/eway-bill-cancellation).

## Part A, Part B and e-invoicing

If you are covered by e-invoicing, Part A can be auto-populated from the e-invoice when the e-way bill is generated using the IRN. You still need to add Part B (transport details) unless they were included at the e-invoice stage.

## Consolidated e-way bill

Where a transporter carries multiple consignments, each with its own e-way bill, in one vehicle, they can generate a **consolidated e-way bill (Form GST EWB-02)**. It references the individual e-way bills, and the vehicle details apply to all of them.

## Common mistakes

**In Part A**

- Invoice number typed differently from the printed invoice.
- Billing address PIN used instead of delivery PIN.
- Wrong reason for transportation (e.g. "supply" for a job work challan).
- Value entered without GST, or exempt items mixed in.

**In Part B**

- Vehicle number with a typo — at a checkpoint it looks like the wrong truck.
- Goods moved into a new vehicle without updating Part B first.
- Transporter not assigned, so they cannot update Part B.
- Assuming the 50 km exemption applies to inter-state movement — it doesn't.

## Getting Part A right at the source

Since Part A can't be edited, the place to prevent errors is invoicing. In the E-Way Easy app, the sales invoice and e-way bill details are reviewed together before saving: your seller details are stored, the buyer's address, state and PIN fill from their GSTIN, HSN comes from your saved products, and distance is calculated from PIN codes. It's an independent app, not a government portal — the review step is there so you can catch mistakes before they become a cancel-and-regenerate job. See how the [e-way bill generator](/eway-bill-generator) fills Part A from the invoice, and how Part B is [updated later](/eway-bill-management-app) when the vehicle changes.

## Official sources

The structure of Form GST EWB-01 and the Part B exemption are in Rule 138 of the CGST Rules, available on [CBIC GST](https://cbic-gst.gov.in/). Field-level guidance and current validations are in the [E-Way Bill user documentation](https://docs.ewaybillgst.gov.in/), and generation and updates are done on the [E-Way Bill System](https://ewaybillgst.gov.in/).
