# Hindi pages: setup, first page, and what to translate next

Date: 20 Dec 2026
Status: **setup and the first page built (owner asked to start the Hindi work on 20 Dec 2026).** The next pages wait for the owner's OK.

## What is built

- **Route:** `content/hi/guides/<slug>.md` is served at `/hi/<slug>` (`src/app/hi/[guide]/page.tsx`). Each file names its English guide in `englishSlug`.
- **First page:** `/hi/eway-bill-cancellation`, written from the English guide (verified 20 Dec 2026), with every section of it and no new facts. Section anchors are the same as on the English page (`## हिंदी शीर्षक {#english-anchor}`).
- **Selector:** "English | हिंदी" in the header, only on a page that has the other version (the list comes from `content/hi/guides`). On phones only the other language shows. Clicks send a `language_switch` event.
- **Language tags:** `<html lang="hi-IN">` on /hi/ pages (set by `scripts/postbuild.mjs`, kept right after client navigation by `src/components/HtmlLang.tsx`); `lang="hi-IN"` on the article; Article markup with `inLanguage: hi-IN`; Open Graph locale `hi_IN`.
- **hreflang:** both versions carry `en-IN`, `hi-IN` and `x-default` (English). `check:seo` now fails the build when an hreflang target does not link back, or a /hi/ page lacks `lang="hi-IN"`.
- **Sitemap:** `sitemap-hi.xml`, listed in the sitemap index, so IndexNow picks up the Hindi pages.
- **Sign-up path:** the Hindi page has Hindi sign-in buttons. Placements `guide-hi-<slug>_mid`, `guide-hi-<slug>_end` and `article_sidebar_hi` show Hindi sign-ups separately in analytics.
- **Checks:** `src/lib/hindi-content.test.ts` fails if a Hindi guide has no English guide, is verified earlier than its English guide, lacks an anchor on a section, or links to a missing anchor.

## Why only a few pages at a time

Google's spam policies target pages made at scale without care. A few hand-written pages, each checked against its verified English page, are not that. Add pages where the first ones get impressions.

## Next pages, ranked

Search Console, last 28 days to 20 Dec 2026. Hindi searches are the Hindi or Hinglish queries in the same export. Sign-ups per page are not available to us yet: the new `_hi` placements start measuring them now.

| # | Hindi URL | English page: impressions, clicks, position | Hindi searches seen | Work |
|---|---|---|---|---|
| 1 | /hi/eway-bill-correction | 4,124, 25, 4.8 | ई वे बिल में सुधार; e way bill me correction kaise kare (position 3); gadi no kaise change kare; ई वे बिल में वाहन बदलें | guide only |
| 2 | /hi/eway-bill-distance-rules | 1,441, 2, 20.4 | पिन टू पिन दूरी (about 100 impressions in 8 searches) | guide only |
| 3 | /hi/eway-bill-generation | 1,104, 2, 18.9 | ई वे बिल कैसे जनरेट करें; e way bill kaise banaye | guide only |
| 4 | /hi/eway-bill-common-errors | 1,798, 11, 8.7 | ई वे बिल एरर | guide only |
| 5 | /hi/eway-bill-rules | 850, 9, 12.6 | gst rule 138 in hindi; जॉब वर्क ई वे बिल नियम | guide only |
| 6 | /hi/bulk-eway-bill-generation | 2,018, 12, 9.4 | ई वे बिल बल्क जनरेशन; बल्क ई वे बिल कैसे बनाएं | guide plus hreflang on its own page file |

Later, after these show impressions (each needs more code):
- Blog articles (needs a `/hi/blog/` route): Part A and Part B (2,959 impressions, 30 clicks), returns (2,373, 30), ₹50,000 limit (2,346, 7), who generates (1,525, 23).
- API login setup (4,153 impressions): the step most new users get stuck on, so Hindi help here may lift sign-ups that finish setup. It is a page file, not a guide.
- PIN distance calculator (107,005 impressions): the tool's labels and results would need Hindi too.
- FMCG searches in Hindi (119 impressions): first confirm which page Google shows for them.

## What I need from the owner

1. Read `/hi/eway-bill-cancellation`. Is the Hindi natural enough, or should it be simpler or more Hinglish?
2. OK the next pages (1 to 6 above), or change the list.
3. Ideally, one person who reads Hindi well checks each page.
