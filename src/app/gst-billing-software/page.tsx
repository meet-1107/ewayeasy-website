import Link from 'next/link';
import DataTable from '@/components/DataTable';
import JsonLd from '@/components/JsonLd';
import LinkHub from '@/components/LinkHub';
import PlayBadge from '@/components/PlayBadge';
import ProductHero from '@/components/ProductHero';
import ProductShot from '@/components/ProductShot';
import WorkflowStrip, { type FlowStep } from '@/components/WorkflowStrip';
import { FaqList, IndependenceNote, Ticks } from '@/components/ProductBits';
import { StepList } from '@/components/feature-pages/FeatureBlocks';
import { SignupButton, TrackedLink } from '@/components/Tracked';
import { EINVOICE_PLAN, EWB_PLAN, FROM_PRICE, OFFER_TEXT } from '@/lib/offer';
import { PLANS, TRIAL, planRupees, planValue } from '@/lib/plans';
import { faqLd, pageMeta, softwareAppLd } from '@/lib/seo';

// Landing page for "GST billing software" and "billing app for small business" (owner's SEO plan, 30 Dec 2026). The free
// one-off bill maker is /invoice-generator, the feature list is /features: this page answers "which software do I run my
// billing on". Every claim was checked in the app's code (lib/domain.ts, lib/ledger.ts, lib/product-csv.ts, lib/plans.ts).
const PATH = '/gst-billing-software';

export const metadata = pageMeta({
  title: 'GST Billing Software & Invoice App for Small Business',
  description:
    'Make GST invoices, save products and parties, enter purchases, see who owes you, and generate e-way bills and e-invoices from the same bill. Web and Android.',
  path: PATH,
  image: '/images/product/invoice-1600.webp',
});

const FLOW: FlowStep[] = [
  { by: 'Once', title: 'Save products and parties', text: 'Name, HSN code, GST rate and price. A buyer’s name and address fill in from the GSTIN.' },
  { by: 'Every sale', title: 'Make the GST invoice', text: 'Pick the buyer and the products. CGST and SGST or IGST and the total are worked out for you.' },
  { by: 'If goods move', title: 'E-way bill and e-invoice', text: 'Generate them from the saved invoice on the official systems. Nothing is typed again.' },
  { by: 'When money comes', title: 'Record the payment', text: 'Enter it as cash or bank against the bill. The party’s balance and your reports follow.' },
];

const DOCUMENTS: { name: string; use: string }[] = [
  { name: 'Tax invoice', use: 'A taxable sale by a GST-registered business' },
  { name: 'Bill of supply', use: 'Exempt goods, or a seller under the composition scheme' },
  { name: 'Proforma invoice', use: 'The offer before the sale; it becomes a tax invoice in one step' },
  { name: 'Delivery challan', use: 'Goods that move without a sale, such as job work' },
  { name: 'Credit note', use: 'Goods returned, or a bill that was too high' },
  { name: 'Debit note', use: 'A bill that was too low' },
];

const WHO: { title: string; text: string; uses: string; href: string }[] = [
  { title: 'Wholesalers and distributors', text: 'Many buyers, many sizes, a dispatch every day.', uses: 'Variants with their own rates, bulk e-way bills, party ledger', href: '/solutions/wholesalers-distributors' },
  { title: 'Traders', text: 'You buy, add a margin and sell on.', uses: 'Purchases and sales side by side, stock, payments due', href: '/blog/product-variants-sizes-and-prices' },
  { title: 'Manufacturers', text: 'Finished goods out, material to the job worker and back.', uses: 'Tax invoices, delivery challans, e-invoices for registered buyers', href: '/solutions/manufacturers' },
  { title: 'Accountants and CAs', text: 'Clean sales and purchase figures every month.', uses: 'Sales, purchase, cash and bank reports as PDF', href: '/solutions/accountants' },
];

const COMPARE: { label: string; cells: string[] }[] = [
  { label: 'Best for', cells: ['A few bills a month', 'One bill, right now', 'Billing every day'] },
  { label: 'CGST, SGST or IGST', cells: ['Formulas you must not overwrite', 'Worked out as you type', 'Worked out from the buyer’s state'] },
  { label: 'Invoice number', cells: ['You keep count', 'Series kept in one browser', 'Next number of your series, on every device'] },
  { label: 'Products and buyers', cells: ['Copy and paste', 'Products saved in one browser', 'Saved once, in your account'] },
  { label: 'Who owes you', cells: ['A separate sheet', 'No', 'Party ledger with a PDF statement'] },
  { label: 'E-way bill and e-invoice', cells: ['Typed again on the portal', 'E-way bill after you sign in', 'From the saved invoice'] },
  { label: 'Price', cells: ['Free', 'Free', `Free for 1 month, then from ${FROM_PRICE} a month`] },
];

const FAQ: { q: string; a: string }[] = [
  {
    q: 'What is GST billing software?',
    a: 'It is software that makes your tax invoices with the right GST split, keeps your products, buyers and invoice numbers, and shows what was sold and what is still to be paid. In EwayEasy the same invoice also becomes the e-invoice and the e-way bill.',
  },
  {
    q: 'Which billing software suits a small business?',
    a: 'One you can use on the phone you already have, that knows your products and that covers what your bills need next. If you send goods above the e-way bill limit, choose one that makes the e-way bill from the invoice. If you need full accounts with a balance sheet, choose accounting software.',
  },
  {
    q: 'How much does EwayEasy cost?',
    a: `The first month is free, with ${OFFER_TEXT.trialHas}. After it, plans start at ${FROM_PRICE} a month with unlimited GST invoices. Plans with e-way bills start at ${EWB_PLAN.price} a month and plans with e-invoices, stock and customer orders at ${EINVOICE_PLAN.price} a month.`,
  },
  {
    q: 'Can I use it on a computer and a phone?',
    a: 'Yes. Sign in at ewayeasy.in in any browser, or install the Android app. Both open the same account, so an invoice made in the shop is on your phone at once.',
  },
  {
    q: 'Can I make bills without GST?',
    a: 'EwayEasy accounts are made for GST-registered businesses: they make tax invoices and bills of supply. If you are not registered, use the free invoice generator on this website and choose Without GST. It needs no sign-up.',
  },
  {
    q: 'Does it manage purchases and stock?',
    a: 'Yes. Enter supplier bills with their GST and they go to the supplier’s ledger. In plans with stock, a purchase adds stock and a sale takes it out, for each size or colour, and the list marks what is running low.',
  },
  {
    q: 'Does it file my GST returns?',
    a: 'No. It gives sales and purchase reports with the taxable value and the CGST, SGST and IGST for any month, which you or your accountant use for GSTR-1 and GSTR-3B. The returns are filed on the GST portal.',
  },
  {
    q: 'Can I move my products from Excel?',
    a: 'Yes. Save the sheet as a CSV file in the ready format and upload up to 2,000 rows at a time. You see what will be added or changed before anything is saved. Old invoices are not imported: start with a new number in your series.',
  },
];

export default function GstBillingSoftwarePage() {
  return (
    <>
      <JsonLd data={[softwareAppLd(), faqLd(FAQ)]} />

      <ProductHero
        crumbs={[{ name: 'Features', href: '/features' }, { name: 'GST billing software', href: PATH }]}
        eyebrow={`Web + Android · ${OFFER_TEXT.trial}`}
        title="GST Billing Software for Small Businesses, Traders and Wholesalers"
        intro={
          <p>
            Make the GST invoice once. The e-way bill, the e-invoice, the party’s balance and your monthly figures come from it.
            Use it in the browser at your desk and in the Android app when you are out.
          </p>
        }
        actions={
          <>
            <SignupButton placement="billing_hero" label="Start Free Trial" className="btn-sand px-6 py-3.5 text-base shadow-lg" />
            <TrackedLink href="/download" event="app_download_click" placement="billing_hero" className="btn-ghost-dark px-5 py-3.5">Download Android App</TrackedLink>
          </>
        }
        note={<>{OFFER_TEXT.plansFrom} · {OFFER_TEXT.invoices} · {OFFER_TEXT.noCard}</>}
        visual={
          <ProductShot
            name="invoice"
            priority
            dark
            sizes="(min-width: 1200px) 620px, (min-width: 1024px) 52vw, 100vw"
            alt="Create Sales Invoice screen in EwayEasy with the buyer filled from the GSTIN, product lines with HSN and GST, and a live preview of the invoice (sample data)"
          />
        }
      />

      <section className="section" aria-labelledby="flow-h">
        <div className="container">
          <div className="max-w-3xl">
            <p className="eyebrow">How it works</p>
            <h2 id="flow-h" className="h2 mt-2">From a saved product to money in the bank</h2>
            <p className="mt-4 text-ink-soft">
              Billing gets slow when the same buyer, item and amount are typed in the bill, on the portal and in a payment register.
              EwayEasy keeps them in one place. You type a thing once and every later step reads it from there.
            </p>
          </div>
          <WorkflowStrip className="mt-10" label="From a saved product to the payment" steps={FLOW} />
        </div>
      </section>

      <section id="gst-invoices" className="section scroll-mt-20 bg-white" aria-labelledby="inv-h">
        <div className="container grid grid-cols-1 items-start gap-10 lg:grid-cols-2">
          <div>
            <p className="eyebrow">GST invoices</p>
            <h2 id="inv-h" className="h2 mt-2">Create GST invoices without working out the tax</h2>
            <p className="mt-4 text-ink-soft">
              Pick the buyer and the products. EwayEasy takes the HSN code and GST rate from the product, compares your state with the
              place of supply and splits the tax into CGST and SGST or IGST. The PDF is ready to print or send on WhatsApp.
            </p>
            <Ticks
              className="mt-6"
              items={[
                'Your own number series, so no number is used twice',
                'Rates with or without GST, discounts, freight and other charges',
                'Bill to and ship to at different addresses',
                'Your logo, signature, bank details and a UPI QR code for payment',
                'A choice of layouts and colours, with an HSN-wise tax table if you want one',
              ]}
            />
            <p className="mt-6 text-sm text-ink-soft">
              Need a single bill today? The <Link href="/invoice-generator" className="font-semibold text-brand-700 underline">free invoice generator</Link> makes
              one without an account.
            </p>
          </div>
          <div className="rounded-4xl border border-brand-900/10 bg-cream p-6 md:p-8">
            <h3 className="font-display text-xl font-bold text-ink">The right document for each case</h3>
            <dl className="mt-5 divide-y divide-brand-900/10">
              {DOCUMENTS.map((d) => (
                <div key={d.name} className="grid gap-1 py-3 sm:grid-cols-[150px_1fr] sm:gap-4">
                  <dt className="font-semibold text-ink">{d.name}</dt>
                  <dd className="text-sm leading-6 text-ink-soft">{d.use}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section id="products" className="section scroll-mt-20" aria-labelledby="prod-h">
        <div className="container grid grid-cols-1 items-center gap-10 lg:grid-cols-[1fr_1.1fr]">
          <div>
            <p className="eyebrow">Saved products</p>
            <h2 id="prod-h" className="h2 mt-2">Save a product once, bill it in two taps</h2>
            <p className="mt-4 text-ink-soft">
              A saved product keeps its HSN code, GST rate, unit and price. One product can hold up to 50 variants, such as 1/2 inch and
              1 inch of the same pipe, each with its own rate. Your list stays short and the right rate comes up every time.
            </p>
            <Ticks
              className="mt-6"
              items={[
                'Upload the list from Excel or Google Sheets as a CSV file',
                'Packs, such as a box of 24, next to single pieces',
                <>The same products make your <Link href="/product-catalogue-maker" className="font-semibold text-brand-700 underline underline-offset-2">product catalogue</Link> and order link</>,
              ]}
            />
          </div>
          <ProductShot name="catalogue" sizes="(min-width: 1024px) 560px, 100vw" alt="First page of a product catalogue PDF made in EwayEasy from saved products: a steel bottle with four sizes, each with its item code and rate (sample data)" />
        </div>
      </section>

      <section id="purchases-payments" className="section scroll-mt-20 bg-white" aria-labelledby="buy-h">
        <div className="container grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.1fr_1fr]">
          <ProductShot name="reports" className="order-last lg:order-first" sizes="(min-width: 1024px) 560px, 100vw" alt="Reports page in the EwayEasy web app with sales, GST and totals for the chosen period (sample data)" />
          <div>
            <p className="eyebrow">Purchases, payments and reports</p>
            <h2 id="buy-h" className="h2 mt-2">Know what you sold, bought and still have to collect</h2>
            <p className="mt-4 text-ink-soft">
              Enter supplier bills, expenses and the money you receive or pay, by cash or bank account. Each party’s ledger shows the
              balance at any moment, and you can send the statement as a PDF.
            </p>
            <Ticks
              className="mt-6"
              items={[
                'Purchase bills with GST, in the supplier’s ledger',
                'Cash and bank books with a running balance',
                'Sales and purchase reports with CGST, SGST and IGST for the month',
                'Stock for each product and variant, in plans with stock',
              ]}
            />
          </div>
        </div>
      </section>

      <section className="section bg-brand-700 text-white" aria-labelledby="gov-h">
        <div className="container grid grid-cols-1 gap-8 lg:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sand">After the invoice</p>
            <h2 id="gov-h" className="mt-2 font-display text-3xl font-bold leading-tight md:text-4xl">E-way bill and e-invoice from the same bill</h2>
            <p className="mt-4 max-w-xl text-brand-50/90">
              This is where most billing apps stop and the typing starts again. EwayEasy sends the saved invoice to the official systems
              and brings back the numbers.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <SignupButton placement="billing_flow" label="Start on the web" className="btn-sand px-5 py-3" />
              <PlayBadge placement="billing-flow" />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-3xl bg-white/10 p-6 ring-1 ring-white/15">
              <h3 className="font-display text-xl font-bold">E-way bill</h3>
              <p className="mt-2 text-sm leading-6 text-brand-50/90">
                Part A comes from the invoice, the distance from the PIN codes. Add the vehicle and generate, one bill or many at once.
              </p>
              <Link href="/eway-bill-generator" className="mt-4 inline-block font-semibold text-sand underline underline-offset-2">E-way bill generator</Link>
            </div>
            <div className="rounded-3xl bg-white/10 p-6 ring-1 ring-white/15">
              <h3 className="font-display text-xl font-bold">E-invoice</h3>
              <p className="mt-2 text-sm leading-6 text-brand-50/90">
                If e-invoicing applies to you, the IRN and signed QR code print on your invoice, with the e-way bill in the same step.
              </p>
              <Link href="/einvoice-generation" className="mt-4 inline-block font-semibold text-sand underline underline-offset-2">E-invoice software</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="who-h">
        <div className="container">
          <div className="max-w-3xl">
            <p className="eyebrow">Who uses it</p>
            <h2 id="who-h" className="h2 mt-2">Billing for the way your business sells</h2>
          </div>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {WHO.map((w) => (
              <li key={w.title}>
                <Link href={w.href} className="block h-full rounded-3xl border border-brand-900/10 bg-white p-6 transition hover:border-brand-500 hover:shadow-card">
                  <h3 className="font-display text-lg font-bold text-ink">{w.title}</h3>
                  <p className="mt-2 text-[15px] leading-7 text-ink-soft">{w.text}</p>
                  <p className="mt-3 text-sm font-medium leading-6 text-brand-700">{w.uses}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="compare" className="section scroll-mt-20 bg-white" aria-labelledby="cmp-h">
        <div className="container">
          <div className="max-w-3xl">
            <p className="eyebrow">Which one do you need</p>
            <h2 id="cmp-h" className="h2 mt-2">Excel, a free bill maker or billing software</h2>
            <p className="mt-4 text-ink-soft">
              You do not always need software. For a few bills a month, an Excel sheet or a free bill maker is enough. Billing software
              pays off when you repeat the same buyers and products, or when goods go out with an e-way bill.
            </p>
          </div>
          <div className="mt-8">
            <DataTable
              caption="Excel, the free invoice generator and EwayEasy compared"
              columns={['What to compare', 'Excel format', 'Free invoice generator', 'EwayEasy account']}
              rows={COMPARE}
              width="wide"
            />
          </div>
          <p className="mt-4 text-sm text-ink-soft">
            Start where you are: <Link href="/invoice-format-excel" className="font-semibold text-brand-700 underline">invoice formats in Excel</Link>,
            the <Link href="/invoice-generator" className="font-semibold text-brand-700 underline">free invoice generator</Link>, or read{' '}
            <Link href="/blog/billing-software-vs-excel" className="font-semibold text-brand-700 underline">when to move from Excel</Link>.
          </p>
        </div>
      </section>

      <section className="section" aria-labelledby="start-h">
        <div className="container">
          <div className="max-w-3xl">
            <p className="eyebrow">Moving over</p>
            <h2 id="start-h" className="h2 mt-2">How to switch without a gap in your invoice numbers</h2>
          </div>
          <StepList
            steps={[
              { title: 'Add your business', text: 'Enter your GSTIN. Your registered name, address and state fill in. Add your logo and bank details.' },
              { title: 'Bring your products', text: 'Upload them as a CSV file, or add the 20 you sell most and the rest as you bill them.' },
              { title: 'Set the next invoice number', text: 'If your last bill was 142, type 143 on your first invoice here. The next ones follow, and the year’s numbers stay in order.' },
              { title: 'Enter what parties owe', text: 'Add each party’s opening balance in the ledger, so the first statement you send is already right.' },
            ]}
          />
        </div>
      </section>

      <section id="pricing" className="section scroll-mt-20 bg-white" aria-labelledby="price-h">
        <div className="container grid grid-cols-1 items-start gap-10 lg:grid-cols-[1fr_1.3fr]">
          <div>
            <p className="eyebrow">Pricing</p>
            <h2 id="price-h" className="h2 mt-2">{OFFER_TEXT.trial}, then a plan that fits</h2>
            <p className="mt-4 text-ink-soft">
              Every paid plan has unlimited GST invoices, parties and products. They differ in e-way bills, e-invoices and stock. {OFFER_TEXT.after}
            </p>
            <Link href="/pricing" className="btn-ghost mt-6">All plans side by side</Link>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-brand-900/10 bg-white">
            <table className="w-full min-w-[560px] border-collapse text-left text-sm">
              <caption className="sr-only">EwayEasy plans: price, e-way bills, e-invoices and stock</caption>
              <thead>
                <tr className="bg-brand-700 text-white">
                  <th scope="col" className="px-4 py-3 font-semibold">Plan</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Price a month</th>
                  <th scope="col" className="px-4 py-3 font-semibold">E-way bills</th>
                  <th scope="col" className="px-4 py-3 font-semibold">E-invoices</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Stock</th>
                </tr>
              </thead>
              <tbody>
                {[TRIAL, ...PLANS].map((p, i) => (
                  <tr key={p.id} className={i % 2 ? 'bg-cream' : 'bg-white'}>
                    <th scope="row" className="px-4 py-2.5 font-medium text-ink">{p.name}</th>
                    <td className="px-4 py-2.5 text-ink-soft">{p.prices ? planRupees(p.prices.month) : 'Free'}</td>
                    <td className="px-4 py-2.5 text-ink-soft">{planValue(p.limits.ewb, { need: 'ewb', monthly: true })}</td>
                    <td className="px-4 py-2.5 text-ink-soft">{planValue(p.limits.einvoice, { need: 'einvoice', monthly: true })}</td>
                    <td className="px-4 py-2.5 text-ink-soft">{p.limits.stock ? 'Yes' : 'No'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="limits-h">
        <div className="container max-w-4xl">
          <h2 id="limits-h" className="h2">What EwayEasy does not do</h2>
          <p className="mt-4 text-ink-soft">Check these before you decide, so that you do not have to switch twice.</p>
          <ul className="mt-6 grid gap-3 text-ink-soft sm:grid-cols-2">
            {[
              'It is not double-entry accounting: no balance sheet or profit and loss statement.',
              'It does not file GST returns. You file on the GST portal.',
              'One account is one business with one GSTIN, and one sign-in.',
              'E-invoices are made one at a time. Export invoices are not covered.',
              'There is no iPhone app; the web app opens in any browser.',
              'Plan on an internet connection: it is not made for offline billing.',
            ].map((t) => (
              <li key={t} className="rounded-2xl border border-brand-900/10 bg-white px-5 py-4 text-[15px] leading-7">{t}</li>
            ))}
          </ul>
          <IndependenceNote className="mt-8" />
        </div>
      </section>

      <section className="section bg-white" aria-labelledby="faq-h">
        <div className="container max-w-4xl">
          <p className="eyebrow">FAQ</p>
          <h2 id="faq-h" className="h2 mt-2">GST billing software questions</h2>
          <FaqList items={FAQ} className="mt-8" />
        </div>
      </section>

      <section className="section">
        <div className="container"><LinkHub current={PATH} /></div>
      </section>
    </>
  );
}
