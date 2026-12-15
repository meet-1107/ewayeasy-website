# Traffic drop, December 2026: findings and fixes

Source: Search Console export "Performance on Search", last 3 months, web search (downloaded 15 Dec 2026). Data runs to 13 Dec.

## What dropped

| Week | Clicks | Impressions | Clicks per day |
| --- | --- | --- | --- |
| 26 Nov – 2 Dec | 158 | 65,120 | 22.6 |
| 3 – 9 Dec | 145 | 41,444 | 20.7 |
| 10 – 13 Dec (4 days) | 42 | 17,440 | 10.5 |

- Impressions peaked on 30 Nov (14,555) and fell to 2,246 on 13 Dec. Average position went from about 8 to 10.9.
- Clicks held at about 20 a day until 9 Dec, then halved from 10 Dec.
- The redesign (commit dbdd13f) went live on 12 Dec, after the fall had started, so it did not start it. It may have added to it; check again after 2–3 weeks.

## Why

1. **One page carries most of the impressions.** Queries containing "pin" or "distance" are 83% of the impressions in the top 1,000 queries ("pin to pin distance" alone: 48,894 impressions, 19 clicks, position 7.8). They land on /tools/distance-calculator. Ranking around position 8, and dipping to page 2, swings site-wide impressions by thousands a day.
2. **The distance page lost "E-Way Bill" from its title** on 6 Dec (commit 9a75143): "PIN to PIN Distance Calculator for E-Way Bill" became "PIN to PIN Distance Calculator: Road Distance & Validity". Many of its queries include "e way bill" ("pin to pin distance e way bill" 2,299 impressions, "pin to pin distance for e way bill" 1,042, "eway pin to pin distance" 307 and more).
3. **The page was thinner than the pages ranking above it.** They have the portal steps (Search → Pin to Pin distance), a validity-by-distance table and longer FAQs. Our page had none of these. Its CTR was 0.05%.
4. **Five URLs Google still lists return 404.** They are not in this repo's history (older site version).

   | URL | Impressions | Position |
   | --- | --- | --- |
   | /eway-bill-login | 850 | 15.7 |
   | /tools/who-generates-eway-bill | 177 | 5.2 |
   | /eway-bill-software | 77 | 40.5 |
   | /sales-invoice-to-eway-bill | 25 | 5.3 |
   | /solutions/traders | 21 | 9.6 |

5. **Outside factors, not confirmed.** A Google spam update was reported rolling out in December 2026, and Google pre-announced a December 2026 core update (no start date found on 15 Dec). Compare dates on the Google Search Status Dashboard.

Clicks come mostly from long-tail queries the export hides (the top 1,000 queries hold 78 of 457 clicks), so the halving from 10 Dec is broader than one page. Search Console's Pages tab with a date comparison (last 7 days vs previous 7) shows which pages lost the most.

## What changed (15 Dec 2026)

### /tools/distance-calculator

- Title: "PIN to PIN Distance for E-Way Bill: Free Calculator in KM" (was "PIN to PIN Distance Calculator: Road Distance & Validity").
- H1: "PIN to PIN Distance Calculator for E-Way Bill".
- New: a quick answer, portal steps checked on the live portal (Search → Pin to Pin distance; Dispatch From Pincode, Ship To Pincode, captcha, Go; no login), and a link to the portal's search page.
- New: a table of 12 common routes (Surat–Delhi, Ahmedabad–Mumbai and others). It is computed at build time from the tool's own data and method and labelled as estimates.
- New: a table on why the portal, Google Maps and this tool differ, and a validity-by-distance table (up to 2,000 km, then +1 day per 200 km to 20 days at 4,000 km).
- FAQs: 6 → 9 (road vs straight line, maximum distance, ship-to PIN).
- Footer link text: "Validity calculator" → "PIN to PIN distance".

### /eway-bill-login (new guide at the old URL)

Covers portal login, registration, Forgot Credentials, common problems, and portal vs API vs E-Way Easy sign-in. It targets "e way bill login" (3,719 impressions), "e-way bill login", "eway login" and "easy eway bill login". The login page fields were checked on the live portal. The OTP / two-factor point is worded to send readers to the portal's latest advisory, because its current status could not be confirmed from an official source.

### Redirects (firebase.json, 301)

- /tools/who-generates-eway-bill → /blog/who-is-responsible-for-generating-eway-bill
- /sales-invoice-to-eway-bill → /eway-bill-generator
- /eway-bill-software → /eway-bill-generator
- /solutions/traders → /solutions/wholesalers-distributors

### Social profiles

- Footer: Facebook Page and YouTube channel icons ("Follow E-Way Easy").
- About page: the founder's YouTube and X icons.
- JSON-LD: the Organization `sameAs` lists Facebook, YouTube and the Play Store. The founder Person has `sameAs` with YouTube and X (site-wide graph and About page).

## After deploy

1. In Search Console, URL Inspection → Request indexing for /tools/distance-calculator and /eway-bill-login.
2. In two weeks, compare 16–29 Dec with 26 Nov – 9 Dec, filtered by page = /tools/distance-calculator.
3. Watch the 404 report clear for the four redirected URLs.
