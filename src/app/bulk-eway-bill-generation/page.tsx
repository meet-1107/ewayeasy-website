import Link from 'next/link';
import { notFound } from 'next/navigation';
import JsonLd from '@/components/JsonLd';
import LinkHub from '@/components/LinkHub';
import PlayBadge from '@/components/PlayBadge';
import ProductHero from '@/components/ProductHero';
import ProductShot from '@/components/ProductShot';
import { FaqList, IndependenceNote, Ticks } from '@/components/ProductBits';
import { SignupButton, TrackedLink } from '@/components/Tracked';
import { formatDate, getGuide } from '@/lib/content';
import { EWB_PLAN, OFFER_TEXT } from '@/lib/offer';
import { PLANS, TRIAL, planRupees } from '@/lib/plans';
import { absoluteUrl, articleLd, faqLd, pageMeta } from '@/lib/seo';
import { AUTHOR } from '@/lib/site';

// Product page with the bulk guide (content/guides/bulk-eway-bill-generation.md) as its education section.
// This page owns the URL: the guide is excluded from [guide] and the guides sitemap (PAGE_OWNED_GUIDES).
// Before 12 Dec 2026 the title was "Bulk E-Way Bill Generation Tool: Excel to JSON Guide".
const SLUG = 'bulk-eway-bill-generation';
const PATH = `/${SLUG}`;
const TITLE = 'Bulk E-Way Bill Generation Tool: Multiple Bills from Invoices';
const DESCRIPTION = 'Generate bulk e-way bills from your saved invoices in one go. No Excel or JSON upload is needed. Web and Android app, in every plan with e-way bills. Free for 1 month.';

export const metadata = pageMeta({ title: TITLE, description: DESCRIPTION, path: PATH, type: 'article', image: '/images/product/bulk-1600.webp' });

const BULK_NEXT = '/app/eway-bill/bulk';

const STEPS = [
  { title: 'Save your invoices', text: 'Create the GST sales invoices in E-Way Easy as usual, on the web or your phone. Add the vehicle or transporter on each.' },
  { title: 'Open Bulk E-Way Bill', text: 'Every saved invoice without an e-way bill is listed. Ready ones can be ticked; an invoice with missing details shows what is missing and a Fix link.' },
  { title: 'Tick and generate', text: 'Tick the invoices and press Generate. Before anything is sent the app checks that your plan has enough e-way bills left this month.' },
  { title: 'Bills are generated one after the other', text: 'Each invoice goes to the official NIC system as its own request, with the same checks and duplicate protection as a single bill. Each row shows its e-way bill number, or the reason it was refused.' },
];

const COMPARE: { row: string; easy: string; official: string }[] = [
  { row: 'What you start from', easy: 'Invoices already saved in E-Way Easy (web or Android)', official: 'The official Excel template, filled from your billing data' },
  { row: 'File to prepare', easy: 'None: no Excel, no JSON', official: 'Fill the sheet, validate it and convert it to a JSON file with the tool' },
  { row: 'How bills are sent', easy: 'One request per invoice, one after the other, with your API login', official: 'One JSON file uploaded on the portal, processed record by record' },
  { row: 'Missing or wrong details', easy: 'Shown per invoice before you generate; fix the invoice, then tick it', official: 'Reported per record after upload; fix the rows and upload again' },
  { row: 'Avoiding duplicates', easy: 'Each invoice carries its own duplicate protection, so a retry does not create a second bill', official: 'Remove generated rows before re-uploading; the portal rejects repeated documents' },
  { row: 'Data from Tally or an ERP', easy: 'Not imported; create the invoices in E-Way Easy, from saved buyers and products', official: 'Suited to it: export your data into the template' },
  { row: 'Where it works', easy: 'Browser on any computer, and the Android app', official: 'A computer with Excel, then the portal in a browser' },
  { row: 'Cost', easy: `Part of the plan: ${EWB_PLAN.count} e-way bills a month from ${EWB_PLAN.price}; a refused bill does not count`, official: 'Free (government tool)' },
];

const largest = PLANS[PLANS.length - 1]!;

const PRODUCT_FAQ: { q: string; a: string }[] = [
  {
    q: 'How does bulk generation work in E-Way Easy?',
    a: 'Open Bulk E-Way Bill, tick the saved invoices that are ready and press Generate. E-Way Easy sends each invoice to the official NIC e-way bill system as its own request, one after the other, using your e-way bill API login. Each row then shows its e-way bill number or the reason the portal refused it.',
  },
  {
    q: 'Do I need to upload an Excel or JSON file?',
    a: 'No. Bulk generation in E-Way Easy works from invoices you have saved in it. There is no template to fill and no JSON file to make or upload. For data that only exists in an ERP export, the official Excel-to-JSON tool described on this page is the better route.',
  },
  {
    q: 'What does bulk generation cost?',
    a: `Nothing extra. Bulk uses the e-way bills in your plan, one for each bill that is generated: ${EWB_PLAN.name} has ${EWB_PLAN.count} a month at ${EWB_PLAN.price}, and the largest plan has ${largest.limits.ewb} a month at ${planRupees(largest.prices.month)}. A bill the portal refuses does not count. The free month has ${TRIAL.limits.ewb} e-way bills to try it.`,
  },
  {
    q: 'What happens if I close the page or reach my plan’s limit midway?',
    a: 'In the web app, leaving the page stops the run after the bill in progress, so nothing is generated behind your back. If your plan has no e-way bills left this month, or the API login is missing, the run stops and the remaining invoices stay ready for later.',
  },
  {
    q: 'Can I make a consolidated e-way bill for the same vehicle?',
    a: 'Yes. The bulk screen has a Consolidated e-way bill button: combine the e-way bills travelling in one vehicle into one consolidated e-way bill. It is also available in the Android app.',
  },
];

export default function BulkPage() {
  const g = getGuide(SLUG);
  if (!g) notFound();
  // The guide's own headings sit one level below this page's section heading.
  const html = g.html.replace(/<(\/?)h3/g, '<$1h4').replace(/<(\/?)h2/g, '<$1h3');
  const faq = [...PRODUCT_FAQ, ...g.faq.filter((f) => !/E-Way Easy/.test(f.q))];
  const crumbs = [{ name: 'Bulk E-Way Bill Generation', href: PATH }];

  return (
    <>
      <JsonLd
        data={[
          articleLd({
            type: 'Article',
            path: PATH,
            headline: 'Bulk E-Way Bill Generation from Your Invoices',
            description: DESCRIPTION,
            published: g.publishedAt,
            modified: g.updatedAt,
            image: '/images/product/bulk-1600.webp',
            imageAlt: 'Bulk E-Way Bill screen in the E-Way Easy web app with four ready invoices ticked (sample data)',
            section: 'E-way bills',
            author: { name: AUTHOR.name, url: absoluteUrl(`/authors/${AUTHOR.slug}`) },
          }),
          faqLd(faq),
        ]}
      />

      <ProductHero
        crumbs={crumbs}
        eyebrow="Web + Android · no Excel or JSON"
        title="Bulk E-Way Bill Generation from Your Invoices"
        intro={
          <p>
            Tick your saved invoices and E-Way Easy generates their e-way bills on the official NIC system, one after the other. No
            template to fill, no JSON to upload. Bulk is part of every plan with e-way bills.
          </p>
        }
        actions={
          <>
            <SignupButton placement="bulk_hero" next={BULK_NEXT} event="bulk_cta_click" label="Generate Bulk Now" className="btn-sand px-6 py-3.5 text-base shadow-lg" />
            <TrackedLink href="/download" event="app_download_click" placement="bulk_hero" className="btn-ghost-dark px-5 py-3.5">Download Android App</TrackedLink>
          </>
        }
        note={<>{OFFER_TEXT.trial} · {OFFER_TEXT.ewbFrom} · <Link href="#official-tool" className="underline underline-offset-2">Using the official Excel → JSON tool?</Link></>}
        visual={
          <ProductShot
            name="bulk"
            priority
            dark
            sizes="(min-width: 1200px) 620px, (min-width: 1024px) 52vw, 100vw"
            alt="Bulk E-Way Bill screen in the E-Way Easy web app: four ready invoices ticked with buyer, vehicle and value, and a Generate 4 e-way bills button (sample data)"
          />
        }
      />

      <section className="border-b border-brand-900/10 bg-sand/70">
        <div className="container py-5"><IndependenceNote /></div>
      </section>

      {/* 2. How it works */}
      <section className="section" aria-labelledby="how-h">
        <div className="container">
          <p className="eyebrow">How it works</p>
          <h2 id="how-h" className="h2 mt-2 max-w-3xl">Individual requests, one after the other, not one big upload</h2>
          <p className="mt-4 max-w-3xl text-ink-soft">
            Bulk generation in E-Way Easy is the single-bill flow repeated for every invoice you tick. Each bill is checked,
            charged and protected against duplicates on its own, so one bad invoice never holds up the rest.
          </p>
          <ol className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <li key={s.title} className="rounded-3xl border border-brand-900/10 bg-white p-6">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-700 font-display text-sm font-bold text-white">{i + 1}</span>
                <h3 className="mt-4 font-display text-lg font-bold text-ink">{s.title}</h3>
                <p className="mt-2 text-sm leading-6 text-ink-soft">{s.text}</p>
              </li>
            ))}
          </ol>
          <div className="mt-8 grid gap-6 rounded-3xl bg-white p-6 md:grid-cols-2 md:p-8">
            <Ticks
              items={[
                'On the web, leaving the page stops the run after the bill in progress.',
                'The run stops if your plan has no e-way bills left or the API login is missing.',
                'A bill the portal refuses does not count in your plan.',
              ]}
            />
            <Ticks
              items={[
                'Needs your e-way bill API login, set up once per GSTIN.',
                <>Combine bills in one vehicle with a <Link href="/consolidated-eway-bill" className="font-semibold text-brand-700 underline">consolidated e-way bill</Link>.</>,
                'Also in the Android app, with the same account and saved invoices.',
              ]}
            />
          </div>
        </div>
      </section>

      {/* 3. Fair comparison */}
      <section className="section bg-white" aria-labelledby="compare-h">
        <div className="container">
          <p className="eyebrow">Compared fairly</p>
          <h2 id="compare-h" className="h2 mt-2 max-w-3xl">E-Way Easy bulk vs the official Excel → JSON tool</h2>
          <p className="mt-4 max-w-3xl text-ink-soft">
            Both produce real e-way bills on the official system. They suit different starting points: invoices you make in E-Way
            Easy, or data exported from your own billing software or ERP.
          </p>
          <div className="mt-8 overflow-x-auto rounded-2xl border border-brand-900/10">
            <table className="w-full min-w-[640px] border-collapse text-left text-[15px]">
              <caption className="sr-only">Comparison of bulk e-way bill generation in E-Way Easy and the official Bulk Generation Tool</caption>
              <thead>
                <tr className="bg-brand-700 text-white">
                  <th scope="col" className="w-1/4 px-4 py-3 font-semibold"> </th>
                  <th scope="col" className="px-4 py-3 font-semibold">E-Way Easy bulk generation</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Official Bulk Generation Tool</th>
                </tr>
              </thead>
              <tbody>
                {COMPARE.map((c, i) => (
                  <tr key={c.row} className={i % 2 ? 'bg-cream' : 'bg-white'}>
                    <th scope="row" className="px-4 py-3 align-top font-semibold text-ink">{c.row}</th>
                    <td className="px-4 py-3 align-top text-ink-soft">{c.easy}</td>
                    <td className="px-4 py-3 align-top text-ink-soft">{c.official}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-sm text-ink-soft">
            <strong className="text-ink">Choose the official tool</strong> if your invoices are made in an ERP and you upload large
            files from one desk. <strong className="text-ink">Choose E-Way Easy</strong> if you make your invoices in it, want to see
            problems before submitting, or dispatch from a phone as well as a computer.
          </p>
        </div>
      </section>

      {/* 4. Pricing */}
      <section className="section bg-sand/60" aria-labelledby="price-h">
        <div className="container grid items-center gap-10 lg:grid-cols-[1fr_1fr]">
          <div>
            <p className="eyebrow">Pricing</p>
            <h2 id="price-h" className="h2 mt-2">Bulk costs nothing extra</h2>
            <Ticks
              className="mt-6"
              items={[
                <><strong>{OFFER_TEXT.ewbFrom}</strong>, with {EWB_PLAN.count} bills a month.</>,
                'Single or bulk, each generated bill counts once.',
                'Refused by the portal? It does not count.',
                `${OFFER_TEXT.invoices}.`,
              ]}
            />
            <Link href="/pricing" className="btn-ghost mt-7">Full pricing</Link>
          </div>
          <div className="rounded-4xl bg-white p-6 shadow-card md:p-8">
            <p className="text-sm font-semibold uppercase tracking-[0.14em] text-brand-600">Example</p>
            <p className="mt-2 font-display text-3xl font-extrabold text-ink">20 invoices ticked</p>
            <p className="mt-3 text-ink-soft">
              If all 20 are generated, they use <strong className="text-ink">20 e-way bills</strong> of your plan. If the portal refuses 2,
              they use <strong className="text-ink">18</strong>, and the other 2 are still yours this month.
            </p>
            <SignupButton placement="bulk_pricing" next={BULK_NEXT} event="bulk_cta_click" label="Generate Bulk Now" className="btn-green mt-6 px-6 py-3.5 text-base" />
          </div>
        </div>
      </section>

      {/* 5. Who uses it */}
      <section className="section" aria-labelledby="who-h">
        <div className="container">
          <p className="eyebrow">Who uses it</p>
          <h2 id="who-h" className="h2 mt-2">For dispatch desks that send many invoices a day</h2>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { t: 'Distributors & wholesalers', d: 'Morning and evening loading: many buyers, many small invoices.', href: '/solutions/wholesalers-distributors' },
              { t: 'Manufacturers', d: 'Factory dispatches in batches to dealers across states.', href: '/solutions/manufacturers' },
              { t: 'Traders', d: 'Invoices made through the day, e-way bills generated together before dispatch.', href: '/industries' },
              { t: 'Accountants', d: 'Generating a client’s day of e-way bills from their saved invoices.', href: '/solutions/accountants' },
            ].map((w) => (
              <li key={w.t}>
                <Link href={w.href} className="block h-full rounded-[1.25rem] border border-brand-900/10 bg-white p-5 transition hover:border-brand-500">
                  <h3 className="font-display text-base font-bold text-ink">{w.t}</h3>
                  <p className="mt-2 text-sm leading-6 text-ink-soft">{w.d}</p>
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-10 grid items-center gap-8 rounded-4xl bg-white p-6 md:p-8 lg:grid-cols-[1fr_auto]">
            <div>
              <h3 className="font-display text-xl font-bold text-ink">On the road? Bulk works in the Android app too</h3>
              <p className="mt-2 text-ink-soft">The same account and the same saved invoices. Generate the day’s e-way bills from your phone.</p>
            </div>
            <PlayBadge placement="bulk-android" />
          </div>
        </div>
      </section>

      {/* 6. The official route (the guide) */}
      <section id="official-tool" className="section scroll-mt-20 bg-white" aria-labelledby="official-h">
        <div className="container max-w-3xl">
          <p className="eyebrow">Guide</p>
          <h2 id="official-h" className="h2 mt-2">The official bulk route: Excel → JSON Bulk Generation Tool</h2>
          <p className="mt-3 text-sm text-ink-faint">
            By {AUTHOR.name} · Updated {formatDate(g.updatedAt)}
          </p>
          <div className="prose-content mt-8" dangerouslySetInnerHTML={{ __html: html }} />
          {g.sources.length > 0 && (
            <div className="mt-10 rounded-2xl border border-brand-900/10 bg-cream p-5 text-sm">
              <p className="font-semibold text-ink">Official sources</p>
              <ul className="mt-2 space-y-1">
                {g.sources.map((s) => (
                  <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer" className="text-brand-700 underline">{s.title}</a></li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      {/* 7. FAQ */}
      <section className="section" aria-labelledby="faq-h">
        <div className="container max-w-4xl">
          <p className="eyebrow">FAQ</p>
          <h2 id="faq-h" className="h2 mt-2">Bulk e-way bill questions</h2>
          <FaqList items={faq} className="mt-8" />
        </div>
      </section>

      {/* 8. Final CTA */}
      <section className="pb-16">
        <div className="container">
          <div className="relative overflow-hidden rounded-4xl bg-brand-700 p-8 text-white shadow-lift md:p-12">
            <div aria-hidden className="absolute inset-0 bg-hero-grid opacity-60" />
            <div className="relative grid items-center gap-8 lg:grid-cols-[1.3fr_1fr]">
              <div>
                <h2 className="font-display text-3xl font-bold leading-tight md:text-4xl">Today’s dispatches, all their e-way bills in one go</h2>
                <p className="mt-3 max-w-xl text-brand-50/90">Save your invoices, tick them and press Generate. The first month is free, with {TRIAL.limits.ewb} e-way bills.</p>
              </div>
              <div className="flex flex-wrap items-center gap-3 lg:justify-end">
                <SignupButton placement="bulk_final" next={BULK_NEXT} event="bulk_cta_click" label="Generate Bulk Now" className="btn-sand px-6 py-3.5 text-base" />
                <Link href="/eway-bill-generator" className="btn-ghost-dark px-5 py-3.5">Single e-way bill</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="pb-20">
        <div className="container"><LinkHub current={PATH} /></div>
      </section>
    </>
  );
}
