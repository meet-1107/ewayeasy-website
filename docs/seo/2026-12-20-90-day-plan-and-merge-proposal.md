# ewayeasy.in: 90-day plan (21 Dec 2026 – 20 Mar 2027) and page-merge proposal

Status: **approved and done.** The plan was accepted on 20 Dec 2026, and the owner approved the merges the same day ("ha, merge kar do aur deploy push kar do"). All 11 merges in section 3 are live with 301s, internal links point to the new pages, and the Business Guides blog category, left empty by the merges, redirects to /blog.

Built from the Search Console exports of 15 Dec (8 Nov – 13 Dec) and 20 Dec (21 Nov – 18 Dec), the sitemaps, and a word count of every built page. Follows on from [2026-12-20-ctr-review.md](2026-12-20-ctr-review.md).

## 1. Where we start (baseline)

| Measure (28 days, 21 Nov – 18 Dec) | Value |
| --- | --- |
| Clicks | 477 (about 17 a day; last week only 72, about 10 a day, after the December core update) |
| Impressions | 159,965, of which 107,005 are the distance calculator |
| CTR | 0.30% overall; about 0.8% without the distance calculator |
| The 7 pages rewritten on 20 Dec | 101 clicks from 17,061 impressions (0.59%) |
| Desktop / mobile clicks | 303 / 172 |
| Sign-ins from the website | No baseline yet: take it from GA4 (`sign_in_cta_click` and registrations by `src`) for the same 28 days before 3 Jan |

What the queries show:

- "e way bill login" (3,719 impressions) and its variants are the biggest non-distance demand. /eway-bill-login exists since 15 Dec.
- "bulk e way bill generation tool" and its variants (about 900 impressions) go to /bulk-eway-bill-generation, which has 12 clicks.
- "rule 138 of the cgst rules 2017" (159) goes to /eway-bill-rules.
- Hindi searches already reach us with no Hindi page: "e way bill cancel kaise kare", "e way bill me correction kaise kare", "consolidated e way bill meaning in hindi", "gst rule 138 in hindi".
- The e-way bill number becomes 14 digits from 1 January 2027. /blog/eway-bill-number-14-digits-2027 already has 7 clicks and will get a spike in early January.

## 2. The plan, month by month

Targets are goals to steer by, not forecasts. Each is checked in Search Console on the date shown (28-day window, web search).

### Month 1: 21 Dec – 17 Jan (fix and consolidate)

- **Done 20 Dec:** 7 low-CTR pages rewritten, byline date fix (see the CTR review).
- **Merge the weak pages** in section 3 (after the owner's OK): 11 URLs into 8 stronger pages, with 301 redirects.
- **1–2 Jan:** update the 14-digit e-way bill number article with what the portal actually does from 1 January (checked on the official portal first).
- **Part 2, new tools:** short proposal of 2–4 free tools with search evidence, then build after the OK.
- **3 Jan check:** first look at the 7 rewritten pages (CTR and position) and the redirects.
- **Targets by 17 Jan:** 450 clicks in 28 days (back to about 16 a day); the 7 rewritten pages at 1.2% CTR or better combined; every merged URL showing as "Page with redirect" in Search Console.

### Month 2: 18 Jan – 14 Feb (tools and Hindi pilot)

- **New tools live** (Part 2), each with a "do this in the app" path to sign-in.
- **Part 3, Hindi pilot:** English | हिंदी selector, and `/hi/` pages for the top pages only (list and one sample page shown first). Starting list to judge: correction, cancellation, validity, e-way bill limit, Part A and Part B, API login setup, consolidated e-way bill, the e-way bill guide.
- **Second merge check:** the pages held back in section 4 (published 6 Nov or later) get 3 months of data by mid-February.
- **Targets by 14 Feb:** 650 clicks in 28 days; each new tool indexed with impressions; Hindi pilot pages indexed.

### Month 3: 15 Feb – 14 Mar (grow what works)

- Expand Hindi to the next pages only where the pilot pages get impressions.
- Rewrite the next low-CTR pages from the Search Console data, the same way as on 20 Dec.
- Improve the tools that bring sign-ins; drop or merge the ones that bring nothing.
- **Targets by 14 Mar:** 900 clicks in 28 days; CTR without the distance calculator at 1.2% or better; website sign-ins up by half on the GA4 baseline.

### Every week

- Search Console: clicks, CTR and position for the changed pages; new queries.
- GA4: `sign_in_cta_click` and registrations by placement, to see which pages and tools bring sign-ins.
- One build and one deploy at a time; IndexNow after each deploy.

## 3. Merge proposal: 11 weak URLs into 8 stronger pages

A page is merged when it is at least 5 weeks old, has (almost) no clicks, and answers the same question as another page that is stronger or is the natural home for it. Clicks and impressions are from 8 Nov – 13 Dec ("36d") and 21 Nov – 18 Dec ("28d").

| # | Weak page (removed, 301) | 36d clicks / impr. | Goes into (kept, made stronger) | 36d clicks / impr. | Why the same intent | What the stronger page gains |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | /blog/what-is-an-eway-bill | 0 / 8 | /eway-bill-guide | 1 / 102 | Both answer "what is an e-way bill"; the guide is the pillar the menu links to | A clear "What is an e-way bill?" opening, documents that travel with the goods, recent changes (14-digit number, 2FA) |
| 2 | /blog/how-eway-easy-simplifies-eway-bill-workflow | 0 / 728 | /how-it-works | 4 / 238 | Both explain how the app works | The before-and-after workflow, as a short section |
| 3 | /blog/avoid-errors-in-invoice-and-transport-details | 0 / 160 | /eway-bill-common-errors | 12 / 1,944 | Both are about avoiding and fixing e-way bill errors | "Fixable vs not fixable" table and the pre-dispatch checklist |
| 4 | /blog/eway-bill-interstate-movement-requirements | 1 / 443 | /blog/eway-bill-intrastate-movement-considerations, retitled "Inter-state vs intra-state e-way bill" | 6 / 891 | People search "e way bill requirement for intra state" and "for inter state" side by side | One page with an inter-state vs intra-state comparison table, IGST/place of supply, long-route validity |
| 5 | /blog/prepare-invoice-data-for-bulk-processing | 0 / 99 | /bulk-eway-bill-generation | 12 / 2,122 | Data preparation is a step of bulk generation | A "prepare your data first" checklist on the page that ranks for bulk |
| 6 | /blog/how-manufacturers-can-simplify-invoice-workflows | 0 / 16 | /solutions/manufacturers | 0 / 12 | Same reader (a manufacturer), same goal | One manufacturer page instead of three thin ones |
| 7 | /blog/digital-tools-for-indian-manufacturers | 0 / 9 | /solutions/manufacturers | (as above) | Same as row 6 | (as above) |
| 8 | /blog/eway-bills-for-wholesalers-and-distributors | 0 / 45 | /solutions/wholesalers-distributors | 1 / 15 | Same reader, same goal | The practical wholesaler sections |
| 9 | /blog/gstin-verification-what-to-check | 0 / 378 | /tools/gstin-validator | 1 / 30 | Searchers type "gstin verification", "gstin check", "verify gstin": they want the check itself | The tool page gets the guide below the tool: GSTIN structure, what a format check cannot tell you, what to check on the GST portal |
| 10 | /blog/cgst-sgst-igst-explained | 0 / 0 (no impressions in 2 months) | /blog/how-to-calculate-gst-on-sales-invoice | 0 / 142 | The calculation article already has "Choosing CGST + SGST or IGST" | The decision table and the input tax credit set-off example |
| 11 | /tools/gst-inclusive-exclusive-calculator | 0 / 60 | /tools/gst-calculator | 0 / 43 | Both add or remove GST from a price | The inclusive-to-exclusive formula and worked example |

How each merge is done:

1. Move only what is useful and still verified into the stronger page, in its own words; drop repeats. Facts follow `content/EDITORIAL_BRIEF.md`.
2. Delete the weak page and add a 301 in `firebase.json` to the exact section of the stronger page where it makes sense.
3. Update every internal link to the old URL (50 files link to them today, across content, components and `public/llms.txt`), so no link goes through a redirect.
4. The sitemaps update by themselves (the weak pages leave, the stronger pages get a new `updatedAt` and an update-history note).
5. vitest, next build, check:seo, check:links, deploy, IndexNow, commit and push.

Result: 121 → 110 URLs in the sitemaps, with no topic lost.

## 4. Not merging now (and why)

| Page | Data | Why kept |
| --- | --- | --- |
| /blog/how-to-update-vehicle-details-in-eway-bill | 8 / 976 | Earns its own clicks for "e way bill vehicle update". The Part A and Part B article links to it; the merge work adds a link from the correction guide too, so the two do not compete |
| /blog/invoice-vs-bill-vs-receipt, /blog/invoice-with-gst-vs-without-gst | 0 / 478, 4 / 715 | Different questions; published 6 Nov, too early to judge. Recheck in February |
| Template variants (GST purchase order, manufacturing purchase order, service invoice, wholesale invoice, courier and export commercial invoice) | 0–4 clicks each | Each has its own generator and format search; recheck in February |
| /eway-bill-faq | 2 / 210 | The FAQ hub is useful for AI answers; keep |
| GST return tools (GSTR-1 checker, GSTR-2B, GSTR-1 vs 3B, late fee, interest) | 0–1 clicks each | Working tools; judged in the Part 2 tools review instead |
| Pages published 15–20 Dec (e-invoice pages, e-way bill login, SKD/CKD) | — | Too new to judge |
| Blog category pages | 0–5 impr. | Listing pages, not articles; nothing to merge |

## 5. Risks

- A 301 passes most, not all, of a page's signals. Every page merged here has 0–1 clicks, so there is little to lose.
- Retitling the intra-state article to cover both directions changes what it ranks for; its URL stays, so its current queries keep a home.
- The December core update is still settling. Changes are spread out (one part at a time) so each can be measured.
