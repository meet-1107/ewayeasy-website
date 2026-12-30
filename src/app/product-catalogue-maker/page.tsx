import Link from 'next/link';
import DataTable from '@/components/DataTable';
import JsonLd from '@/components/JsonLd';
import LinkHub from '@/components/LinkHub';
import PlayBadge from '@/components/PlayBadge';
import ProductHero from '@/components/ProductHero';
import ProductShot from '@/components/ProductShot';
import { FaqList, Ticks } from '@/components/ProductBits';
import { CheckList, StepList } from '@/components/feature-pages/FeatureBlocks';
import { SignupButton, TrackedLink } from '@/components/Tracked';
import { FROM_PRICE, OFFER_TEXT } from '@/lib/offer';
import { PLANS, TRIAL, planRupees, planValue } from '@/lib/plans';
import { faqLd, pageMeta } from '@/lib/seo';

// Product page for "product catalogue maker", "catalogue PDF", "price list maker" (30 Dec 2026). Every claim was checked
// in the app's code: app/catalogue.tsx, lib/catalogue-pdf.ts, lib/product-csv.ts and the order page of the server.
const PATH = '/product-catalogue-maker';

export const metadata = pageMeta({
  title: 'Product Catalogue Maker: PDF, Price List & Order Link',
  description:
    'Make a product catalogue PDF with your logo, photos, variants and rates, share it on WhatsApp, or send a link where customers order. Web + Android, free for 1 month.',
  path: PATH,
  image: '/images/product/catalogue-1600.webp',
});

const STEPS = [
  {
    title: 'Add your products',
    text: 'Type them in with a photo, rate, HSN code and description, or bring up to 2,000 rows from Excel or Google Sheets as a CSV file. The ready format is in the app.',
  },
  {
    title: 'Tick what to show',
    text: 'Tick the products that go in, and share all of them or one category. Your choice is saved, so next month you only change what is new.',
  },
  {
    title: 'Check the preview',
    text: 'Show the rates or leave them out. The preview has the same pages as the PDF, and you can open it full screen in front of a customer.',
  },
  {
    title: 'Share it',
    text: 'Send the PDF on WhatsApp or e-mail, or make an order link that opens in any browser.',
  },
];

/** A made-up price list, to show how one product holds its sizes. */
const VARIANTS: { size: string; length: string; brand: string; pack: string; rate: string; stock: string }[] = [
  { size: '1/2 inch', length: '3 m', brand: 'Brand A', pack: 'Bundle of 10', rate: '₹120', stock: '340' },
  { size: '3/4 inch', length: '3 m', brand: 'Brand A', pack: 'Bundle of 10', rate: '₹175', stock: '18, low' },
  { size: '1 inch', length: '5 m', brand: 'Brand B', pack: 'Bundle of 5', rate: '₹320', stock: '95' },
];

const INCLUDE: { label: string; text: string }[] = [
  { label: 'Name your buyers use', text: 'Write “UPVC pipe SCH 40”, not an internal code. Keep the code in its own field.' },
  { label: 'One clear photo', text: 'Plain background, the whole product in the frame. The same angle for similar items.' },
  { label: 'Size, brand and packing', text: 'These are the questions a buyer calls about. Answer them on the page.' },
  { label: 'Rate, and whether GST is in it', text: 'Say Exclusive or Inclusive GST and show the GST rate. This avoids most arguments at billing.' },
  { label: 'HSN code', text: 'The buyer’s accountant needs it, and your invoice will use the same one.' },
  { label: 'The date of the rates', text: 'Rates change. A date tells the buyer whether to ask for a new list.' },
];

const PROBLEMS: { title: string; text: string }[] = [
  { title: 'Old rates keep coming back', text: 'You change one price, remake the file and send it again. Someone still orders from last month’s copy.' },
  { title: 'The same item under three names', text: '“Pipe 1/2”, “Half inch pipe” and “UPVC 1/2 white” are one product. At billing you have to guess.' },
  { title: 'Every order is typed twice', text: 'The buyer writes it in a chat. You read it, find each rate and HSN code, and type it all into an invoice.' },
];

const TOOLS: { label: string; cells: string[] }[] = [
  { label: 'Photos, sizes and packs', cells: ['You arrange them by hand', 'Yes', 'Yes, up to 50 variants a product'] },
  { label: 'Order link', cells: ['No', 'Often', 'Yes, from the Standard plan'] },
  { label: 'HSN code and GST rate', cells: ['A column you fill in', 'Often missing; check the app', 'Saved with each product'] },
  { label: 'Order to GST invoice', cells: ['Typed again', 'Usually another app', 'Yes, in the same account'] },
  { label: 'Stock', cells: ['A formula you maintain', 'Varies', 'Goes down with each sale, from the Standard plan'] },
  { label: 'E-way bill and e-invoice', cells: ['No', 'No', 'Yes, from the invoice'] },
  { label: 'Best for', cells: ['A short list that rarely changes', 'Showing products, billing elsewhere', 'Taking orders and billing them'] },
];

const COMPARE: { what: string; pdf: string; link: string }[] = [
  { what: 'Best for', pdf: 'New customers, print, visits', link: 'Regular buyers who reorder' },
  { what: 'Rates', pdf: 'Shown or hidden, fixed on the date printed', link: 'Shown or hidden, always as saved now' },
  { what: 'Customer can order', pdf: 'No, they call or message you', link: 'Yes, by pack, box pack or quantity' },
  { what: 'After you change a rate', pdf: 'Make and send a new PDF', link: 'The same link shows the new rate' },
  { what: 'Who can use it', pdf: 'Anyone you send the file to', link: 'Saved parties only, or anyone: you decide' },
];

const ORDERS_PLAN = PLANS.find((plan) => plan.limits.orders !== 0)!;

const FAQ: { q: string; a: string }[] = [
  {
    q: 'How do I make a product catalogue PDF?',
    a: 'Save your products in EwayEasy with photo, rate and description, tick the ones to show, and tap Share PDF. The catalogue is laid out for you, with your logo and business name on top and the products grouped by category.',
  },
  {
    q: 'Can I make a catalogue without prices?',
    a: 'Yes. Untick Show rates and the PDF shows only the products, their codes, details and variants. The order link has the same switch of its own, so one can show rates while the other does not.',
  },
  {
    q: 'Can I add sizes, colours or packs?',
    a: 'Yes. A product can have up to 50 variants, such as sizes or colours, each with its own item code and rate. You can also set packs, for example a pack of 6 and a box pack of 24, and customers can order by pack.',
  },
  {
    q: 'What is the difference between a catalogue and a price list?',
    a: 'A catalogue shows the products: photo, details and choices. A price list shows the rates, usually without photos. In EwayEasy it is one document with a switch: with Show rates on, the catalogue is your price list too.',
  },
  {
    q: 'Can I use the same products for billing?',
    a: 'Yes. The catalogue is made from the products you bill with. Pick one on an invoice and its HSN code, GST rate, unit and price fill in. Change a rate once, and the next invoice and the next catalogue both use it.',
  },
  {
    q: 'Do my customers need the app to order?',
    a: 'No. The link opens in any browser. The customer picks products and quantities, fills in the firm’s name, mobile number and address, and sends the order. It reaches Customer orders in your account.',
  },
  {
    q: 'Can only my own customers order from the link?',
    a: 'Yes. Choose Saved parties and an order goes through only when the mobile number or GSTIN matches a customer you saved. Choose Anyone to let new customers order too. You can stop a link at any time.',
  },
  {
    q: 'Which plan has the catalogue and the order link?',
    a: `Every plan has the catalogue PDF. It starts at ${FROM_PRICE} a month with ${PLANS[0]!.limits.catalogue} products in the catalogue, and the largest plan has no limit. Customer orders and stock start with ${ORDERS_PLAN.name} at ${planRupees(ORDERS_PLAN.prices.month)} a month. The free month has ${TRIAL.limits.catalogue} catalogue products and ${TRIAL.limits.orders} orders to try.`,
  },
  {
    q: 'Does an order become an invoice?',
    a: 'Yes. Open the order and make the GST invoice from it; the products and quantities are already there. From the same invoice you can generate the e-invoice and the e-way bill.',
  },
];

export default function ProductCatalogueMakerPage() {
  return (
    <>
      <JsonLd data={faqLd(FAQ)} />

      <ProductHero
        crumbs={[{ name: 'Features', href: '/features' }, { name: 'Product catalogue maker', href: PATH }]}
        eyebrow={`Web + Android · ${OFFER_TEXT.trial}`}
        title="Product Catalogue Maker That Turns Orders Into GST Invoices"
        intro={
          <p>
            Make a catalogue PDF with your logo, photos, sizes and rates. Send it on WhatsApp, or share a link where customers
            order. The order then becomes the GST invoice, with nothing typed again.
          </p>
        }
        actions={
          <>
            <SignupButton placement="catalogue_hero" label="Start Free Trial" className="btn-sand px-6 py-3.5 text-base shadow-lg" />
            <TrackedLink href="/download" event="app_download_click" placement="catalogue_hero" className="btn-ghost-dark px-5 py-3.5">Download Android App</TrackedLink>
          </>
        }
        note={<>{OFFER_TEXT.trial} · {OFFER_TEXT.plansFrom} · {OFFER_TEXT.noCard}</>}
        visual={
          <ProductShot
            name="catalogue"
            priority
            dark
            sizes="(min-width: 1200px) 620px, (min-width: 1024px) 52vw, 100vw"
            alt="First page of a product catalogue PDF made in EwayEasy: the business logo, name and GSTIN on top, then a steel water bottle with its photo, HSN code, rate range and four sizes with item codes and rates (sample data)"
          />
        }
      />

      <section className="section bg-white" aria-labelledby="why-h">
        <div className="container">
          <div className="max-w-3xl">
            <p className="eyebrow">Why not just a file</p>
            <h2 id="why-h" className="h2 mt-2">Where a WhatsApp PDF and an Excel price list go wrong</h2>
          </div>
          <ul className="mt-8 grid gap-5 md:grid-cols-3">
            {PROBLEMS.map((p) => (
              <li key={p.title} className="rounded-3xl border border-brand-900/10 bg-cream p-6">
                <h3 className="font-display text-lg font-bold text-ink">{p.title}</h3>
                <p className="mt-2 text-[15px] leading-7 text-ink-soft">{p.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section" aria-labelledby="steps-h">
        <div className="container">
          <div className="max-w-3xl">
            <p className="eyebrow">How it works</p>
            <h2 id="steps-h" className="h2 mt-2">Make a product catalogue in four steps</h2>
            <p className="mt-4 text-ink-soft">
              A product catalogue is a list of what you sell, with a photo, details and the rate of each item. In EwayEasy it is made
              from the same products you use on invoices, so a new rate is typed once. There is no page to design and nothing to
              copy into a template.
            </p>
          </div>
          <StepList steps={STEPS} />
        </div>
      </section>

      <section id="price-list" className="section scroll-mt-20 bg-white" aria-labelledby="price-h">
        <div className="container grid grid-cols-1 items-start gap-10 lg:grid-cols-2">
          <div>
            <p className="eyebrow">Price list and variants</p>
            <h2 id="price-h" className="h2 mt-2">One price list, with every size and colour</h2>
            <p className="mt-4 text-ink-soft">
              A catalogue with rates is also your price list. Each variant gets its own line with its item code and rate, and the
              product shows the lowest to the highest rate on top. The PDF prints the date the rates are from, so an old copy is easy
              to spot.
            </p>
            <Ticks
              className="mt-6"
              items={[
                'Up to 50 variants of a product: size, colour, capacity or grade',
                'Packs, such as a pack of 6 and a box pack of 24',
                'Rates with or without GST, with the GST rate beside them',
                'Categories and sub categories in the order your buyers know',
                'A photo, description and details such as brand or material',
              ]}
            />
          </div>
          <div className="rounded-4xl border border-brand-900/10 bg-cream p-6 md:p-8">
            <h3 className="font-display text-xl font-bold text-ink">Already have the list in Excel?</h3>
            <p className="mt-3 text-ink-soft">
              Download the ready format, paste your columns and choose the file. EwayEasy shows what it will add or change before
              anything is saved, and points to the rows that need a fix.
            </p>
            <p className="mt-4 text-sm text-ink-soft">
              <strong className="text-ink">A tip that saves time:</strong> write the product name the same way in every row of its
              variants. Rows with the same name become one product with many sizes.
            </p>
            <p className="mt-4 text-sm text-ink-soft">
              Need the right code for a product? Use the free <Link href="/tools/hsn-code-lookup" className="font-semibold text-brand-700 underline">HSN code lookup</Link>.
            </p>
          </div>
        </div>
      </section>

      <section id="variants" className="section scroll-mt-20" aria-labelledby="variants-h">
        <div className="container">
          <div className="max-w-3xl">
            <p className="eyebrow">Example</p>
            <h2 id="variants-h" className="h2 mt-2">One product, many sizes: a pipe dealer’s price list</h2>
            <p className="mt-4 text-ink-soft">
              A pipe in three sizes is one product, not three. Save “UPVC pipe SCH 40” once and give each size its own rate. The
              catalogue shows them under one photo, and on the invoice you pick the size.
            </p>
          </div>
          <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1.3fr_1fr]">
            <div className="overflow-x-auto rounded-2xl border border-brand-900/10 bg-white">
              <table className="w-full min-w-[520px] border-collapse text-left text-sm">
                <caption className="border-b border-brand-900/10 px-4 py-3 text-left font-semibold text-ink">UPVC pipe SCH 40 · HSN 391723 · 18% GST · rates exclusive of GST, per piece</caption>
                <thead>
                  <tr className="bg-brand-700 text-white">
                    {['Size', 'Length', 'Brand', 'Pack', 'Rate', 'Stock'].map((h) => <th key={h} scope="col" className="px-4 py-3 font-semibold">{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {VARIANTS.map((v, i) => (
                    <tr key={v.size} className={i % 2 ? 'bg-cream' : 'bg-white'}>
                      <th scope="row" className="px-4 py-3 font-medium text-ink">{v.size}</th>
                      <td className="px-4 py-3 text-ink-soft">{v.length}</td>
                      <td className="px-4 py-3 text-ink-soft">{v.brand}</td>
                      <td className="px-4 py-3 text-ink-soft">{v.pack}</td>
                      <td className="px-4 py-3 text-ink-soft">{v.rate}</td>
                      <td className="px-4 py-3 text-ink-soft">{v.stock}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="px-4 py-3 text-xs text-ink-faint">An example with made-up rates and stock. Stock is for you only, in plans with stock; it is not printed in the catalogue.</p>
            </div>
            <div>
              <h3 className="font-display text-xl font-bold text-ink">When to make a separate product</h3>
              <p className="mt-3 text-ink-soft">
                Use variants when the HSN code, GST rate and unit are the same and only the size, colour or brand changes. Make a new
                product when the HSN code or the GST rate is different, because every invoice line takes both from the product.
              </p>
              <Link href="/blog/product-variants-sizes-and-prices" className="mt-4 inline-block font-semibold text-brand-700 hover:underline">
                How to organise sizes, brands and rates →
              </Link>
            </div>
          </div>
          <div className="mt-14 max-w-3xl">
            <h2 className="h2">What to put in a product catalogue</h2>
            <p className="mt-4 text-ink-soft">Six things decide whether a buyer orders from the page or calls to ask.</p>
          </div>
          <CheckList items={INCLUDE} />
          <p className="mt-6 text-sm text-ink-soft">
            Making one from zero? Follow <Link href="/blog/how-to-make-product-catalogue-pdf" className="font-semibold text-brand-700 underline">how to make a product catalogue PDF</Link>.
          </p>
        </div>
      </section>

      <section id="order-link" className="section scroll-mt-20 bg-white" aria-labelledby="link-h">
        <div className="container">
          <div className="max-w-3xl">
            <p className="eyebrow">PDF or link</p>
            <h2 id="link-h" className="h2 mt-2">Catalogue PDF or order link: which one to send</h2>
            <p className="mt-4 text-ink-soft">
              Send the PDF when someone wants to see what you sell. Send the order link when they are ready to buy: it opens in any
              browser, the customer picks products by pack, box or quantity, and the order lands in your account. You then make the
              invoice from the order.
            </p>
          </div>
          <div className="mt-8 overflow-x-auto rounded-2xl border border-brand-900/10 bg-white">
            <table className="w-full min-w-[560px] border-collapse text-left text-sm">
              <caption className="sr-only">Catalogue PDF compared with the order link</caption>
              <thead>
                <tr className="bg-brand-700 text-white">
                  <th scope="col" className="px-4 py-3 font-semibold"><span className="sr-only">Question</span></th>
                  <th scope="col" className="px-4 py-3 font-semibold">Catalogue PDF</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Order link</th>
                </tr>
              </thead>
              <tbody>
                {COMPARE.map((r, i) => (
                  <tr key={r.what} className={i % 2 ? 'bg-cream' : 'bg-white'}>
                    <th scope="row" className="px-4 py-3 font-medium text-ink">{r.what}</th>
                    <td className="px-4 py-3 text-ink-soft">{r.pdf}</td>
                    <td className="px-4 py-3 text-ink-soft">{r.link}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-sm text-ink-soft">
            Check a new customer before you send goods. An order from the link is a request, not a payment: EwayEasy does not collect
            money for you.
          </p>
        </div>
      </section>

      <section className="section bg-brand-700 text-white" aria-labelledby="flow-h">
        <div className="container grid grid-cols-1 items-center gap-10 lg:grid-cols-[1fr_1.1fr]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sand">From catalogue to dispatch</p>
            <h2 id="flow-h" className="mt-2 font-display text-3xl font-bold leading-tight md:text-4xl">The order becomes the invoice, the e-invoice and the e-way bill</h2>
            <p className="mt-4 max-w-xl text-brand-50/90">
              A separate catalogue app stops at the order. Here the same product carries its HSN code and GST rate all the way to the
              truck.
            </p>
            <Ticks
              dark
              className="mt-6"
              items={[
                <>Order to <Link href="/gst-billing-software" className="underline underline-offset-2">GST invoice</Link>, with the buyer and products filled in</>,
                <><Link href="/einvoice-generation" className="underline underline-offset-2">E-invoice (IRN)</Link> for B2B sales, if it applies to you</>,
                <><Link href="/eway-bill-generator" className="underline underline-offset-2">E-way bill</Link> from the same invoice</>,
                'Stock goes down with the sale, for each variant, in plans with stock',
              ]}
            />
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <SignupButton placement="catalogue_flow" label="Start on the web" className="btn-sand px-5 py-3" />
              <PlayBadge placement="catalogue-flow" />
            </div>
          </div>
          <ProductShot name="invoice" dark sizes="(min-width: 1024px) 560px, 100vw" alt="Create Sales Invoice screen in the EwayEasy web app with the buyer, item lines and a live invoice preview (sample data)" />
        </div>
      </section>

      <section id="compare" className="section scroll-mt-20" aria-labelledby="tools-h">
        <div className="container">
          <div className="max-w-3xl">
            <p className="eyebrow">Compare</p>
            <h2 id="tools-h" className="h2 mt-2">Excel, a catalogue app or EwayEasy</h2>
            <p className="mt-4 text-ink-soft">
              If you only need a good-looking list once a year, Excel or a design tool is enough. A catalogue inside your billing
              pays off when customers order from it and you bill those orders.
            </p>
          </div>
          <div className="mt-8">
            <DataTable
              caption="Excel, a separate catalogue app and EwayEasy compared"
              columns={['What to compare', 'Excel or a PDF by hand', 'Separate catalogue app', 'EwayEasy']}
              rows={TOOLS}
              width="wide"
            />
          </div>
          <p className="mt-4 text-sm text-ink-faint">The middle columns describe a category, not one product. Features differ, so check before you choose.</p>
        </div>
      </section>

      <section className="section bg-white" aria-labelledby="plans-h">
        <div className="container grid grid-cols-1 items-center gap-10 lg:grid-cols-2">
          <div>
            <p className="eyebrow">Pricing</p>
            <h2 id="plans-h" className="h2 mt-2">How many products each plan shows</h2>
            <p className="mt-4 text-ink-soft">
              Every paid plan lets you save unlimited products and make unlimited GST invoices. The limit here is only on how many
              products the catalogue shows at a time. Customer orders and stock start with the Standard plan.
            </p>
            <Link href="/pricing" className="btn-ghost mt-6">Full pricing</Link>
          </div>
          <div className="overflow-hidden rounded-2xl border border-brand-900/10 bg-white">
            <table className="w-full border-collapse text-left text-sm">
              <caption className="sr-only">Catalogue size and customer orders in each plan</caption>
              <thead>
                <tr className="bg-brand-700 text-white">
                  <th scope="col" className="px-4 py-3 font-semibold">Plan</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Products in the catalogue</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Customer orders</th>
                </tr>
              </thead>
              <tbody>
                {[TRIAL, ...PLANS].map((p, i) => (
                  <tr key={p.id} className={i % 2 ? 'bg-cream' : 'bg-white'}>
                    <th scope="row" className="px-4 py-2.5 font-medium text-ink">{p.name}{p.prices ? ` · ${planRupees(p.prices.month)}` : ''}</th>
                    <td className="px-4 py-2.5 text-ink-soft">{planValue(p.limits.catalogue, { need: 'catalogue' })}</td>
                    <td className="px-4 py-2.5 text-ink-soft">{planValue(p.limits.orders, { need: 'orders', monthly: true })}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="px-4 py-3 text-xs text-ink-faint">Prices are for one month.</p>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="faq-h">
        <div className="container max-w-4xl">
          <p className="eyebrow">FAQ</p>
          <h2 id="faq-h" className="h2 mt-2">Product catalogue questions</h2>
          <FaqList items={FAQ} className="mt-8" />
        </div>
      </section>

      <section className="section">
        <div className="container"><LinkHub current={PATH} /></div>
      </section>
    </>
  );
}
