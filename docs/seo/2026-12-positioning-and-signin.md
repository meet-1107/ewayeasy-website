# Positioning, sign-in and security changes (December 2026)

Goal: make ewayeasy.in rank as **e-way bill + GST invoice software (web and Android)** and turn visits into
sign-ins. No URL was renamed or removed and no page was duplicated.

## Page map (one intent per URL)

| Search intent | URL |
| --- | --- |
| E-way bill & GST invoice software (brand + category) | `/` |
| E-way bill generator / software (commercial) | `/eway-bill-management-app` |
| Sales invoice generator (free tool, hands the draft to the app) | `/invoice-generator`, plus `/sales-invoice-templates` |
| E-way bill app (Android download) | `/download` |
| Audiences | `/solutions/*`, `/industries/*` |
| Price | `/pricing` |

## The offer: one constants file

`src/lib/offer.ts` holds every number and phrase: ₹5 per successfully generated e-way bill (1 credit = ₹1),
invoices free, no subscription, 5 free credits after the API login is verified, no mobile number needed, the
reassurance line under every CTA, and the only social-proof line allowed: **"250+ businesses use E-Way Easy"**
(owner-approved; 271 accounts with a business profile on 6 Dec 2026, rounded down). No ratings, review
quotes, logos or user counts anywhere else. `pricing.ts` reads its credit numbers from here.

## Pages changed

- **Homepage**: new title, description (183 chars, allowed by the `LONG_DESC_OK` exception in
  `scripts/check-seo.mjs`), H1 "Generate E-Way Bills & GST Sales Invoices Online", hero CTA, social proof,
  trust line, features labelled Web & Android / Android app, audiences, pricing, steps, FAQ (no FAQ schema),
  JSON-LD WebSite + SoftwareApplication (no aggregateRating). The old "Trusted by 100+" line and reviews were removed.
- **/eway-bill-management-app**: new title/description/H1, a "generate" section with 3 steps, a web vs Android table.
- **/invoice-generator**, **/download**, **/features**, **/pricing**, **/solutions/***, **/industries/[slug]**:
  copy updated for the web app, page-specific sign-in CTAs.
- **/tools/distance-calculator**: new title and description, links to the errors, expiry and generator pages.
- **Bulk and consolidated**: the web app now has both (`/app/eway-bill/bulk`, `/app/eway-bill/consolidate`).
  Every "Android only" / "no bulk" claim was rewritten. Bulk = tick saved invoices; there is still **no
  Excel/JSON file upload or ERP integration**, and the pages say so.
- No QR code was found on public pages (QR codes exist only inside the private web app).

## Sign-in system

| Piece | Where |
| --- | --- |
| `SignInButton` / `SignInCTA` (button, card, tool, banner) | `src/components/SignInCTA.tsx` |
| Links: `/register?src=<placement>` (`/login` for the header Sign in) | `src/lib/signin.ts` |
| Tool CTAs tied to the result ("Start free — put this amount on a GST invoice") | `src/lib/tool-cta.ts` |
| Guide CTAs matched to the topic (mid-article + end) | `src/lib/article-cta.ts` |
| Header "Start free", mobile sticky bar | `Header.tsx`, `StickyCTA.tsx` |
| Google One Tap | `src/components/GoogleOneTap.tsx` |
| Invoice-generator handoff | `src/lib/invoice-handoff.ts`, `src/webapp/handoff.ts` |

**Handoff**: "Save & generate e-way bill" on the free invoice generator stores the draft (buyer, items,
transport, notes; no bank details or logo) in sessionStorage for 24 h and opens
`/register?next=/app/sales-invoice/create?import=draft&import=draft`. A new user is sent from `/app/setup`
straight to the create page, which imports the draft into the editor and clears it.

**One Tap**: public pages only, not for signed-in visitors, loads 5 s after page load or on the first scroll,
7-day cooldown after a dismissal. The credential goes to Firebase `signInWithCredential`, then `/app/dashboard`.
Needs `NEXT_PUBLIC_GOOGLE_CLIENT_ID` (set in `.env.production`, the Web OAuth client of project ewb---generator).
**In Google Cloud Console → Credentials → that client, add `https://ewayeasy.in` and `https://www.ewayeasy.in`
to Authorized JavaScript origins**, or One Tap stays silent.

### Events (GA4)

| Event | Params |
| --- | --- |
| `sign_in_cta_click` | `placement`, `page` |
| `sign_in_start` | `method` (google, google_one_tap, email_otp, password, password_register), `src` |
| `sign_in_success` | `method`, `src` |
| `sign_up_complete` | `src` (fired when the first business is saved) |

`src` is the placement that brought the visitor (kept for the session). Placements follow
`home_hero`, `header`, `sticky_bar`, `tool_<slug>`, `guide-<slug>_mid` / `_end`, `solutions_<x>_hero` / `_footer`,
`industry_<slug>_hero` / `_footer`, `invoice_generator_handoff`, `one_tap`.

## Security hardening

- `firebase.json` and `vercel.json` (kept in sync), all pages: `Strict-Transport-Security: max-age=31536000; includeSubDomains`,
  `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`,
  `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()`,
  `Cross-Origin-Opener-Policy: same-origin-allow-popups` (keeps the Google sign-in popup working),
  `X-Frame-Options: DENY` and the CSP below. `/login`, `/register`, `/forgot-password` and `/app/**` repeat
  X-Frame-Options and the CSP in their own rules.
- CSP: `default-src 'self'`; scripts only from self, Google Identity (`accounts.google.com/gsi/client`),
  `apis.google.com`, `www.gstatic.com`, GTM and Clarity; connect only to the API (`ewb---generator.web.app`),
  Firebase Auth (`identitytoolkit`, `securetoken`, `www.googleapis.com`), Google Identity, Web3Forms, GA and Clarity;
  frames from `accounts.google.com`, `ewb---generator.firebaseapp.com`, `apis.google.com`; `object-src 'none'`,
  `frame-ancestors 'none'`. No bare `*`, no `'unsafe-eval'`. `'unsafe-inline'` stays for scripts because the static
  export inlines Next.js bootstrap and JSON-LD scripts.
- `next.config.mjs`: production builds remove `console.*` calls except `console.error`.
- Checked `src/webapp`: no token, Authorization header, API password or OTP is logged or sent to analytics
  (events carry only placement, page path, method and src). The One Tap failure log prints only the error code.
  The sign-in screens and the app carry `data-clarity-mask`, so Clarity recordings never show typed values.
