# Growth plan: 1,000 organic clicks a month and more sign-ups

Written 15 Dec 2026 from the Search Console export (8 Nov – 13 Dec 2026) and a review of every guide and article. Projections below are estimates with their assumptions stated; Search Console is the measure.

## Where we are

- 457 clicks in 36 days: about 13 a day, 380 a month. Best week: about 22 a day.
- 137,204 impressions. 83% come from PIN-to-PIN distance searches, where CTR is 0.04%.
- India: 452 of 457 clicks. Desktop 300 clicks, mobile 155 (desktop = office and dispatch desks).
- Content is not thin: guides and articles run 800–3,300 words with sources, FAQs and verified dates. The gaps are search intent, titles, missing topics and sources outside our own site.

## The path to 1,000 clicks a month (about 33 a day)

| Lever | Impressions now | Assumption | Extra clicks a day |
| --- | --- | --- | --- |
| Distance calculator: better title, portal steps, tables | ~2,470 a day | CTR from 0.05% to 0.5% | ~10 |
| Pages ranking 4–11 (correction, Part A/B, limit, returns, errors, bulk, who generates, cancellation, expired) | ~550 a day | Move 2–3 places up; CTR from ~1% to ~3% | ~10–12 |
| E-way bill login guide (restored URL) | ~135 a day on login searches | CTR 2% | ~3 |
| New pages for uncovered searches (bulk tool, SKD/CKD, app download, Hindi, state limits) | — | Low competition | ~3–5 |
| Today's baseline | | | 13–20 |
| **Total** | | | **~40–50** |

Expect 2–4 months for new and changed pages to settle. Google's December 2026 core update was pre-announced, and it can move rankings either way.

## Done on 15 Dec 2026 (not yet deployed)

1. Distance calculator: new title and H1, portal steps (checked live), a table of 12 common routes, validity table, 9 FAQs.
2. New e-way bill login guide at /eway-bill-login (the URL was 404 with 850 impressions).
3. 301 redirects for four other 404 URLs that Google still listed.
4. Bulk page: the portal path Tools → Bulk Generation Tools, the five official tools with dates, and a section for the "Please download the new version of Bulk e-Waybill generation tool" message. About 600 impressions in 5 weeks searched for this, at position ~9.
5. New article: e-way bill for SKD/CKD and lots, with a worked example and Hindi summary. These searches sit at positions 15–26 with no page of their own (~220 impressions).
6. Download page retitled "E-Way Bill App Download for Android & PC". Searches like "e way bill app", "eway bill app download for pc" and "e way bill mobile app" are high-intent sign-up traffic. Added an FAQ for PC (web app).
7. llms.txt: new pages, the main e-way bill articles and the official profiles.
8. Social profiles in the footer, About page and JSON-LD sameAs.

## Next 30 days, in order

1. **Deploy, then request indexing** in Search Console for the changed pages. The deploy script already pings IndexNow (Bing, Yandex).
2. **Bing Webmaster Tools**: sign in, import the site from Search Console and submit the sitemap. ChatGPT search and Microsoft Copilot draw on Bing's index, so this is the cheapest step for AI visibility.
3. **Exact error messages as headings** on /eway-bill-common-errors. People paste the portal's error text into Google, for example "invalid fromgstn, pls check the correctness of gstin" and "if document no. is prefixed with 0 or / or - characters". Each one can rank, and these readers are stuck, so they are sign-up prospects.
4. **Title tests on pages ranking 4–11**, one change at a time, 14 days each: /eway-bill-correction (4,089 impressions, 0.7% CTR at 4.8), /blog/eway-bill-limit-50000-threshold-exceptions (2,358, 0.3% at 6.2), /eway-bill-common-errors, /eway-bill-cancellation.
5. **State-wise e-way bill limits** (intra-state thresholds differ by state). A high-demand topic, but every figure must come from that state's own notification. Research it from official sources only, never from blogs.
6. **Hindi pages** for searches already showing up: FMCG e-way bill impact (~170 impressions, partly Hindi), consolidated e-way bill meaning in Hindi, Rule 138 in Hindi, ई-वे बिल में सुधार. Start with Hindi versions of the 3 most-visited guides.
7. **Transporters**: /solutions/transporters ranks 34.9. Strengthen it with Part B updates, consolidated e-way bills, TRANSIN enrolment and "can transporter generate e-way bill" (position 7.1).

## Showing up in ChatGPT, Claude, Gemini and Perplexity

How they choose sources:

- **Google Gemini and AI Overviews** use Google's index, so normal SEO decides.
- **ChatGPT search and Copilot** rely heavily on Bing's index. Bing Webmaster Tools and IndexNow matter.
- **Perplexity** crawls with its own bot and uses search indexes. It favours pages that answer directly with tables, numbers and dates.
- **Claude** cites pages found through web search, so being indexed and mentioned widely is what counts.

What the site already does right: robots.txt allows every crawler; llms.txt describes the product and lists pages; structured data (Organization with sameAs, FAQ, WebApplication); a quick answer at the top of each guide; "last verified" dates and official sources.

What is missing is outside the site. Assistants recommend a product when many independent sources mention it. When someone asks "best e-way bill software for small business", the answer is built from lists, reviews and discussions on other sites. To get there:

1. **Software directories**: list E-Way Easy on G2, Capterra, SaaSworthy, Techjockey and AlternativeTo, with the same name, description and links everywhere.
2. **Google Play reviews**: ask real users after a successful e-way bill. Never write or buy reviews.
3. **Answer real questions** on Quora and Reddit (r/IndiaTax, r/IndianStartups, GST groups). Help first, link only where it fits, and say you work on E-Way Easy.
4. **YouTube**: Shorts with a link in the description and the pinned comment (the Shorts plan is already in the social playbook). Long-form how-to videos (portal steps, Part B update) get cited too.
5. **Comparison articles on other sites**: ask CA bloggers and GST educators to review the app. Offer free credits for an honest review and disclose it.
6. **Local press**: the founder story (village in Gujarat, built on one laptop) suits Gujarati and business news sites.
7. **Check monthly**: ask each assistant "best e-way bill software for small business in India" and "how to generate e-way bill from invoice on mobile", and note whether E-Way Easy appears and which page is cited.

## More sign-ups from the same traffic

- In GA4, compare sign-ups by landing page (`src=` on the register links) after 2 weeks of the new pages. Put effort where visitors convert, not only where they arrive.
- The distance tool, the bulk page (skip Excel) and the login guide (looking for E-Way Easy?) now have a direct next step. Check these three first.
- Desktop users are two-thirds of clicks: the web app is the main sign-up path, so keep "works on PC, no download" visible.

## What not to do

- No bulk AI pages for every city ("e-way bill Surat"), no bought links, no copied competitor text. These hurt after Google's spam updates.
- No invented numbers, reviews or partnerships, here or on directories.
