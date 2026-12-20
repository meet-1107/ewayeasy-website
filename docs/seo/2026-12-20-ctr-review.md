# Search Console review, 20 Dec 2026: low clicks, which pages to fix

Status: **approved by the owner on 20 Dec 2026 for the 7 pages in section 3; those changes went live on 20 Dec.** The byline date change in section 4 was approved later the same day and shipped with them: the byline shows one date (Updated, or Published if never updated), and the first-publication date sits in the author box at the end and stays in the JSON-LD. The validity guide got one small link fix (it now points to the expired-bill article instead of suggesting a fresh e-way bill).

Sources: Search Console exports "Performance on Search" (web) downloaded 12 Dec (last 28 days, 12 Nov – 9 Dec), 15 Dec (last 3 months, 8 Nov – 13 Dec) and 20 Dec (last 28 days, 21 Nov – 18 Dec). The exports have no comparison columns, so periods are compared across the three files. Google results were checked on 20 Dec 2026 (google.com, gl=in, hl=en, signed-out browser). One check from one browser is a snapshot, not a ranking report.

Pages added on 20 Dec (e-invoice pages, the Short on /eway-bill-api-setup) are too new for this data and are not judged here.

## 1. What the data says

| Week | Clicks | Impressions | CTR | Avg. position |
| --- | --- | --- | --- | --- |
| 21 – 27 Nov | 127 | 23,988 | 0.53% | 9.4 |
| 28 Nov – 4 Dec | 142 | 60,211 | 0.24% | 8.3 |
| 5 – 11 Dec | 136 | 42,770 | 0.32% | 9.4 |
| 12 – 18 Dec | **72** | 32,996 | 0.22% | 9.4 |

- Clicks held at about 20 a day until 9 Dec, then halved (about 10 a day from 10 Dec).
- **Google's December 2026 core update ran 2 – 18 Dec, and a spam update ran 8 – 9 Dec.** The fall starts the day after the spam update. Google says to wait about a week after a core update ends before judging Search Console data.
- On 20 Dec, pages whose 28-day average position was 2 – 6 were not on page 1 for their main query:

  | Query | 28-day avg. position | Seen on 20 Dec |
  | --- | --- | --- |
  | e way bill correction | 2.6 | not in the top 20 |
  | e way bill limit 50000 including gst or not | 4.5 | #18 |
  | who can generate e way bill | 5.9 | #11 (the old redirected tool URL, not the article) |
  | part a and part b of e way bill | 6.3 | not on page 1 |
  | pin to pin distance | 7.8 | not on page 1 (both official portals hold #1 and #2) |

  So part of the 28-day averages is already out of date. A title change alone will not win back lost positions; the content has to answer better than what replaced us.
- **83% of impressions are PIN-to-PIN distance searches** (/tools/distance-calculator: 107,005 impressions, 50 clicks, 0.05% CTR). The official portals hold the top two places, so most of these searchers go straight there. The page was rewritten on 15 Dec; it is left alone until mid-January.
- **About 4,000 impressions are "easy way bill", "easy eway bill", "easy eway bill login"** at positions 5 – 9 with almost no clicks. These belong to a different product ("Easy way Bills" at app.easywaybill.in) and to people mistyping "e-way bill". Not our brand demand; not worth chasing.
- **Our snippet shows an old date.** For the ₹50,000 query Google shows our article as "16 Oct 2026" (the published date in the byline), while page-1 results show 6 – 11 Dec 2026 dates (Taxmann "Last Updated on 8 December, 2026", Quicko, Billux, Panapo, JustStart "5 days ago").

### High impressions, low CTR (28 days to 18 Dec)

| Page | Impr. | Clicks | CTR | Pos. | Note |
| --- | --- | --- | --- | --- | --- |
| /eway-bill-correction | 4,124 | 25 | 0.61% | 4.8 | worst gap for its position |
| /eway-bill-api-setup | 4,153 | 3 | 0.07% | 9.0 | brand-first title |
| /blog/eway-bill-part-a-and-part-b-explained | 2,959 | 30 | 1.01% | 5.4 | |
| /blog/eway-bill-limit-50000-threshold-exceptions | 2,346 | 7 | 0.30% | 6.5 | slipped from 5.8 |
| /blog/eway-bill-returns-and-special-transactions | 2,373 | 30 | 1.26% | 5.6 | OK for now |
| /blog/who-is-responsible-for-generating-eway-bill | 1,525 | 23 | 1.51% | 5.5 | |
| /blog/what-to-do-when-eway-bill-expires | 985 | 8 | 0.81% | 9.1 | slipped from 7.7 |
| /eway-bill-cancellation | 969 | 5 | 0.52% | 12.1 | slipped from 10.2 |
| /eway-bill-validity | 342 | 1 | 0.29% | 26.6 | slipped from 21.5 |

## 2. What ranking competitors do that we don't

Copy the approach, never the words.

1. **The title is the searcher's question or verb.** "Can an e-way bill be edited?", "How to Modify, Reject and Cancel", "Who Can Generate an E-Way Bill?", "Generate API User ID and Password". Our titles often lead with our framing ("What You Can Change", "Connect E-Way Easy Safely").
2. **Numbered portal steps near the top.** Snippets show "Step 1: Log in… Step 2: …" (Bajaj Finserv, Masters India, Saral, HostBooks, GSTZen).
3. **Question H2s that mirror People Also Ask.** Taxmann's limit article is ten numbered question headings plus "Quick answers". PAA on our topics: "Can an e-way bill be edited?", "What happens if a wrong e-way bill is generated?", "Is Part B compulsory?", "Can anyone generate an e-way bill?", "Is an e-way bill required for less than 50 km?", "How many times can we extend?", "What happens if I forgot to cancel?", "How to generate API ID for e-way bill?".
4. **Fresh, visible "updated" date.** Page-1 results show December dates; ours shows October.
5. **AI Overviews on every query checked.** They quote one-line rules and worked numbers (for example "₹45,000 + ₹9,000 GST = ₹54,000, so a bill is needed"). Our pages already open with a quick answer; the gap is that the exact question and the one-line answer sit lower than the H1.
6. **Video results** show for "how to edit", "cancel after 24 hours" and "create API user". We have a Short only for the API login and for generation.
7. **State-wise limit lists** (Taxmann, Bajaj, Billux) win the limit query. Our editorial brief forbids state figures unless each comes from that state's notification, so this is a separate research task (section 6).

What we already do better and keep: decision tables, worked examples, official sources, FAQ markup, honest limits.

## 3. Pages to change (7) and the proposed changes

Every change is a real content edit, so `updatedAt` changes, and `verifiedAt` changes only where facts are re-checked against official sources that day. Facts only from `content/EDITORIAL_BRIEF.md` and the official portal pages.

### 3.1 /eway-bill-correction (guide)
- **Target:** "e way bill correction", "how to edit e way bill"; also "can e way bill be edited", "edit e way bill part a", "e way bill me correction kaise kare".
- **Title:** E-Way Bill Correction: Edit Part B, Fix Part A Mistakes
- **Meta:** Can an e-way bill be edited? Only Part B, the transporter and validity. Wrong Part A? Cancel within 24 hours and generate again. Steps and a fix table.
- **On page:** move the "mistake → fix" decision table right under the quick answer; add numbered portal steps for updating Part B (checked against the official user manual); rename sections as questions ("Can an e-way bill be edited after 24 hours?", "What if the mistake is found after 24 hours?"); a short Hindi summary for "correction kaise kare"; FAQ "What happens if a wrong e-way bill is generated?".
- **Sign-ups:** one line under the quick answer: in E-Way Easy, Update Part B, Extend and Cancel are on each e-way bill, 5 credits each, refunded if the portal refuses (link to /eway-bill-management-app).

### 3.2 /blog/eway-bill-limit-50000-threshold-exceptions
- **Target:** "e way bill limit", "e way bill limit 50000 including gst or not".
- **Title:** E-Way Bill Limit 2026: Is ₹50,000 With or Without GST?
- **Meta:** With GST: taxable value + GST + cess, minus exempt items on the same invoice. Worked examples, cases needing a bill at any value, and the 50 km rule.
- **On page:** quick answer with one worked number line; question H2s ("Is the limit with or without GST?", "Per invoice or per vehicle?", "Is an e-way bill needed below ₹50,000?", "Is it needed for less than 50 km?": the value rule does not depend on distance; only Part B can be skipped for the 50 km intra-state leg); a value-check table; state section stays general (check your state's notification) until section 6 is done.
- **Sign-ups:** link the free e-way bill eligibility checker in the quick answer; add a topic CTA rule for limit/threshold articles in `src/lib/article-cta.ts`.

### 3.3 /blog/eway-bill-part-a-and-part-b-explained
- **Target:** "part a and part b of e way bill", "e way bill part b", "what is part b in e way bill".
- **Title:** E-Way Bill Part A and Part B: Meaning, Fields, Example
- **Meta:** Part A holds the invoice, GSTINs, PIN codes, HSN and value; Part B the vehicle or LR number. Is Part B compulsory, who fills each, and how to update it.
- **On page:** side-by-side Part A / Part B field table at the top; question H2s "Is Part B compulsory?", "How to fill only Part A?" (Part-A slip, from the official FAQ), "How to update Part B?"; two more real FAQs.
- **Sign-ups:** existing Part B CTA; one line on Part B updates from the phone.

### 3.4 /blog/who-is-responsible-for-generating-eway-bill
- **Target:** "who can generate e way bill", "who generates e way bill", "can transporter generate e way bill".
- **Title:** Who Can Generate an E-Way Bill? Seller, Buyer or Transporter
- **Meta:** The seller or buyer who causes the movement, or the transporter if neither has. Who generates in 6 common cases, unregistered parties, and who can cancel.
- **On page:** "situation → who generates" table moved to the top; question H2 "Can a transporter generate an e-way bill?"; FAQ "Can anyone generate an e-way bill?".
- **Sign-ups:** default e-way bill CTA; mention transporters can update Part B in the app.

### 3.5 /blog/what-to-do-when-eway-bill-expires (+ a link fix on /eway-bill-validity)
- **Target:** "e way bill expired what to do", "e way bill expired in transit", "extend e way bill after expiry".
- **Title:** E-Way Bill Expired? What to Do (In Transit, After 8 Hours)
- **Meta:** Expired before dispatch, on the road, or past the 8-hour window? What to do in each case, how to extend on the portal, how many times, and the 360-day cap.
- **On page:** a three-case decision table at the top (not yet dispatched / in transit within 8 hours / past the window); question H2s from PAA ("How many times can it be extended?"); the validity guide keeps the calculation and links here for "what to do", so the two pages stop competing.
- **Sign-ups:** existing extend/expiry CTA.

### 3.6 /eway-bill-cancellation (guide)
- **Target:** "e way bill cancellation time limit", "how to cancel e way bill after 24 hours".
- **Title:** E-Way Bill Cancellation: Time Limit, Steps, After 24 Hours
- **Meta:** Cancel within 24 hours of generation if the goods have not moved and it is not verified. Portal steps, who can cancel, and what to do after 24 hours.
- **On page:** the 24-hour rule and the "after 24 hours" answer in the first screen; new short section "Forgot to cancel?" (PAA), within the brief's rules (recipient rejection within 72 hours, no invented penalties).
- **Sign-ups:** existing cancel CTA.

### 3.7 /eway-bill-api-setup (product page)
- **Target:** "e way bill api login", "create api user e way bill", "e way bill api username password".
- **Title:** E-Way Bill API Login: Create API Username and Password
- **Meta:** Create the e-way bill API login on the official portal in 5 steps (Registration → For GSP), see what the username looks like, then connect E-Way Easy.
- **On page:** the five written portal steps the app already sends to CAs (Registration → For GSP → OTP → choose our GSP → username and password), next to the Short; what the API username looks like (the grey part + `_API_` + your letters) and the three most common mistakes (GSTIN, e-mail or normal portal login typed instead); "send these steps to your CA" line; FAQ "How to generate API ID for e-way bill?". This matches what the app's data showed: most failed logins never used an `_API_` username.
- **Sign-ups:** this is the step where most people give up, so the page ends with "already have it? add it in E-Way Easy" (web and Android).

## 4. One small template change (all guides and articles)

Show "Updated <date>" in the byline instead of "Published <date> · Updated <date>", with the published date kept in the JSON-LD and moved to the article footer. Google picks the most visible date for the snippet; today it shows October. `updatedAt` only changes when the content really changes, so this stays honest.

## 5. Not changing now, and why

- /tools/distance-calculator, /eway-bill-login, bulk, errors and generation guides: rewritten on 15 Dec; judge them in January.
- Homepage: its low-CTR queries are the other "Easy way Bills" product.
- Returns/SKD article: fine at 1.26% CTR; the new SKD/CKD article covers that query group.
- New e-invoice pages: too new.

## 6. Follow-ups that need the owner

1. **State-wise intra-state e-way bill limits**: the query family where competitors win. Only from each state's official notification, with links; owner decides if worth it.
2. **GSC check**: Pages tab, "Compare last 7 days vs previous 7 days", around 28 Dec (a week after the core update ended), and 14 days after these edits go live.
3. **Short videos** for "update Part B" and "cancel an e-way bill": these queries show video results.

## 7. How we will measure

Compare 21 Dec – 3 Jan with 7 – 20 Dec for each of the 7 URLs (CTR and position), knowing Christmas–New Year traffic is usually lower. Google has also previewed a January 2027 core update.

Sources: [Search Engine Roundtable: December 2026 core update done](https://www.seroundtable.com/google-december-2026-core-update-done-42784.html), [Search Engine Journal: started 2 Dec](https://www.searchenginejournal.com/google-december-2026-core-update-rollout/601825/), [ppc.land: started 14 days before announced](https://ppc.land/google-started-its-december-core-update-14-days-before-saying-so/).
