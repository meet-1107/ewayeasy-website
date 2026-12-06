import Link from 'next/link';
import BlogCard from '@/components/BlogCard';
import JsonLd from '@/components/JsonLd';
import DispatchAnimation from '@/components/DispatchAnimation';
import PlayBadge from '@/components/PlayBadge';
import Reveal from '@/components/Reveal';
import SignInCTA, { SignInButton } from '@/components/SignInCTA';
import { Phone } from '@/components/AppGraphics';
import { TruckArtBand } from '@/components/HighwayKit';
import { getAllPosts, toSummary } from '@/lib/content';
import { OFFER, OFFER_TEXT, RUPEES_PER_EWAY_BILL, SOCIAL_PROOF } from '@/lib/offer';
import { PRICING, formatPaise } from '@/lib/pricing';
import { pageMeta, softwareAppLd, websiteLd } from '@/lib/seo';

// Positioning of 6 Dec 2026 (docs/seo/2026-12-positioning-and-signin.md; register: docs/metadata-register.md).
export const metadata = pageMeta({
  title: 'E-Way Bill & GST Invoice Generator Software Online | E-Way Easy',
  description:
    'Generate GST E-Way Bills and create Sales Invoices online with E-Way Easy. Manage invoices, transport details and E-Way Bills from your mobile or desktop. Simple, fast and affordable.',
  path: '/',
});

const SOLUTIONS = [
  {
    tag: 'E-Way Bill Generator',
    title: 'Generate e-way bills without the portal routine',
    text: 'Part A comes from your invoice, the road distance from the PIN codes, Part B from the vehicle you enter. Generate on the official e-way bill system, then update Part B, extend or cancel when plans change.',
    href: '/eway-bill-management-app',
    cta: 'E-way bill generator software',
  },
  {
    tag: 'GST Sales Invoice Generator',
    title: 'GST sales invoices with a live preview, free',
    text: 'Pick the buyer and products, and CGST/SGST or IGST is worked out on every line as you type. Print or save the PDF. Making invoices never uses credits.',
    href: '/invoice-generator',
    cta: 'GST invoice generator',
  },
  {
    tag: 'Invoice → E-Way Bill',
    title: 'One invoice, one click to the e-way bill',
    text: 'No retyping GSTINs, HSN codes or values into a second system. The e-way bill is made from the saved invoice, so the two always match.',
    href: '/eway-bill-vs-sales-invoice',
    cta: 'How invoice and e-way bill relate',
  },
];

type Where = 'both' | 'android';
const FEATURES: { title: string; text: string; where: Where; href?: string }[] = [
  { title: 'Sales invoice with live preview', text: 'Tax invoice, bill of supply or delivery challan; totals, tax split and amount in words update as you type.', where: 'both', href: '/invoice-generator' },
  { title: 'E-way bill generation', text: 'Generate from the saved invoice: review Part A, add the vehicle in Part B, submit to the official system.', where: 'both', href: '/eway-bill-generation' },
  { title: 'Part-B update, extend, cancel', text: 'Change the vehicle, extend validity near expiry, or cancel within 24 hours.', where: 'both', href: '/eway-bill-management-app' },
  { title: 'Multiple GSTINs, one account', text: 'Keep each GST registration of your business with its own invoice series.', where: 'both' },
  { title: 'Buyer details from the GSTIN', text: 'Type the buyer’s GSTIN and their registered name, address and state fill in.', where: 'both', href: '/tools/gstin-validator' },
  { title: 'Parties and products', text: 'Save buyers and products with HSN and GST rate once; pick them on every invoice.', where: 'both', href: '/blog/hsn-codes-practical-guide' },
  { title: 'Distance from PIN codes', text: 'Road distance is filled from the dispatch and delivery PIN codes; you can still edit it.', where: 'both', href: '/tools/distance-calculator' },
  { title: 'PDF, print and WhatsApp share', text: 'Print or save the invoice and e-way bill as PDF and share the details on WhatsApp.', where: 'both' },
  { title: 'Reports and wallet', text: 'Sales and e-way bill reports; add credits by UPI on the web or Google Play on Android.', where: 'both', href: '/pricing' },
  { title: 'Invoice PDF import', text: 'Made the invoice in Tally or other software? Import the PDF and review what the app read.', where: 'android', href: '/invoice-pdf-to-eway-bill' },
  { title: 'Bulk e-way bills', text: 'Tick saved invoices and their e-way bills are generated one after another, each with the same checks.', where: 'both', href: '/bulk-eway-bill-generation' },
  { title: 'Consolidated e-way bill', text: 'Combine e-way bills travelling in one vehicle into one consolidated e-way bill.', where: 'both', href: '/consolidated-eway-bill' },
];

const AUDIENCES = [
  { title: 'Traders, wholesalers & distributors', text: 'Daily dispatches to many buyers: invoice and e-way bill in one flow, with saved parties and products.', href: '/solutions/wholesalers-distributors' },
  { title: 'Manufacturers', text: 'Factory dispatches, job work and stock transfers with the right document and HSN every time.', href: '/solutions/manufacturers' },
  { title: 'Transporters', text: 'Part-B vehicle updates en route, extensions near expiry and the driver’s copy on WhatsApp.', href: '/solutions/transporters' },
  { title: 'CAs & accountants', text: 'Help clients set up the API login and keep invoices and e-way bills consistent.', href: '/solutions/accountants' },
  { title: 'Any GST-registered business', text: 'Shops, D2C sellers and service firms that move goods worth more than ₹50,000.', href: '/industries' },
];

const STEPS = [
  { title: 'Sign in', text: 'Continue with Google, or get a 6-digit code by e-mail. No mobile number needed.' },
  { title: 'Add your business', text: 'Enter your GSTIN; registered details fill in. Add more GSTINs any time.' },
  { title: 'Connect the e-way bill API login', text: `A step-by-step guide shows how to create it on the portal. ${OFFER.freeCreditsAfterApiLogin} free credits once it is verified.` },
  { title: 'Create the sales invoice', text: 'Pick the buyer and products; check the live preview. Saving it is free.' },
  { title: 'Generate the e-way bill', text: `Review Part A, add the vehicle, submit. ${OFFER.creditsPerEwayBill} credits only if it is generated.` },
  { title: 'Share and manage', text: 'Print or save the PDF, share on WhatsApp, and update Part B, extend or cancel later.' },
];

const FAQ: { q: string; a: string }[] = [
  {
    q: 'What is E-Way Easy?',
    a: 'E-Way Easy is software for making GST sales invoices and generating e-way bills from them. It runs in your browser at ewayeasy.in and as an Android app, with one account and the same data on both.',
  },
  {
    q: 'Is E-Way Easy the government e-way bill portal?',
    a: 'No. E-Way Easy is an independent product. E-way bills are generated on the official e-way bill system through your own e-way bill API login; the government portal is ewaybillgst.gov.in.',
  },
  {
    q: 'How much does it cost?',
    a: `${OFFER_TEXT.perBillLong}. Invoices are free and there is no subscription. If the portal rejects a request, the credits go back to your wallet.`,
  },
  {
    q: 'Do I get anything free to start?',
    a: `Yes. Signing up and making invoices is free, and you get ${OFFER_TEXT.freeCredits}, enough for your first e-way bill.`,
  },
  {
    q: 'Can I use it on my computer and my phone?',
    a: 'Yes. Sign in on the website from any desktop or laptop browser, and in the Android app on your phone. Invoices, parties, products and e-way bills sync between them.',
  },
  {
    q: 'What is the e-way bill API login and why do I need it?',
    a: 'It is a username and password you create once on the e-way bill portal for software like E-Way Easy. E-Way Easy uses it to file your e-way bills on the official system. The app includes a step-by-step guide.',
  },
  {
    q: 'Can I generate an e-way bill from an invoice made in another software?',
    a: 'In the Android app you can import the invoice PDF and review the details it read before generating. On the web, create the invoice in E-Way Easy, which takes a minute with saved parties and products.',
  },
  {
    q: 'Can I update the vehicle number, extend or cancel an e-way bill?',
    a: 'Yes, on the web and in the Android app: update Part B with a new vehicle, extend validity near expiry, or cancel within 24 hours of generation. Each is filed on the official system.',
  },
  {
    q: 'Does it generate e-way bills in bulk or e-invoices (IRN)?',
    a: 'Bulk: yes, from your saved invoices. Tick the invoices and E-Way Easy generates their e-way bills one after another, each checked like a single bill and charged only when it is generated. There is no Excel or JSON file upload. E-invoices (IRN): no, E-Way Easy does not create e-invoices.',
  },
  {
    q: 'Do I need a mobile number to sign up?',
    a: 'No. Sign in with Google or with a code sent to your e-mail. The phone number in business details is optional.',
  },
];

const GUIDES = [
  { title: 'How to generate an e-way bill', href: '/eway-bill-generation' },
  { title: 'E-way bill validity: 1 day per 200 km', href: '/eway-bill-validity' },
  { title: 'Documents required for e-way bill', href: '/documents-required-for-eway-bill' },
  { title: 'E-way bill vs tax invoice', href: '/eway-bill-vs-sales-invoice' },
  { title: 'GST invoice rules', href: '/gst-invoice-rules' },
  { title: 'E-way bill error codes and fixes', href: '/eway-bill-common-errors' },
];

const TOOLS = [
  { title: 'Free GST invoice generator', href: '/invoice-generator' },
  { title: 'PIN to PIN distance & validity', href: '/tools/distance-calculator' },
  { title: 'GST calculator', href: '/tools/gst-calculator' },
  { title: 'GSTIN validator', href: '/tools/gstin-validator' },
  { title: 'E-way bill eligibility checker', href: '/tools/eway-bill-eligibility-checker' },
  { title: 'HSN code lookup', href: '/tools/hsn-code-lookup' },
];

const Badge = ({ where }: { where: Where }) => (
  <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold ${where === 'both' ? 'bg-brand-50 text-brand-700' : 'bg-amber-100 text-amber-800'}`}>
    {where === 'both' ? 'Web & Android' : 'Android app'}
  </span>
);

export default function Home() {
  const posts = getAllPosts().slice(0, 3).map(toSummary);
  const packs = PRICING.creditPacks.slice(0, 3);

  return (
    <>
      <JsonLd data={[websiteLd(), softwareAppLd()]} />

      {/* Hero */}
      <section className="relative overflow-hidden bg-brand-900 text-white">
        <div aria-hidden className="absolute inset-0 bg-hero-grid" />
        <div aria-hidden className="absolute -left-40 top-40 h-96 w-96 rounded-full bg-brand-500/30 blur-3xl" />
        <div className="container relative grid items-center gap-12 pb-24 pt-12 md:pb-28 md:pt-16 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <p className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/15 px-3 py-1 text-xs font-semibold text-emerald-200 ring-1 ring-emerald-300/30">
              E-way bill + GST invoice software · web &amp; Android
            </p>
            <h1 className="mt-5 font-display text-4xl font-extrabold leading-[1.08] md:text-[3.4rem]">
              Generate E-Way Bills &amp; <span className="text-amber-400">GST Sales Invoices</span> Online
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-brand-100/90">
              Create the GST sales invoice, then generate the e-way bill from it on the official system: Part A from the invoice,
              distance from the PIN codes, Part B from your vehicle. Update, extend or cancel later, from your desktop or phone.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <SignInButton placement="home_hero" size="lg" />
              <Link href="/invoice-generator" className="btn-ghost-dark px-5 py-3.5">Create sales invoice</Link>
            </div>
            <p className="mt-4 text-sm font-semibold text-white">{SOCIAL_PROOF}</p>
            <ul className="mt-5 flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-brand-100/85">
              {OFFER_TEXT.trustLine.map((t) => (
                <li key={t} className="flex items-center gap-1.5"><span aria-hidden className="text-amber-400">✓</span>{t}</li>
              ))}
            </ul>
            {/* Many visitors search "e-way bill login" looking for the government portal: point them there honestly. */}
            <p className="mt-5 text-xs text-brand-100/70">
              Looking for the government e-way bill login? That is{' '}
              <a href="https://ewaybillgst.gov.in/" target="_blank" rel="noopener" className="font-semibold text-white underline">ewaybillgst.gov.in</a>.
              E-Way Easy is independent software that files there with your API login.
            </p>
          </div>
          <div className="mx-auto w-full max-w-[540px]">
            <DispatchAnimation className="mx-auto w-full overflow-hidden rounded-[2rem] shadow-lift" />
          </div>
        </div>
        <TruckArtBand className="absolute inset-x-0 bottom-0" />
      </section>

      {/* Problem → solution */}
      <section className="section" aria-labelledby="solution-h">
        <div className="container">
          <div className="mx-auto max-w-3xl text-center">
            <p className="eyebrow">The everyday problem</p>
            <h2 id="solution-h" className="h2 mt-3">One invoice in, a valid e-way bill out</h2>
            <p className="mt-4 text-ink-soft">
              The truck is waiting, and the e-way bill still means retyping the invoice into the portal, working out the distance
              and hunting for HSN codes. E-Way Easy keeps the invoice and the e-way bill in one place.
            </p>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {SOLUTIONS.map((s) => (
              <Link key={s.tag} href={s.href} className="group flex flex-col rounded-[1.5rem] border border-brand-900/10 bg-white p-6 shadow-card transition hover:-translate-y-1 hover:shadow-lift">
                <span className="text-xs font-extrabold uppercase tracking-[0.14em] text-brand-600">{s.tag}</span>
                <h3 className="mt-2 font-display text-xl font-bold text-ink">{s.title}</h3>
                <p className="mt-2 flex-1 text-[15px] leading-7 text-ink-soft">{s.text}</p>
                <span className="mt-4 text-sm font-semibold text-brand-700">{s.cta} <span aria-hidden className="inline-block transition group-hover:translate-x-0.5">→</span></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <Reveal>
        <section className="section bg-white" aria-labelledby="features-h">
          <div className="container">
            <p className="eyebrow">Features</p>
            <h2 id="features-h" className="h2 mt-2 max-w-3xl">Everything for GST invoices and e-way bills</h2>
            <p className="mt-3 max-w-3xl text-ink-soft">Each feature says where it works today: in the web app at ewayeasy.in, in the Android app, or both.</p>
            <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((f) => {
                const body = (
                  <>
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-display text-lg font-bold text-ink">{f.title}</h3>
                      <Badge where={f.where} />
                    </div>
                    <p className="mt-2 text-[15px] leading-7 text-ink-soft">{f.text}</p>
                  </>
                );
                return (
                  <li key={f.title}>
                    {f.href ? (
                      <Link href={f.href} className="block h-full rounded-[1.25rem] border border-brand-900/10 bg-cream p-5 transition hover:border-brand-500">{body}</Link>
                    ) : (
                      <div className="h-full rounded-[1.25rem] border border-brand-900/10 bg-cream p-5">{body}</div>
                    )}
                  </li>
                );
              })}
            </ul>
            <p className="mt-6 text-sm text-ink-soft">
              Not included: bulk e-way bill generation, e-invoices (IRN) and multi-user team logins. See the{' '}
              <Link href="/features" className="font-semibold text-brand-700 underline">full feature list</Link>.
            </p>
          </div>
        </section>
      </Reveal>

      {/* Mobile + desktop */}
      <Reveal>
        <section className="section" aria-labelledby="sync-h">
          <div className="container grid items-center gap-12 lg:grid-cols-[1fr_auto]">
            <div>
              <p className="eyebrow">Mobile &amp; desktop</p>
              <h2 id="sync-h" className="h2 mt-2">Start on the desk, finish on the road</h2>
              <p className="mt-4 max-w-2xl text-ink-soft">
                Make invoices on a big screen in the office and update the vehicle from your phone when the truck changes. One account,
                the same business, invoices, parties, products and e-way bills on both.
              </p>
              <div className="mt-6 grid max-w-2xl gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-brand-900/10 bg-white p-5 shadow-card">
                  <h3 className="font-display font-bold">On your desktop</h3>
                  <p className="mt-1 text-sm leading-6 text-ink-soft">Open ewayeasy.in in any browser and sign in. Nothing to install.</p>
                  <SignInButton placement="home_sync_web" label="Start free on the web" className="mt-4" />
                </div>
                <div className="rounded-2xl border border-brand-900/10 bg-white p-5 shadow-card">
                  <h3 className="font-display font-bold">On your Android phone</h3>
                  <p className="mt-1 text-sm leading-6 text-ink-soft">Same account, plus invoice PDF import and consolidated e-way bills.</p>
                  <div className="mt-4"><PlayBadge placement="home-sync" /></div>
                </div>
              </div>
            </div>
            <div className="mx-auto hidden md:block">
              <Phone screen="generated" width={230} alt="E-Way Easy Android app showing a generated e-way bill (sample data)" />
            </div>
          </div>
        </section>
      </Reveal>

      {/* Who uses it */}
      <Reveal>
        <section className="section bg-white" aria-labelledby="who-h">
          <div className="container">
            <p className="eyebrow">Who uses it</p>
            <h2 id="who-h" className="h2 mt-2">Built for businesses that move goods</h2>
            <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {AUDIENCES.map((a) => (
                <li key={a.title}>
                  <Link href={a.href} className="group flex h-full flex-col rounded-[1.25rem] border border-brand-900/10 bg-cream p-5 transition hover:border-brand-500">
                    <h3 className="font-display text-base font-bold text-ink">{a.title}</h3>
                    <p className="mt-2 flex-1 text-sm leading-6 text-ink-soft">{a.text}</p>
                    <span className="mt-3 text-sm font-semibold text-brand-700">See how <span aria-hidden>→</span></span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </Reveal>

      {/* Pricing */}
      <Reveal>
        <section className="section" aria-labelledby="pricing-h">
          <div className="container grid items-start gap-10 lg:grid-cols-[1fr_1.1fr]">
            <div>
              <p className="eyebrow">Pricing</p>
              <h2 id="pricing-h" className="h2 mt-2">Pay only for e-way bills that are generated</h2>
              <ul className="mt-6 space-y-3 text-ink">
                <li className="flex gap-3"><span aria-hidden className="text-brand-600">✓</span><span><strong>{OFFER_TEXT.perBillLong}.</strong></span></li>
                <li className="flex gap-3"><span aria-hidden className="text-brand-600">✓</span><span>GST sales invoices are free, as many as you need.</span></li>
                <li className="flex gap-3"><span aria-hidden className="text-brand-600">✓</span><span>No subscription. Rejected by the portal? Credits go back to your wallet.</span></li>
                <li className="flex gap-3"><span aria-hidden className="text-brand-600">✓</span><span>{OFFER_TEXT.freeCredits}.</span></li>
              </ul>
              <Link href="/pricing" className="btn-ghost mt-6">Full pricing</Link>
            </div>
            <div className="rounded-4xl bg-white p-6 shadow-card md:p-8">
              <p className="font-display text-5xl font-extrabold text-brand-700">₹{RUPEES_PER_EWAY_BILL}<span className="text-lg font-bold text-ink-soft"> / e-way bill</span></p>
              <p className="mt-2 text-sm text-ink-soft">{OFFER.creditsPerEwayBill} credits per generated e-way bill · 1 credit = ₹{OFFER.rupeesPerCredit}</p>
              <ul className="mt-6 grid gap-2 sm:grid-cols-3">
                {packs.map((p) => (
                  <li key={p.name} className="rounded-2xl border border-brand-900/10 bg-cream p-3 text-center">
                    <p className="font-display font-bold text-ink">{p.name}</p>
                    <p className="text-sm text-ink-soft">{formatPaise(p.pricePaise)}{p.note ? ` · ${p.note}` : ''}</p>
                  </li>
                ))}
              </ul>
              <div className="mt-6"><SignInButton placement="home_pricing" /></div>
            </div>
          </div>
        </section>
      </Reveal>

      {/* How it works */}
      <Reveal>
        <section className="section bg-white" aria-labelledby="how-h">
          <div className="container">
            <div className="mx-auto max-w-2xl text-center">
              <p className="eyebrow">How it works</p>
              <h2 id="how-h" className="h2 mt-3">From sign-in to your first e-way bill in 6 steps</h2>
            </div>
            <ol className="mt-12 grid gap-5 md:grid-cols-3">
              {STEPS.map((s, i) => (
                <li key={s.title} className="rounded-3xl border border-brand-900/10 bg-cream p-6">
                  <span className="font-display text-4xl font-extrabold text-brand-100">{String(i + 1).padStart(2, '0')}</span>
                  <h3 className="mt-2 font-display text-lg font-bold">{s.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-ink-soft">{s.text}</p>
                </li>
              ))}
            </ol>
            <div className="mt-10 flex justify-center text-center"><SignInCTA variant="button" placement="home_steps" /></div>
          </div>
        </section>
      </Reveal>

      {/* FAQ */}
      <section className="section" aria-labelledby="faq-h">
        <div className="container max-w-4xl">
          <p className="eyebrow">FAQ</p>
          <h2 id="faq-h" className="h2 mt-2">Questions about E-Way Easy</h2>
          <div className="mt-8 divide-y divide-brand-900/10 rounded-2xl border border-brand-900/10 bg-white">
            {FAQ.map((f) => (
              <details key={f.q} className="group p-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-ink">
                  <h3 className="text-base font-semibold">{f.q}</h3>
                  <span aria-hidden className="text-brand-500 transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 leading-7 text-ink-soft">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Learn + tools: internal links into the topic clusters */}
      <section className="section bg-white" aria-labelledby="learn-h">
        <div className="container grid gap-10 lg:grid-cols-2">
          <div>
            <p className="eyebrow">E-way bill learning centre</p>
            <h2 id="learn-h" className="h2 mt-2">Guides to e-way bill and GST invoice rules</h2>
            <ul className="mt-6 grid gap-2">
              {GUIDES.map((g) => (
                <li key={g.href}><Link href={g.href} className="flex items-center justify-between rounded-xl border border-brand-900/10 bg-cream px-4 py-3 font-medium text-ink hover:border-brand-500">{g.title}<span aria-hidden className="text-brand-500">→</span></Link></li>
              ))}
            </ul>
            <Link href="/guides" className="mt-4 inline-block text-sm font-semibold text-brand-700 underline">All guides</Link>
          </div>
          <div>
            <p className="eyebrow">Free tools</p>
            <h2 className="h2 mt-2">Free GST and e-way bill tools</h2>
            <ul className="mt-6 grid gap-2 sm:grid-cols-2">
              {TOOLS.map((t) => (
                <li key={t.href}><Link href={t.href} className="block rounded-xl border border-brand-900/10 bg-cream px-4 py-3 font-medium text-ink hover:border-brand-500">{t.title}</Link></li>
              ))}
            </ul>
            <Link href="/tools" className="mt-4 inline-block text-sm font-semibold text-brand-700 underline">All free tools</Link>
          </div>
        </div>
        <div className="container mt-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="h2">Latest from the blog</h2>
            <Link href="/blog" className="btn-ghost">View all articles</Link>
          </div>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((p) => <BlogCard key={p.slug} post={p} />)}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="section">
        <div className="container">
          <SignInCTA
            variant="banner"
            placement="home_final"
            title="Your next e-way bill, from the invoice you already made"
            text="Sign in on the web or Android. Invoices are free; an e-way bill uses credits only when it is generated."
            secondary={{ href: '/invoice-generator', label: 'Create sales invoice' }}
          />
        </div>
      </section>
    </>
  );
}
