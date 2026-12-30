---
title: "E-Way Bill for SKD/CKD and Goods Sent in Lots: Step by Step"
slug: "eway-bill-for-skd-ckd-lots"
excerpt: "How to send a machine or large order in SKD/CKD condition or in lots: one invoice, a delivery challan per lot, and an e-way bill for each lot, with a worked example."
category: "eway-bill"
tags: ["e-way bill", "SKD CKD", "delivery challan", "machinery", "rule 55"]
publishedAt: "2026-12-15"
updatedAt: "2026-12-30"
verifiedAt: "2026-12-15"
seoTitle: "E-Way Bill for SKD/CKD Lots: Challan, Value and Steps"
metaDescription: "SKD/CKD or lots: issue the full invoice first, move each lot on a delivery challan and generate an e-way bill per lot. Portal fields and a worked example."
imageAlt: "A machine split into three crates on three trucks, each with its own delivery challan and e-way bill"
sources:
  - title: "E-Way Bill System (official portal)"
    url: "https://ewaybillgst.gov.in/"
  - title: "E-Way Bill user documentation"
    url: "https://docs.ewaybillgst.gov.in/"
  - title: "CBIC GST (CGST Rules, Rule 55 and Rule 138)"
    url: "https://cbic-gst.gov.in/"
faq:
  - q: "What do SKD and CKD mean in an e-way bill?"
    a: "SKD is semi knocked down: the goods travel partly assembled. CKD is completely knocked down: they travel as separate parts and are assembled at the destination. On the portal, SKD/CKD/Lots is a sub-type for goods that move in parts under one supply."
  - q: "Do I need a separate e-way bill for each lot?"
    a: "Yes. Each lot is a separate movement on its own vehicle, so each one moves on its own delivery challan and its own e-way bill with that lot's value. One e-way bill cannot cover lots that leave on different days or vehicles."
  - q: "Which document type do I choose for an SKD/CKD lot?"
    a: "Delivery challan, with the sub-type SKD/CKD/Lots. The tax invoice is issued once, in full, before the first lot leaves; each lot then moves on its own challan that refers to that invoice."
  - q: "Which lot carries the original invoice?"
    a: "The last one. Under Rule 55, each earlier lot carries its delivery challan and a duly certified copy of the invoice, and the original invoice goes with the final consignment."
  - q: "What value do I enter in the e-way bill for a lot?"
    a: "The value of the goods in that lot, as shown on its delivery challan. Across all lots the values should add up to the invoice total, so keep a lot table that reconciles."
related: ["eway-bill-returns-and-special-transactions", "delivery-challan-vs-tax-invoice", "eway-bill-intrastate-movement-considerations"]
---
> **Quick answer:** For goods sent in SKD/CKD condition or in lots, issue the **complete tax invoice before the first lot**. Move **each lot on a delivery challan** that refers to the invoice, and generate **a separate e-way bill for each lot** with that lot's value. On the portal, choose the document type **Delivery Challan** and the sub-type **SKD/CKD/Lots**. The **original invoice travels with the last lot**.

A packaging machine, a boiler, a steel structure, a full shop fit-out: some supplies are too big for one truck. They leave the factory as frames, motors, panels and crates over several days. GST has a set method for this, and most mistakes come from treating the order like an ordinary one-truck sale.

This guide covers the documents, the portal fields, a worked example with numbers, and the checks that stop a lot from being held at a checkpoint. It is general guidance, not a legal opinion; confirm the current rule text on the official sources linked at the end.

## SKD, CKD and lots in plain words

| Term | Meaning | Typical goods |
| --- | --- | --- |
| **SKD** (semi knocked down) | Partly assembled; final assembly at site | Machines, vehicles, large panels |
| **CKD** (completely knocked down) | Fully dismantled into parts; assembled at site | Plant and machinery, pre-fabricated structures |
| **Lots / batches** | One supply sent in several parts over time | Large orders that cannot go in one vehicle |

All three follow the same document method, because in each case **one supply moves as several consignments**.

## The rule: one invoice, a challan per lot

Rule 55(5) of the CGST Rules sets the method when goods are sent in SKD/CKD condition or in batches or lots:

1. The supplier issues the **complete invoice before the first consignment** is dispatched.
2. Each consignment moves on a **delivery challan** that refers to that invoice.
3. Each earlier consignment carries its delivery challan and a **duly certified copy of the invoice**.
4. The **original invoice is sent with the last consignment**.

The e-way bill follows the movement, not the invoice. Each lot is its own movement, so each lot gets its own e-way bill.

## The e-way bill for each lot: portal fields

When you generate the e-way bill for a lot on the portal (or in software that files through it), these are the fields that differ from a normal sale:

| Field | What to enter for a lot |
| --- | --- |
| Transaction type | Outward |
| Sub-type | **SKD/CKD/Lots** |
| Document type | **Delivery Challan** |
| Document number and date | That lot's challan number and date |
| Item details and value | Only the goods in this lot, with their HSN and tax rate |
| Place of delivery | The site where the goods will be assembled (ship-to PIN) |
| Part B | The vehicle carrying this lot |

**Tip:** put the invoice number in the challan itself (for example "Lot 2 of 3 against Invoice INV-245"). The officer checking the truck sees the challan, the certified invoice copy and the e-way bill together, and the reference ties them up.

## Example (illustrative): a machine in three lots

A Rajkot machine maker sells a packaging line to a buyer's plant in Pune for **₹24,00,000 plus 18% IGST**. It goes in three trucks over three days.

**Step 1: the invoice.** Before the first truck leaves, the maker issues one tax invoice, INV-245, for the full ₹24,00,000 + ₹4,32,000 IGST = ₹28,32,000.

**Step 2: the lot table.** The dispatch desk splits the machine into lots and records each one:

| Lot | Challan | Contents | Taxable value | IGST 18% | E-way bill |
| --- | --- | --- | --- | --- | --- |
| 1 of 3 | DC-301 | Main frame | ₹10,00,000 | ₹1,80,000 | Lot 1 EWB |
| 2 of 3 | DC-302 | Motors and gearboxes | ₹8,00,000 | ₹1,44,000 | Lot 2 EWB |
| 3 of 3 | DC-303 | Control panel and fittings | ₹6,00,000 | ₹1,08,000 | Lot 3 EWB |
| **Total** | | | **₹24,00,000** | **₹4,32,000** | |

**Step 3: an e-way bill per lot.** For each truck, the desk generates an e-way bill with the document type Delivery Challan, the sub-type SKD/CKD/Lots, that lot's challan number and value, the Pune plant's PIN, and that truck's number in Part B.

**Step 4: what travels with each truck.** Lots 1 and 2 carry their challan, a certified copy of INV-245 and their e-way bill. Lot 3 carries its challan, the **original INV-245** and its e-way bill.

The totals match the invoice, so the books, the e-way bills and the buyer's receipt records all agree.

## Distance and validity for each lot

Each e-way bill gets its own validity, starting when its Part B is entered: 1 day for every 200 km or part of it for normal cargo. A large part can count as over-dimensional cargo (ODC), which gets 1 day for every 20 km or part of it, so plan longer for it. Check the route with the [PIN to PIN distance calculator](/tools/distance-calculator) before the trucks are booked.

## Common mistakes

- **One e-way bill for all lots.** Each vehicle and lot needs its own.
- **Using the invoice as the document for every lot.** The lots move on delivery challans; the invoice is issued once.
- **Choosing the sub-type "Supply".** Use SKD/CKD/Lots, so the challan document type makes sense on the portal.
- **Lot values that do not add up to the invoice.** Keep the lot table and reconcile it when the last lot leaves.
- **Sending the original invoice with the first truck.** It goes with the last one; earlier lots carry a certified copy.
- **Skipping the e-way bill because one lot is below ₹50,000.** If a single lot's value is under the threshold, check the current position with your adviser before you skip its e-way bill; many businesses generate one for every lot of a high-value supply.

## Doing this in EwayEasy

In the EwayEasy web app, a delivery challan can be the base document with the portal's reasons, including SKD/CKD/Lots, and the e-way bill is then generated from it like any invoice. The free [delivery challan generator](/tools/delivery-challan-generator) also creates a numbered challan you can print. More special cases, such as returns and line sales, are in [e-way bills for returns and special transactions](/blog/eway-bill-returns-and-special-transactions), and machinery makers will find their usual dispatches in [e-way bills for machinery and engineering](/industries/machinery-engineering).

## हिंदी में सार

SKD/CKD या लॉट में माल भेजते समय पहला लॉट निकलने से पहले पूरा टैक्स इनवॉइस बनाएं। हर लॉट डिलीवरी चालान पर जाता है, जिसमें इनवॉइस का हवाला हो, और हर लॉट का अलग ई-वे बिल बनता है (डॉक्यूमेंट टाइप: डिलीवरी चालान, सब-टाइप: SKD/CKD/Lots)। मूल इनवॉइस आख़िरी लॉट के साथ जाता है; पहले के लॉट के साथ इनवॉइस की प्रमाणित कॉपी जाती है।

## Official sources

- [E-Way Bill System (official portal)](https://ewaybillgst.gov.in/)
- [E-Way Bill user documentation](https://docs.ewaybillgst.gov.in/)
- [CBIC GST: CGST Rules, Rule 55 and Rule 138](https://cbic-gst.gov.in/)
