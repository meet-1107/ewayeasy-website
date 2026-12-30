import Link from 'next/link';

type L = { href: string; label: string; text: string };

/**
 * The four parts of EwayEasy and the pages under each: the site's topic hubs (owner's SEO plan, 30 Dec 2026).
 * Every product page shows all four, so each page links to its siblings with descriptive anchors and the four
 * together say what EwayEasy is: one GST business solution. One intent per URL (docs/seo/2026-12-redesign.md).
 */
export const HUBS: { title: string; links: L[] }[] = [
  {
    title: 'GST invoice software',
    links: [
      { href: '/gst-billing-software', label: 'GST billing software', text: 'Invoices, purchases, payments and ledgers' },
      { href: '/invoice-generator', label: 'Free invoice generator', text: 'One GST bill now, no sign-up' },
      { href: '/sales-invoice-templates', label: 'Invoice formats', text: 'GST invoice layouts to fill in and print' },
      { href: '/invoice-format-excel', label: 'Invoice format in Excel', text: 'Templates with the tax formulas built in' },
      { href: '/gst-invoice-rules', label: 'GST invoice rules', text: 'The fields Rule 46 asks for' },
    ],
  },
  {
    title: 'E-invoice software',
    links: [
      { href: '/einvoice-generation', label: 'E-invoice generation app', text: 'IRN, signed QR and the e-way bill in one step' },
      { href: '/einvoice-guide', label: 'E-invoice under GST', text: 'What the IRN and QR code are' },
      { href: '/tools/einvoice-applicability-checker', label: 'Is e-invoice needed for you?', text: 'Check your turnover and your buyer' },
      { href: '/einvoice-api-login', label: 'E-invoice API login', text: 'Connect the e-invoice portal' },
    ],
  },
  {
    title: 'E-way bill software',
    links: [
      { href: '/eway-bill-generator', label: 'E-way bill generator', text: 'Create an e-way bill from your sales invoice' },
      { href: '/bulk-eway-bill-generation', label: 'Bulk e-way bill generation', text: 'Many bills from saved invoices, no Excel or JSON' },
      { href: '/eway-bill-management-app', label: 'Manage e-way bills', text: 'Update Part B, extend, cancel, consolidate' },
      { href: '/eway-bill-api-setup', label: 'E-way bill API setup', text: 'One-time username and password per GSTIN' },
      { href: '/eway-bill-correction', label: 'E-way bill correction', text: 'Change the vehicle number, fix a wrong bill' },
      { href: '/eway-bill-validity', label: 'E-way bill validity', text: 'Days by distance, and how to extend' },
    ],
  },
  {
    title: 'Product catalogue maker',
    links: [
      { href: '/product-catalogue-maker', label: 'Product catalogue maker', text: 'A catalogue PDF with your logo, photos and rates' },
      { href: '/product-catalogue-maker#price-list', label: 'Price list with variants', text: 'Sizes, colours and packs, each with its rate' },
      { href: '/product-catalogue-maker#order-link', label: 'Order link for customers', text: 'They choose products and send you the order' },
      { href: '/solutions/wholesalers-distributors', label: 'For wholesalers', text: 'Catalogue, orders, invoice and e-way bill' },
    ],
  },
];

const MORE: { href: string; label: string }[] = [
  { href: '/features', label: 'All features' },
  { href: '/pricing', label: 'Pricing' },
  { href: '/download', label: 'Android app' },
  { href: '/compare', label: 'Compare' },
  { href: '/tools', label: 'Free GST tools' },
  { href: '/guides', label: 'Guides' },
];

export default function LinkHub({ current, title = 'One solution for your GST business', className = '' }: { current?: string; title?: string; className?: string }) {
  return (
    <nav aria-labelledby="link-hub-h" className={`rounded-4xl border border-brand-900/10 bg-white p-6 md:p-8 ${className}`}>
      <h2 id="link-hub-h" className="font-display text-2xl font-bold text-ink">{title}</h2>
      <p className="mt-2 max-w-3xl text-ink-soft">
        EwayEasy keeps GST invoices, e-invoices, e-way bills and your product catalogue in one account, on the web and on Android.
      </p>
      <div className="mt-6 grid gap-8 sm:grid-cols-2 xl:grid-cols-4">
        {HUBS.map((g) => (
          <div key={g.title}>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-600">{g.title}</p>
            <ul className="mt-3 space-y-2.5">
              {g.links
                .filter((l) => l.href !== current)
                .map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="group block">
                      <span className="font-semibold text-ink group-hover:text-brand-700 group-hover:underline">{l.label}</span>
                      <span className="block text-sm text-ink-soft">{l.text}</span>
                    </Link>
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </div>
      <ul className="mt-7 flex flex-wrap gap-2 border-t border-brand-900/10 pt-5">
        {MORE.filter((l) => l.href !== current).map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="block rounded-full border border-brand-900/10 bg-cream px-3.5 py-1.5 text-sm font-medium text-ink hover:border-brand-500 hover:text-brand-700">{l.label}</Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
