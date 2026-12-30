import Link from 'next/link';
import JsonLd from '@/components/JsonLd';
import DispatchChecklist from '@/components/DispatchChecklist';
import LinkHub from '@/components/LinkHub';
import PlayBadge from '@/components/PlayBadge';
import ProductHero from '@/components/ProductHero';
import ProductShot from '@/components/ProductShot';
import { ApiLoginSetup, FaqList, IndependenceNote, Ticks } from '@/components/ProductBits';
import { SignupButton, TrackedLink } from '@/components/Tracked';
import DispatchTimeCalculator from '@/components/tools/DispatchTimeCalculator';
import { EWB_PLAN, FROM_PRICE, OFFER_TEXT } from '@/lib/offer';
import { PLANS, TRIAL, planRupees } from '@/lib/plans';
import { pageMeta, softwareAppLd } from '@/lib/seo';

// Product page for "e-way bill generator" searches (new, 12 Dec 2026). The how-to guide for the portal stays at
// /eway-bill-generation and post-generation actions at /eway-bill-management-app, so the three don't compete.
// 30 Dec 2026 (owner's SEO plan): movements other than a plain sale, choosing between portal and app, how to tell that a
// bill is really generated, why one is refused, and a checklist to print.
const PATH = '/eway-bill-generator';
const DESCRIPTION =
  'Generate e-way bills online from your GST invoice or delivery challan, one or many at once. Portal vs app, Part A and Part B, common errors. Free for 1 month.';

export const metadata = pageMeta({
  title: 'E-Way Bill Generator Online: Generate from Invoice or in Bulk',
  description: DESCRIPTION,
  path: PATH,
  image: '/images/product/generate-1600.webp',
});

const NEXT = '/app/eway-bill/generate';

const STEPS: { shot: 'invoice' | 'generate' | 'ewb-view'; title: string; text: string; points: string[]; alt: string }[] = [
  {
    shot: 'invoice',
    title: 'Pick or create the sales invoice',
    text: 'The e-way bill repeats what is on your invoice, so it starts there. Make the GST sales invoice in EwayEasy or choose one you saved.',
    points: ['Buyer details fill in from the GSTIN', 'Saved products bring their HSN code and GST rate', 'CGST/SGST or IGST worked out on every line'],
    alt: 'Create Sales Invoice screen in the EwayEasy web app with the buyer, item lines and a live invoice preview (sample data)',
  },
  {
    shot: 'generate',
    title: 'Check Part A, add the transport details',
    text: 'Part A comes from the invoice. Choose the transport mode, enter the vehicle number or a transporter ID for Part B, and check the distance.',
    points: ['Road, rail, air or ship', 'Distance filled from the dispatch and delivery PIN codes', 'A bill summary beside the form before you submit'],
    alt: 'Generate E-Way Bill screen, transport details step: transport mode Road, vehicle number GJ03AB1234, distance 215 km and a bill summary (sample data)',
  },
  {
    shot: 'ewb-view',
    title: 'Generate, then print or share',
    text: 'Submit and the NIC e-way bill system issues the e-way bill number, with its valid-until time. Download the PDF, print it or share it on WhatsApp.',
    points: ['Validity comes from the portal, based on distance', 'Update Part B, extend or cancel from the same screen', 'No charge per bill; a refused bill does not count'],
    alt: 'A generated e-way bill in the EwayEasy web app with its number, valid-until time, Download PDF, Print and Share on WhatsApp buttons, and the bill actions (sample data)',
  },
];

/** What moves, and what to choose for it. Document types and reasons are those the app and the portal accept. */
const SITUATIONS: { title: string; doc: string; text: string; link: { label: string; href: string } }[] = [
  {
    title: 'Sale to a GST-registered buyer',
    doc: 'Tax invoice',
    text: 'Check the buyer’s GSTIN, the invoice number and date, HSN, quantity and value. Deliver to another address? Fill Ship To, so the PIN code and distance are right.',
    link: { label: 'Every field on the portal', href: '/eway-bill-generation' },
  },
  {
    title: 'Sale to an unregistered buyer',
    doc: 'Tax invoice, buyer as URP',
    text: 'Leave the GSTIN empty, or write URP on the portal. Name, address, state and PIN code are still needed. Goods above the value limit need an e-way bill here too.',
    link: { label: 'Documents and details you need', href: '/documents-required-for-eway-bill' },
  },
  {
    title: 'Goods sent for job work',
    doc: 'Delivery challan, reason Job work',
    text: 'The goods stay yours, so there is no invoice. Between states, goods from a principal to a job worker need an e-way bill whatever their value.',
    link: { label: 'E-way bill rules for job work', href: '/blog/eway-bill-rules-for-job-work' },
  },
  {
    title: 'Stock transfer to your own branch',
    doc: 'Delivery challan, reason For own use',
    text: 'This fits a move within one GSTIN. A branch in another state has its own GSTIN, so that transfer is generally billed on a tax invoice.',
    link: { label: 'Delivery challan or tax invoice?', href: '/blog/delivery-challan-vs-tax-invoice' },
  },
  {
    title: 'Exhibition, line sales or goods in lots',
    doc: 'Delivery challan with that reason',
    text: 'Choose Exhibition or fairs, Line sales or SKD/CKD/Lots, not Supply. The reason on the e-way bill has to match the challan the driver carries.',
    link: { label: 'Machinery sent in lots', href: '/blog/eway-bill-for-skd-ckd-lots' },
  },
  {
    title: 'Goods coming back from a buyer',
    doc: 'Buyer’s document, or a challan',
    text: 'The return is a new movement and the first e-way bill does not cover it. The buyer usually generates this one. A credit note alone cannot carry an e-way bill.',
    link: { label: 'Returns and special cases', href: '/blog/eway-bill-returns-and-special-transactions' },
  },
  {
    title: 'Vehicle not decided yet',
    doc: 'Transporter ID, no vehicle',
    text: 'Generate Part A with the transporter’s ID. The number waits up to 15 days for Part B. Validity starts, and goods may move, only after the vehicle is entered.',
    link: { label: 'Part A and Part B explained', href: '/blog/eway-bill-part-a-and-part-b-explained' },
  },
  {
    title: 'Your business makes e-invoices',
    doc: 'Tax invoice with IRN',
    text: 'Generate the IRN and the e-way bill in the same step. The goods and values come from the e-invoice, and you add only the transport details.',
    link: { label: 'E-invoice and e-way bill together', href: '/einvoice-generation' },
  },
];

const METHODS: { name: string; fits: string; need: string; limit: string }[] = [
  { name: 'Official portal', fits: 'A few bills a month', need: 'Portal login with OTP', limit: 'You type the invoice again for each bill' },
  { name: 'SMS', fits: 'A simple bill from a basic phone', need: 'Mobile number registered on the portal', limit: 'Coded messages, easy to mistype' },
  { name: 'JSON upload on the portal', fits: 'Many bills from an ERP or a register', need: 'The official Excel tool to make the JSON file', limit: 'One wrong row and you correct the file again' },
  { name: 'EwayEasy', fits: 'Invoices and e-way bills most days, one or many', need: 'One API login per GSTIN, set up once', limit: 'Paid plan after the free month; one company in an account' },
  { name: 'API in your own ERP', fits: 'Large companies with an IT team', need: 'A GSP contract and developers', limit: 'Cost and time to build' },
];

/** What a screen may say after Submit, and whether the truck may leave. */
const STATES: { state: string; means: string; go: string }[] = [
  { state: 'Generated', means: 'The official system returned an e-way bill number and a valid-until time.', go: 'Yes, if the vehicle number is right' },
  { state: 'Part A only', means: 'There is a number, but no vehicle. This is the Part A slip.', go: 'No. Add the vehicle first' },
  { state: 'No answer yet', means: 'The request was sent and the connection failed. The bill may exist.', go: 'No. Check the status, then submit again' },
  { state: 'Refused', means: 'The official system found a mistake. No bill was made.', go: 'No. Correct the reason shown' },
  { state: 'Cancelled', means: 'The number exists but covers nothing.', go: 'No. Generate a new bill' },
  { state: 'Expired', means: 'The valid-until time has passed.', go: 'No. An extension is possible only for 8 hours after expiry' },
];

const REFUSED: { why: string; fix: string }[] = [
  { why: 'E-way bill already generated for this document number (604)', fix: 'Find the first bill and use it. If it is wrong, cancel it within 24 hours. Never change the invoice number to get past this.' },
  { why: 'Buyer’s GSTIN is not valid (212)', fix: 'Ask the buyer for the GSTIN again and check that it is active.' },
  { why: 'Distance between the PIN codes is too high (702)', fix: 'Check both PIN codes first. The distance may be at most 10% away from the portal’s figure.' },
  { why: 'HSN code is not valid (216)', fix: 'Use the HSN code of the product, with the number of digits your turnover needs.' },
  { why: 'Invoice date is more than 180 days old (820)', fix: 'The portal does not accept it. Check that the date was typed correctly.' },
  { why: 'GSTIN is blocked because returns are pending (715)', fix: 'File the pending GSTR-3B returns. Generation opens again after that.' },
  { why: 'API login refused', fix: 'Check the username, which has _API_ in it, and the password you made for the API. They are not your portal login.' },
];

const PLATFORM: { feature: string; web: string; android: string }[] = [
  { feature: 'Generate an e-way bill from a GST invoice', web: 'Yes', android: 'Yes' },
  { feature: 'Bulk e-way bills from saved invoices', web: 'Yes', android: 'Yes' },
  { feature: 'Update Part B, extend, cancel', web: 'Yes', android: 'Yes' },
  { feature: 'Consolidated e-way bill', web: 'Yes', android: 'Yes' },
  { feature: 'GST sales invoice with live preview', web: 'Yes', android: 'Yes' },
  { feature: 'E-invoice (IRN) with the e-way bill', web: 'Yes', android: 'Yes' },
  { feature: 'Catalogue, customer orders and stock', web: 'Yes', android: 'Yes' },
  { feature: 'PDF, print and WhatsApp share', web: 'Yes', android: 'Yes' },
  { feature: 'Buy or change a plan', web: 'No, in the Android app', android: 'Yes, through Google Play' },
];

const FAQ: { q: string; a: string }[] = [
  {
    q: 'Can I generate an e-way bill online without logging in to the portal each time?',
    a: 'Yes. After a one-time API login setup for your GSTIN, EwayEasy files e-way bills on the official NIC system for you. You sign in to EwayEasy (Google or e-mail) and never type your normal portal password into it.',
  },
  {
    q: 'Is the e-way bill made in EwayEasy valid?',
    a: 'Yes. EwayEasy does not issue e-way bills itself. Each bill is generated on the official NIC e-way bill system through an authorised GSP, and the e-way bill number and validity come from that system, the same as a bill made on ewaybillgst.gov.in.',
  },
  {
    q: 'How much does it cost to generate an e-way bill?',
    a: `There is no charge per bill. The first month is free, with ${TRIAL.limits.ewb} e-way bills. After it, the ${EWB_PLAN.name} plan has ${EWB_PLAN.count} e-way bills a month and unlimited GST invoices at ${EWB_PLAN.price} a month; larger plans have more. If the portal refuses a bill, it does not count.`,
  },
  {
    q: 'Is the government e-way bill portal free?',
    a: 'Yes. The official portal has no charge for making an e-way bill. You pay EwayEasy for the invoices, the saved buyers and products, bulk generation and the records around it. If you make only a few bills a month, the portal may be enough.',
  },
  {
    q: 'What do I need before my first e-way bill?',
    a: 'Your GSTIN and business details, and the e-way bill API username and password created once on the portal under Registration → For GSP, choosing Chartered Information Systems Private Limited as the GSP. The app shows each portal screen.',
  },
  {
    q: 'Can I generate an e-way bill for an invoice made in Tally or other software?',
    a: 'Yes. Make the same invoice in EwayEasy with the same number, date and values, and generate the e-way bill from it; saved parties and products make it quick. Invoices are not imported from other software.',
  },
  {
    q: 'Can I generate an e-way bill from a delivery challan?',
    a: 'Yes. Choose Delivery challan as the document and the reason the goods move: job work, own use, exhibition, line sales, lots, recipient not known or others. The reason must match the challan that travels with the goods.',
  },
  {
    q: 'Can I generate many e-way bills at once?',
    a: 'Yes. Bulk generation lets you tick saved invoices and generates their e-way bills one after the other, with no Excel or JSON upload. Each invoice still gets its own e-way bill number.',
  },
  {
    q: 'Can I generate an e-way bill without a vehicle number?',
    a: 'Yes, with a transporter ID. You get a number with Part A only, and it waits up to 15 days for the vehicle. The goods must not move on it until Part B is filled, except on short trips the rules exempt.',
  },
  {
    q: 'What if I press Generate twice?',
    a: 'You do not get two bills. EwayEasy sends the same request again for the same invoice, and the portal refuses a second e-way bill for the same document number.',
  },
  {
    q: 'Does the software make sure my e-way bill is right?',
    a: 'It catches many mistakes before you submit, such as a wrong GSTIN format, a missing HSN code or an impossible vehicle number. It cannot know what is loaded on the truck. Compare the bill with the goods and the invoice before they leave.',
  },
];

export default function EwayBillGeneratorPage() {
  return (
    <>
      <JsonLd data={softwareAppLd(DESCRIPTION)} />

      <ProductHero
        crumbs={[{ name: 'E-Way Bill Generator', href: PATH }]}
        eyebrow={`Web + Android · ${OFFER_TEXT.trial}`}
        title="E-Way Bill Generator: Generate Online from GST Invoice"
        intro={
          <p>
            Create the e-way bill from your GST sales invoice in three steps: Part A from the invoice, distance from the PIN codes,
            Part B from your vehicle. Generated on the official NIC system, from your computer or Android phone.
          </p>
        }
        actions={
          <>
            <SignupButton placement="generator_hero" next={NEXT} label="Start Free Trial" className="btn-sand px-6 py-3.5 text-base shadow-lg" />
            <TrackedLink href="/download" event="app_download_click" placement="generator_hero" className="btn-ghost-dark px-5 py-3.5">Download Android App</TrackedLink>
          </>
        }
        note={<>{OFFER_TEXT.trial} · {OFFER_TEXT.plansFrom} · Many at once? <TrackedLink href="/bulk-eway-bill-generation" event="bulk_cta_click" placement="generator_hero" className="underline underline-offset-2">Bulk generation</TrackedLink></>}
        visual={
          <ProductShot
            name="generate"
            priority
            dark
            sizes="(min-width: 1200px) 620px, (min-width: 1024px) 52vw, 100vw"
            alt="Generate E-Way Bill screen in the EwayEasy web app: three steps (invoice details, transport details, review and generate) with the transport mode, vehicle number, distance and a bill summary (sample data)"
          />
        }
      />

      <section className="border-b border-brand-900/10 bg-sand/70">
        <div className="container py-5"><IndependenceNote /></div>
      </section>

      {/* Three steps with the real screens */}
      <section className="section" aria-labelledby="steps-h">
        <div className="container">
          <div className="max-w-3xl">
            <p className="eyebrow">How the generator works</p>
            <h2 id="steps-h" className="h2 mt-2">How to generate an e-way bill online from an invoice</h2>
            <p className="mt-4 text-ink-soft">
              Three steps, and nothing is typed twice: the buyer, the goods and the tax on the invoice become Part A of the e-way
              bill. Prefer the portal? Our guide to{' '}
              <Link href="/eway-bill-generation" className="font-semibold text-brand-700 underline">generating an e-way bill on the official portal</Link>{' '}
              covers every field.
            </p>
          </div>
          <ol className="mt-12 space-y-16">
            {STEPS.map((s, i) => (
              <li key={s.title} className="grid items-center gap-8 lg:grid-cols-2 lg:gap-14">
                <div className={i % 2 ? 'lg:order-2' : ''}>
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-brand-700 font-display font-bold text-white">{i + 1}</span>
                  <h3 className="mt-4 font-display text-2xl font-bold text-ink">{s.title}</h3>
                  <p className="mt-3 text-[17px] leading-8 text-ink-soft">{s.text}</p>
                  <Ticks className="mt-5" items={s.points} />
                </div>
                <ProductShot name={s.shot} alt={s.alt} sizes="(min-width: 1024px) 560px, 100vw" className={i % 2 ? 'lg:order-1' : ''} />
              </li>
            ))}
          </ol>
          <div className="mt-14 flex flex-wrap items-center gap-3">
            <SignupButton placement="generator_steps" next={NEXT} label="Start Free Trial" className="btn-green px-6 py-3.5 text-base" />
            <TrackedLink href="/bulk-eway-bill-generation" event="bulk_cta_click" placement="generator_steps" className="btn-ghost px-5 py-3.5">Generate many at once</TrackedLink>
          </div>
        </div>
      </section>

      {/* Movements other than a plain sale */}
      <section className="section bg-white" aria-labelledby="situations-h">
        <div className="container">
          <div className="max-w-3xl">
            <p className="eyebrow">Invoice, challan or URP</p>
            <h2 id="situations-h" className="h2 mt-2">Generate an e-way bill for your kind of movement</h2>
            <p className="mt-4 text-ink-soft">
              Not every truck carries a sale. The document and the reason you choose decide what the portal accepts, so pick the
              one that says what is really happening to the goods.
            </p>
          </div>
          <ul className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {SITUATIONS.map((s) => (
              <li key={s.title} className="flex flex-col rounded-2xl border border-brand-900/10 bg-cream p-5">
                <h3 className="font-display text-lg font-bold leading-snug text-ink">{s.title}</h3>
                <p className="mt-2 text-sm font-semibold text-brand-700">{s.doc}</p>
                <p className="mt-2 flex-1 text-[15px] leading-7 text-ink-soft">{s.text}</p>
                <Link href={s.link.href} className="mt-4 text-sm font-semibold text-brand-700 underline underline-offset-2">{s.link.label}</Link>
              </li>
            ))}
          </ul>
          <p className="mt-6 max-w-3xl text-sm text-ink-soft">
            Not sure whether you need one at all? The{' '}
            <Link href="/tools/eway-bill-eligibility-checker" className="font-semibold text-brand-700 underline">e-way bill eligibility checker</Link>{' '}
            asks about the value, the movement and the vehicle.
          </p>
        </div>
      </section>

      {/* Many at once */}
      <section className="section" aria-labelledby="bulk-h">
        <div className="container grid grid-cols-1 items-center gap-10 lg:grid-cols-2">
          <div>
            <p className="eyebrow">Daily dispatch</p>
            <h2 id="bulk-h" className="h2 mt-2">Twenty invoices today? Tick them and generate</h2>
            <p className="mt-4 text-ink-soft">
              Bulk generation works from the invoices you have already saved. The list shows which ones are ready and what is
              missing on the rest, so you fix a vehicle number before the portal refuses it. Every invoice gets its own e-way bill,
              and one refused bill does not stop the others.
            </p>
            <Ticks
              className="mt-6"
              items={['See the result of each bill as it comes', 'Correct and send only the ones that failed', <>Several bills in one truck? Make a <Link href="/consolidated-eway-bill" className="font-semibold text-brand-700 underline">consolidated e-way bill</Link> for the driver</>]}
            />
            <TrackedLink href="/bulk-eway-bill-generation" event="bulk_cta_click" placement="generator_bulk" className="btn-ghost mt-7">How bulk generation works</TrackedLink>
          </div>
          <ProductShot name="bulk" sizes="(min-width: 1024px) 560px, 100vw" alt="Bulk E-Way Bill screen in the EwayEasy web app: a list of saved invoices with tick boxes, ready and incomplete rows and a generate button (sample data)" />
        </div>
      </section>

      {/* Portal, SMS, upload, app, API */}
      <section className="section bg-white" aria-labelledby="methods-h">
        <div className="container">
          <div className="max-w-3xl">
            <p className="eyebrow">Portal or software</p>
            <h2 id="methods-h" className="h2 mt-2">E-way bill portal vs e-way bill software</h2>
            <p className="mt-4 text-ink-soft">
              Every method ends in the same place: the official NIC system issues the number. What changes is how much you type and
              what you have to set up first.
            </p>
          </div>
          <div className="mt-8 grid items-start gap-8 xl:grid-cols-[1.5fr_1fr]">
            <div className="overflow-x-auto rounded-2xl border border-brand-900/10">
              <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                <caption className="sr-only">Ways to generate an e-way bill compared</caption>
                <thead>
                  <tr className="bg-brand-700 text-white">
                    <th scope="col" className="px-4 py-3 font-semibold">Method</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Fits</th>
                    <th scope="col" className="px-4 py-3 font-semibold">You need</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Drawback</th>
                  </tr>
                </thead>
                <tbody>
                  {METHODS.map((m, i) => (
                    <tr key={m.name} className={i % 2 ? 'bg-cream' : 'bg-white'}>
                      <th scope="row" className="px-4 py-3 align-top font-semibold text-ink">{m.name}</th>
                      <td className="px-4 py-3 align-top text-ink-soft">{m.fits}</td>
                      <td className="px-4 py-3 align-top text-ink-soft">{m.need}</td>
                      <td className="px-4 py-3 align-top text-ink-soft">{m.limit}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <DispatchTimeCalculator />
          </div>
        </div>
      </section>

      {/* Is it really generated, and why it is refused */}
      <section className="section" aria-labelledby="status-h">
        <div className="container">
          <div className="max-w-3xl">
            <p className="eyebrow">After you press Generate</p>
            <h2 id="status-h" className="h2 mt-2">How to know the e-way bill is really generated</h2>
            <p className="mt-4 text-ink-soft">
              Submitting is not the same as generating. The bill exists only when the official system has returned an e-way bill
              number. The goods may leave only when that number also has a vehicle and a valid-until time.
            </p>
          </div>
          <div className="mt-8 overflow-x-auto rounded-2xl border border-brand-900/10 bg-white">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <caption className="sr-only">What each e-way bill status means and whether the goods may leave</caption>
              <thead>
                <tr className="bg-brand-700 text-white">
                  <th scope="col" className="px-4 py-3 font-semibold">Status</th>
                  <th scope="col" className="px-4 py-3 font-semibold">What it means</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Can the goods leave?</th>
                </tr>
              </thead>
              <tbody>
                {STATES.map((s, i) => (
                  <tr key={s.state} className={i % 2 ? 'bg-cream' : 'bg-white'}>
                    <th scope="row" className="px-4 py-3 align-top font-semibold text-ink">{s.state}</th>
                    <td className="px-4 py-3 align-top text-ink-soft">{s.means}</td>
                    <td className="px-4 py-3 align-top font-medium text-ink">{s.go}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-14 grid items-start gap-10 lg:grid-cols-[1fr_1.4fr]">
            <div>
              <h2 className="font-display text-2xl font-bold text-ink">Why the portal refuses an e-way bill</h2>
              <p className="mt-3 text-ink-soft">
                Read the exact message first. It nearly always names the field. Correct it on the invoice, not only on the e-way
                bill, so the two still match.
              </p>
              <p className="mt-4 text-sm text-ink-soft">
                More messages with their fixes: <Link href="/eway-bill-common-errors" className="font-semibold text-brand-700 underline">common e-way bill errors</Link>.
                Already generated with a mistake? See <Link href="/eway-bill-correction" className="font-semibold text-brand-700 underline">e-way bill correction</Link>.
              </p>
            </div>
            <dl className="divide-y divide-brand-900/10 rounded-2xl border border-brand-900/10 bg-white px-5">
              {REFUSED.map((r) => (
                <div key={r.why} className="py-4">
                  <dt className="font-semibold text-ink">{r.why}</dt>
                  <dd className="mt-1 text-[15px] leading-7 text-ink-soft">{r.fix}</dd>
                </div>
              ))}
            </dl>
          </div>
          <DispatchChecklist className="mt-14" />
        </div>
      </section>

      {/* API login */}
      <section className="section bg-white" aria-labelledby="api-h">
        <div className="container grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <p className="eyebrow">One-time setup</p>
            <h2 id="api-h" className="h2 mt-2">Your own API login, once per GSTIN</h2>
            <p className="mt-4 text-ink-soft">
              The e-way bill system lets software file bills only with an API login that you create and control. EwayEasy
              stores it encrypted and uses it only for the e-way bill actions you ask for.
            </p>
            <ApiLoginSetup className="mt-6" />
          </div>
          <ProductShot
            name="api-login"
            className="mx-auto w-full max-w-[460px]"
            sizes="(min-width: 1024px) 460px, 90vw"
            alt="API login form in the EwayEasy web app: GSTIN, API username in the format SAMPLE@2020_API_ABC, API password and a Save and verify button (sample data)"
          />
        </div>
      </section>

      {/* After generating + web/Android */}
      <section className="section" aria-labelledby="after-h">
        <div className="container grid grid-cols-1 items-start gap-10 lg:grid-cols-2">
          <div>
            <p className="eyebrow">After the bill is generated</p>
            <h2 id="after-h" className="h2 mt-2">Plans change. The bill can follow.</h2>
            <p className="mt-4 text-ink-soft">
              An e-way bill cannot be edited once generated, but these actions are allowed on the official system, and EwayEasy
              files each of them there. They are included in your plan.
            </p>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {[
                { t: 'Update Part B', d: 'New vehicle or transporter on the same e-way bill.', href: '/blog/how-to-update-vehicle-details-in-eway-bill' },
                { t: 'Extend validity', d: 'Near expiry, for a genuine delay.', href: '/blog/what-to-do-when-eway-bill-expires' },
                { t: 'Cancel', d: 'Within 24 hours, if not verified in transit.', href: '/eway-bill-cancellation' },
                { t: 'Consolidate', d: 'Several bills in one vehicle.', href: '/consolidated-eway-bill' },
              ].map((a) => (
                <li key={a.t}>
                  <Link href={a.href} className="block h-full rounded-2xl border border-brand-900/10 bg-white p-4 hover:border-brand-500">
                    <span className="font-display font-bold text-ink">{a.t}</span>
                    <span className="mt-1 block text-sm text-ink-soft">{a.d}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link href="/eway-bill-management-app" className="mt-5 inline-block text-sm font-semibold text-brand-700 underline">Managing e-way bills in EwayEasy</Link>
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold text-ink">Web app or Android app</h2>
            <div className="mt-5 overflow-hidden rounded-2xl border border-brand-900/10 bg-white">
              <table className="w-full border-collapse text-left text-sm">
                <caption className="sr-only">Where each e-way bill feature works today</caption>
                <thead>
                  <tr className="bg-brand-700 text-white">
                    <th scope="col" className="px-4 py-3 font-semibold">Feature</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Web</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Android</th>
                  </tr>
                </thead>
                <tbody>
                  {PLATFORM.map((r, i) => (
                    <tr key={r.feature} className={i % 2 ? 'bg-cream' : 'bg-white'}>
                      <th scope="row" className="px-4 py-2.5 font-medium text-ink">{r.feature}</th>
                      <td className="px-4 py-2.5 text-ink-soft">{r.web}</td>
                      <td className="px-4 py-2.5 text-ink-soft">{r.android}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-xs text-ink-faint">One account works in both: the same businesses, invoices and e-way bills.</p>
            <div className="mt-5"><PlayBadge placement="generator-table" /></div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="section bg-sand/60" aria-labelledby="price-h">
        <div className="container grid grid-cols-1 items-center gap-10 lg:grid-cols-2">
          <div>
            <p className="eyebrow">Pricing</p>
            <h2 id="price-h" className="h2 mt-2">{OFFER_TEXT.trial}, then {OFFER_TEXT.ewbFrom.toLowerCase()}</h2>
            <Ticks
              className="mt-6"
              items={[
                <><strong>The free month has {OFFER_TEXT.trialHas}.</strong></>,
                'Updating Part B, extending, cancelling and consolidated e-way bills are included.',
                'Refused by the portal? It does not count in your plan.',
                `Only need invoices? Plans start at ${FROM_PRICE} a month.`,
              ]}
            />
          </div>
          <div className="rounded-4xl bg-white p-6 shadow-card md:p-8">
            <p className="font-semibold text-ink">E-way bills a month in each plan</p>
            <ul className="mt-3 divide-y divide-brand-900/10 text-ink-soft">
              {PLANS.filter((plan) => plan.limits.ewb !== 0).map((plan) => (
                <li key={plan.id} className="flex items-baseline justify-between gap-4 py-2.5">
                  <span><strong className="text-ink">{plan.name}</strong> · {plan.limits.ewb} e-way bills</span>
                  <span className="whitespace-nowrap font-display font-bold text-brand-700">{planRupees(plan.prices.month)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-wrap gap-3">
              <SignupButton placement="generator_pricing" next={NEXT} label="Start Free Trial" className="btn-green px-6 py-3.5 text-base" />
              <Link href="/pricing" className="btn-ghost px-5 py-3.5">Full pricing</Link>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="section" aria-labelledby="faq-h">
        <div className="container max-w-4xl">
          <p className="eyebrow">FAQ</p>
          <h2 id="faq-h" className="h2 mt-2">E-way bill generator questions</h2>
          <FaqList items={FAQ} className="mt-8" />
        </div>
      </section>

      {/* Final CTA */}
      <section className="pb-16">
        <div className="container">
          <div className="relative overflow-hidden rounded-4xl bg-brand-700 p-8 text-white shadow-lift md:p-12">
            <div aria-hidden className="absolute inset-0 bg-hero-grid opacity-60" />
            <div className="relative grid items-center gap-8 lg:grid-cols-[1.3fr_1fr]">
              <div>
                <h2 className="font-display text-3xl font-bold leading-tight md:text-4xl">Your next e-way bill, from the invoice you already made</h2>
                <p className="mt-3 max-w-xl text-brand-50/90">Start on the web or Android. The first month is free, with {TRIAL.limits.ewb} e-way bills.</p>
              </div>
              <div className="flex flex-wrap items-center gap-3 lg:justify-end">
                <SignupButton placement="generator_final" next={NEXT} label="Start Free Trial" className="btn-sand px-6 py-3.5 text-base" />
                <TrackedLink href="/download" event="app_download_click" placement="generator_final" className="btn-ghost-dark px-5 py-3.5">Android app</TrackedLink>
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
