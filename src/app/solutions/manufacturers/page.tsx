import Link from 'next/link';
import PageHeader from '@/components/PageHeader';
import SignInCTA, { SignInButton } from '@/components/SignInCTA';
import ComplianceNote from '@/components/ComplianceNote';
import JsonLd from '@/components/JsonLd';
import ProductShot from '@/components/ProductShot';
import {
  SectionIntro, ProblemGrid, WorkflowMap, ToolCards, ReadingList, FaqList, linkClass, type Faq,
} from '@/components/solutions/SolutionBlocks';
import { pageMeta, faqLd } from '@/lib/seo';
import PlayLink from '@/components/PlayLink';

export const metadata = pageMeta({
  title: 'E-Way Bill App for Manufacturers: Invoice + EWB on Phone',
  description:
    'For factories that dispatch daily: make the sales invoice, review e-way bill details with HSN and PIN-code distance, and keep the truck moving. Free tools included.',
  path: '/solutions/manufacturers',
});

const FAQ: Faq[] = [
  {
    q: 'Can E-Way Easy generate many e-way bills at once for our factory?',
    a: 'Yes, from your saved invoices. Tick the day’s invoices and E-Way Easy generates their e-way bills one after another, each checked like a single bill and counted in your plan only when it is generated. There is no Excel or JSON file upload; if your ERP produces the data, the official portal’s bulk upload is the other route, and our free bulk e-way bill data checker helps you clean that file.',
  },
  {
    q: 'Do we still need to make a separate sales invoice?',
    a: 'Not in the app. The sales invoice is created as the first step of the same flow, with a preview before saving, and its details carry forward to the e-way bill review screen.',
  },
  {
    q: 'Where does the HSN code come from?',
    a: 'You save the HSN code with each product once. When you pick that product on an invoice, the HSN fills in automatically, and you can still edit it if a particular dispatch needs a change.',
  },
  {
    q: 'What if the calculated distance does not match our actual route?',
    a: 'The app calculates distance from the dispatch and delivery PIN codes, and you can edit it. Keep the entry within the limits allowed under the e-way bill rules; our distance rules guide explains them.',
  },
  {
    q: 'We send material to a job worker. Does the app handle delivery challans?',
    a: 'Yes. Choose Delivery challan as the document type and Job work as the reason, and make the e-way bill from it. Our job work e-way bill guide helps you check whether one is needed. Without signing in, you can use the free delivery challan generator on this website.',
  },
];

export default function ManufacturersPage() {
  return (
    <>
      <JsonLd data={faqLd(FAQ)} />
      <PageHeader
        eyebrow="Solutions · Manufacturers"
        title="E-way bills for manufacturers who dispatch every day"
        description="When the truck is loaded and waiting, you need the invoice and e-way bill details right the first time. E-Way Easy puts both in one flow, on your desktop or Android phone."
        crumbs={[
          { name: 'Solutions', href: '/solutions' },
          { name: 'Manufacturers', href: '/solutions/manufacturers' },
        ]}
      >
        <div className="flex flex-wrap gap-3">
          <SignInButton placement="solutions_manufacturers_hero" label="Start free — e-way bills for manufacturers" />
          <PlayLink placement="solutions_manufacturers" className="btn-ghost-dark">Android app</PlayLink>
          <a href="#free-tools" className="btn-ghost-dark">Free tools for factories</a>
        </div>
      </PageHeader>

      <section className="section" aria-labelledby="problem">
        <div className="container">
          <SectionIntro id="problem" eyebrow="The daily problem" title="Dispatch day at a factory">
            <p>
              Whether you make pipes, tiles, ceramics, packaging, chemicals or textiles, the dispatch desk faces the same
              pressure: goods are ready, the driver is waiting and the paperwork is the last thing holding the gate.
            </p>
          </SectionIntro>
          <ProblemGrid
            items={[
              {
                title: 'The truck is waiting',
                text: 'Goods cannot leave without the invoice and a valid e-way bill where one is required. Every minute at the gate is a minute the vehicle is not on the road.',
              },
              {
                title: 'Invoice and e-way bill done separately',
                text: 'The invoice is made in one place and the same buyer, value and HSN details are typed again for the e-way bill. Typing twice is where mismatches creep in.',
              },
              {
                title: 'HSN lookups for every product',
                text: 'With a wide product range, someone has to look up or remember the HSN code for each item on every dispatch.',
              },
              {
                title: 'Working out the distance',
                text: 'The approximate distance has to be entered for e-way bill validity. Guessing it, or checking a map each time, slows things down.',
              },
            ]}
          />
        </div>
      </section>

      <section className="section bg-white" aria-labelledby="workflow">
        <div className="container grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div>
            <SectionIntro id="workflow" eyebrow="How the app helps" title="One flow: Invoice → Review EWB → Generated">
              <p>Here is how each dispatch-day problem maps to what E-Way Easy (web app and Android app) actually does.</p>
            </SectionIntro>
            <WorkflowMap
              rows={[
                {
                  need: 'Your factory details, entered once',
                  app: 'Seller details are saved, so every invoice starts with your business name, GSTIN and address already in place.',
                },
                {
                  need: 'Buyer details without retyping',
                  app: 'Enter the buyer’s GSTIN and the name, address, state and PIN fill in automatically. Regular buyers can be picked from your saved buyers list.',
                },
                {
                  need: 'HSN that comes with the product',
                  app: 'Pick from your saved products with search. The HSN code fills from the product, and you can edit it manually when needed.',
                },
                {
                  need: 'Distance from PIN codes',
                  app: 'Distance is calculated automatically from the PIN codes and can be edited if your actual route differs.',
                },
                {
                  need: 'Invoice and e-way bill together',
                  app: 'The sales invoice is created in the same flow, in your own invoice number series, with a preview before saving. Then you review the e-way bill details on one screen before moving to generation.',
                },
                {
                  need: 'A view of the year',
                  app: 'The dashboard shows total sales for the financial year, invoice and e-way bill counts, and recent activity. Help is inside the app.',
                },
              ]}
            />
            <p className="mt-6 text-sm text-ink-soft">
              Want the full walkthrough? <Link href="/how-it-works" className={linkClass}>See how E-Way Easy works step by step</Link> or
              browse <Link href="/features" className={linkClass}>all app features</Link>.
            </p>
          </div>
          <div className="w-full lg:sticky lg:top-28">
            <ProductShot
              name="generate"
              alt="E-Way Easy generate e-way bill screen: transport mode, vehicle number, distance from PIN codes and the bill summary from the invoice (sample data)"
            />
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="habits">
        <div className="container">
          <SectionIntro id="habits" eyebrow="With or without software" title="Four habits that keep a factory's invoices clean">
            <p>
              Most invoice and e-way bill errors at a factory start before anyone opens the portal: an unchecked buyer, a
              shared invoice series, a rushed load with nobody checking. These four habits fix that, whatever software you use.
            </p>
          </SectionIntro>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <div className="card p-6">
              <h3 className="font-display text-lg font-semibold text-ink">1. Build clean masters once</h3>
              <p className="mt-2 text-sm leading-6 text-ink-soft">
                Keep a buyer master (legal name, GSTIN checked once on the GST portal, billing and shipping address each with
                its own PIN, state code) and a product master (invoice name, HSN at the digit level your turnover needs, GST
                rate, unit). Store the ship-to PIN apart from the billing PIN: many dealers bill from an office but receive at
                a godown, and Part A needs the delivery place. Keep scrap and by-products as separate products; they often
                fall under a different HSN heading. Give one person the job of approving new buyers and products.
              </p>
            </div>
            <div className="card p-6">
              <h3 className="font-display text-lg font-semibold text-ink">2. Fix the invoice numbering</h3>
              <p className="mt-2 text-sm leading-6 text-ink-soft">
                Rule 46 of the CGST Rules asks for a consecutive number of up to 16 characters, unique in the financial year.
                Decide the series before 1 April, give a second location under the same GSTIN its own prefix, and let the
                software assign the next number. Count characters first: slashes and hyphens count, so{' '}
                <code>RAJKOT-PLANT2/2026-27/00001</code> is already too long. Mark a cancelled number as cancelled; never reuse it.
              </p>
            </div>
            <div className="card p-6">
              <h3 className="font-display text-lg font-semibold text-ink">3. One person prepares, another checks</h3>
              <p className="mt-2 text-sm leading-6 text-ink-soft">
                The checker does not redo the work; they tick a short list against the order, packing list and weighbridge
                slip: buyer GSTIN and place of supply, quantities, HSN and rate per line, CGST + SGST or IGST, totals, and the
                vehicle number. Keep the check for urgent loads too; rushed loads are where wrong quantities and vehicle
                numbers happen. The full list is in the{' '}
                <Link href="/eway-bill-common-errors#prevention-checklist" className={linkClass}>pre-dispatch checklist</Link>.
              </p>
            </div>
            <div className="card p-6">
              <h3 className="font-display text-lg font-semibold text-ink">4. Choose software by your worst problem</h3>
              <p className="mt-2 text-sm leading-6 text-ink-soft">
                List the three tasks that go wrong most often, then ask of any tool: does it solve that problem; who uses it,
                on which device (a dispatch supervisor may need a phone, the accountant a desktop); can you export your data;
                does it file on the official systems rather than claim to be one; what does setup and training really cost;
                and can you try it on real invoices for a week before deciding.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="free-tools" className="section scroll-mt-20" aria-labelledby="tools">
        <div className="container">
          <SectionIntro id="tools" eyebrow="Free on this website" title="Free tools for the dispatch desk">
            <p>These run in your browser and are free to use, with or without the app.</p>
          </SectionIntro>
          <ToolCards
            items={[
              {
                slug: 'bulk-eway-bill-data-checker',
                why: 'Uploading many e-way bills on the official portal? Check your dispatch data for common errors before you prepare the upload.',
              },
              {
                slug: 'invoice-vs-eway-bill-checker',
                why: 'Compare invoice details with e-way bill details to spot mismatches in GSTIN, value or HSN before goods move.',
              },
              {
                slug: 'delivery-challan-generator',
                why: 'Sending material to a job worker or moving goods without a sale? Make a delivery challan in your browser.',
              },
              {
                slug: 'distance-calculator',
                why: 'Enter the distance to see e-way bill validity days, expiry time, the extension window and the 10% distance allowance.',
              },
            ]}
          />
        </div>
      </section>

      <section className="section bg-white" aria-labelledby="guides">
        <div className="container">
          <SectionIntro id="guides" eyebrow="Read next" title="Guides for manufacturers" />
          <ReadingList
            items={[
              {
                href: '/eway-bill-generation',
                label: 'How to generate an e-way bill',
                text: 'Part A, Part B and the step-by-step process on the official system.',
              },
              {
                href: '/documents-required-for-eway-bill',
                label: 'Documents required for an e-way bill',
                text: 'What you need ready before the e-way bill, and what the driver should carry.',
              },
              {
                href: '/blog/eway-bill-rules-for-job-work',
                label: 'E-way bill rules for job work',
                text: 'When material sent to and from a job worker needs an e-way bill, and how the challan fits in.',
              },
              {
                href: '/bulk-eway-bill-generation',
                label: 'Bulk e-way bill generation on the portal',
                text: 'For high-volume days: how the portal’s bulk facility works.',
              },
            ]}
          />
        </div>
      </section>

      <section className="container py-12" aria-labelledby="limits">
        <div className="mx-auto max-w-3xl">
          <h2 id="limits" className="sr-only">What the app does not do</h2>
          <ComplianceNote title="Honest limits">
            <p>
              E-Way Easy is not a government portal and is not affiliated with GSTN or NIC. Bulk file upload, multi-user
              accounts and an iPhone app are not app features today. E-invoices (IRN) are made in the Android app, one
              invoice at a time.
            </p>
            <p>
              Rules can change, so check the latest position on the{' '}
              <a href="https://ewaybillgst.gov.in/" target="_blank" rel="noopener noreferrer" className={linkClass}>official e-way bill portal</a>.
            </p>
          </ComplianceNote>
        </div>
      </section>

      <FaqList id="faq" faq={FAQ} />

      <div className="container py-16 md:py-24">
        <SignInCTA
          variant="banner"
          placement="solutions_manufacturers_footer"
          label="Start free — e-way bills for manufacturers"
          title="Clear the dispatch desk faster"
          text="Save your products with HSN and your regular buyers once, then make the invoice and generate the e-way bill from it, on your desktop or phone."
          secondary={{ href: '/download', label: 'Get the Android app' }}
        />
      </div>
    </>
  );
}
