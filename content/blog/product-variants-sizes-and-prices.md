---
title: "How to Manage Products with Many Sizes, Brands and Prices"
slug: "product-variants-sizes-and-prices"
excerpt: "Save one product and put its sizes, lengths and brands under it as variants, each with its own code and rate. With a UPVC pipe example for Excel and software."
category: "invoicing"
tags: ["product variants", "price list", "item codes", "HSN code", "wholesale"]
publishedAt: "2026-12-30"
updatedAt: "2026-12-30"
seoTitle: "Manage Products with Many Sizes, Brands and Prices"
metaDescription: "One product with variants beats 40 separate names. See a UPVC pipe example with sizes, lengths, brands and sample rates, naming rules, and an Excel layout."
imageAlt: "Sample catalogue page where one steel bottle has four sizes, each with its own item code and rate"
sources:
  - title: "GST portal"
    url: "https://www.gst.gov.in/"
  - title: "CBIC GST (Acts and Rules)"
    url: "https://cbic-gst.gov.in/"
faq:
  - q: "What is a product variant?"
    a: "A variant is one version of a product, such as a size, colour, length or brand. It shares the name, HSN code, unit and GST rate with the others and has its own item code and rate."
  - q: "Should each size be a separate product?"
    a: "Usually not. If the HSN code, GST rate and unit are the same, save one product and add the sizes as variants. Make a separate product when one of these three differs."
  - q: "How should I write an item code?"
    a: "Short, in capitals, without spaces, and in the same order every time: product, size, length, brand. UP-075-3-A is a UPVC pipe, 3/4 inch, 3 metres, brand A. Never give an old code to a new item."
  - q: "How do I handle two brands of the same product?"
    a: "If buyers ask for the size first and take either brand, make the brand part of the variant. If they ask for the brand first, save one product for each brand and put the sizes under it."
  - q: "Can I give different buyers different prices?"
    a: "Yes. Keep one standard rate for each variant and give a discount on the invoice line. A second product with a lower price for one buyer makes your list and your stock wrong."
  - q: "How many variants can a product have in EwayEasy?"
    a: "Up to 50 for each product, each with its own item code and rate. If a product needs more, split it by brand or type, which is also easier for buyers to read."
related: ["how-to-make-product-catalogue-pdf", "hsn-codes-practical-guide", "billing-software-vs-excel"]
---
> **Quick answer:** Save each product once and put its sizes, lengths, colours or brands under it as variants. The name, HSN code, unit and GST rate belong to the product. The item code, rate and stock belong to the variant. One UPVC pipe in three sizes, two lengths and two brands is then one entry with 12 rows, not 12 different names.

Every hardware, electrical or garment wholesaler knows the other version. Someone types "Pipe 3/4", someone else "UPVC 0.75 inch" and a third "3/4 pvc pipe A". It is the same item three times, with three rates and no correct stock.

## Why 40 separate names cause trouble

Separate names for every size make each later step harder. You search longer, you change the same rate in several places, and a small spelling difference creates a second item. Reports then split one product into pieces, so you can't see how much of it you really sold.

- **On the invoice:** the billing person picks the wrong line from ten that look alike.
- **On a rate change:** the company raises prices by 4%, and you change 40 entries but miss three.
- **In the catalogue:** the buyer scrolls through 40 photos of the same pipe.
- **In HSN and GST:** one of the 40 has an old HSN code, and nobody notices until the return.

**Tip:** open your item list and sort it by name. If the same product appears on more than five lines, it is a candidate for variants.

## Worked example: UPVC pipe

Take one pipe type in three sizes, two lengths and two brands. That makes 3 × 2 × 2 = 12 combinations. All share the name "UPVC pipe SCH 40", HSN 3917, the unit Piece and 18% GST. What differs is the size, the length, the brand and the rate, so these go into the variant.

**Example (illustrative).** The rates are samples per piece, Exclusive GST, not a market price.

| Size | Length | Brand A | Brand B |
| --- | --- | --- | --- |
| 1/2 inch | 3 m | ₹120 | ₹110 |
| 1/2 inch | 5 m | ₹195 | ₹180 |
| 3/4 inch | 3 m | ₹175 | ₹160 |
| 3/4 inch | 5 m | ₹285 | ₹260 |
| 1 inch | 3 m | ₹215 | ₹195 |
| 1 inch | 5 m | ₹350 | ₹320 |

An order for 40 pieces of 3/4 inch, 3 m, Brand A is then one line: 40 × ₹175 = ₹7,000, plus GST at 18% of ₹1,260, in total ₹8,260. Nobody had to type "3/4 inch pipe" by hand, and nobody had to remember the HSN code.

**One product or two?** Both ways below are correct. Choose by the question your buyers ask first.

| Buyers ask | Set up | Rows |
| --- | --- | --- |
| "3/4 inch pipe, which brand do you have?" | One product, brand inside the variant | 12 under one name |
| "Brand A pipe, which sizes do you have?" | One product for each brand | 6 under each of two names |

## What belongs to the product and what to the variant

Put everything that is the same for all versions on the product, and only what differs on the variant. The HSN code, GST rate and unit must be the same for all variants. If one of the three differs, it is a different product, because every invoice line takes them from the product.

| On the product | On the variant |
| --- | --- |
| Name | Size, length, colour, capacity or grade |
| HSN code | Item code |
| GST rate | Rate |
| Unit | Stock and minimum stock |
| Photo and description | Purchase price, if you record it |
| Category | Pack sizes |

- **If** the pipe is sold by the piece and by the metre, **then** make two products or keep to one unit.
- **If** pipe and fittings share a brand and a size, **then** they are still two products. A buyer looks for "elbow", not for "pipe, elbow type".
- **If** a set is taxed at a different rate from its single items, **then** save the set as its own product.

Not sure about a code? The [HSN code guide](/blog/hsn-codes-practical-guide) explains how to choose it, and the free [HSN code lookup](/tools/hsn-code-lookup) helps you search. Confirm the rate before you save it, because one wrong product means many wrong invoices.

## Naming rules that keep the list clean

A good name says what the thing is, and the variant says which one. Decide the order of the parts once, write it down, and let everybody who bills follow it. Consistency matters more than the exact style, because search, sorting and imports all depend on the same spelling.

1. **Product name:** item, then type. "UPVC pipe SCH 40", not "Sch40 pipe upvc (new)".
2. **Variant name:** size, length, brand, always in this order: "3/4 inch, 3 m, Brand A".
3. **Units in one style:** always "inch" or always "mm". Don't mix 3/4", 0.75 in and 20 mm.
4. **Item code:** short, capitals, no spaces: `UP-075-3-A`.
5. **No rate, date or buyer name** in the product name.
6. **Stopped items:** don't give their code to something new. Old invoices still use it.

**Tip:** leave gaps in your codes. If sizes are 050, 075 and 100, a new 3/8 inch pipe can become 038 without renumbering anything.

## How to do it in Excel

In Excel, use one row per variant and one column per detail. Repeat the product name in every row, spelled the same way. Never put size, brand and rate into one cell. With separate columns you can filter by size, raise all Brand A rates at once and move the list into software later.

| Product name | Variant | SKU | HSN code | Unit | GST % | Rate |
| --- | --- | --- | --- | --- | --- | --- |
| UPVC pipe SCH 40 | 1/2 inch, 3 m, Brand A | UP-050-3-A | 3917 | PCS | 18 | 120 |
| UPVC pipe SCH 40 | 1/2 inch, 3 m, Brand B | UP-050-3-B | 3917 | PCS | 18 | 110 |
| UPVC pipe SCH 40 | 3/4 inch, 3 m, Brand A | UP-075-3-A | 3917 | PCS | 18 | 175 |

Two traps are worth knowing:

- **Sizes turn into dates.** Excel can read 3/4 as a date, 3 April. Format the column as text before you type, or write "3/4 inch".
- **HSN codes lose a zero.** Codes that start with 0 must be stored as text as well.

Keep one file, in one place, with one person who changes rates. Two copies of a price list are two price lists.

## How to do it in billing software

In software with variants you save the product once and add the sizes below it. On the invoice you pick the product, then the size, and the right rate and HSN code come up. EwayEasy allows up to 50 variants for each product, each with its own item code and rate, on the web and in the Android app.

- **Moving from Excel:** save the sheet as a CSV file in the ready format, up to 2,000 rows at a time. Rows with the same product name become one product with many variants. You see what will be added or changed before anything is saved.
- **In the catalogue:** the [product catalogue maker](/product-catalogue-maker) shows one photo, the lowest to highest rate, and a row for each size.
- **For packs:** set for example a pack of 6 and a box pack of 24 next to the single piece.
- **For stock:** in plans with stock, each variant has its own count, which goes down with a sale and up with a purchase. The plans are on the [pricing page](/pricing).

If you use another program, ask one question before you buy it: does each size have its own rate and stock, or is the size only a text field?

## Quick action checklist

1. Sort your item list and mark products that appear many times.
2. Write down for each what differs: size, length, colour, brand.
3. Fix the order of the parts and the style of the units.
4. Give every variant an item code.
5. Check HSN code, GST rate and unit once per product.
6. Start with your 10 most sold products, bill for a week, then do the rest.

**Next step:** once sizes and rates are in order, turn them into a list your buyers can use. The guide to [making a product catalogue PDF](/blog/how-to-make-product-catalogue-pdf) covers photos, prices and sending it on WhatsApp.

## Official sources

How you name products is your choice, but the HSN code and GST rate are not. Check both on the [GST portal](https://www.gst.gov.in/) and in the rate notifications on [CBIC GST](https://cbic-gst.gov.in/) before you save them.
