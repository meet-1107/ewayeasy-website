import Link from 'next/link';
import { FROM_PRICE, OFFER_TEXT } from '@/lib/offer';

// The internal link hub shared by the product pages and the guides they support, so each page
// links to its siblings with descriptive anchors (one intent per URL; see docs/seo/2026-12-redesign.md).
const GROUPS: { title: string; links: { href: string; label: string; text: string }[] }[] = [
  {
    title: 'Product',
    links: [
      { href: '/eway-bill-generator', label: 'E-way bill generator', text: 'Create an e-way bill from your sales invoice' },
      { href: '/bulk-eway-bill-generation', label: 'Bulk e-way bill generation', text: 'Many bills from saved invoices, no Excel or JSON' },
      { href: '/invoice-generator', label: 'GST invoice generator', text: 'Free online GST invoices, no sign-up' },
      { href: '/eway-bill-management-app', label: 'Manage e-way bills', text: 'Update Part B, extend, cancel, consolidate' },
      { href: '/einvoice-generation', label: 'E-invoice (IRN)', text: 'IRN, signed QR and the e-way bill in one step' },
      { href: '/download', label: 'Android app', text: 'The same account on your phone' },
      { href: '/pricing', label: 'Pricing', text: `${OFFER_TEXT.trial}, then plans from ${FROM_PRICE} a month` },
      { href: '/compare', label: 'Compare', text: 'Official portal, E-Way Easy or accounting software' },
    ],
  },
  {
    title: 'Guides',
    links: [
      { href: '/eway-bill-generation', label: 'How to generate an e-way bill', text: 'Portal steps, Part A and Part B' },
      { href: '/eway-bill-api-setup', label: 'E-way bill API login setup', text: 'One-time username and password per GSTIN' },
      { href: '/eway-bill-correction', label: 'Edit or correct an e-way bill', text: 'What can and cannot be changed' },
      { href: '/eway-bill-common-errors', label: 'E-way bill error codes', text: 'Plain fixes for portal rejections' },
      { href: '/blog/eway-bill-part-a-and-part-b-explained', label: 'Part A and Part B explained', text: 'Who fills each part, and when' },
      { href: '/documents-required-for-eway-bill', label: 'Documents required', text: 'What to keep ready and what the driver carries' },
    ],
  },
  {
    title: 'Free tools',
    links: [
      { href: '/tools/distance-calculator', label: 'PIN to PIN distance', text: 'Road distance and validity days' },
      { href: '/tools/eway-bill-eligibility-checker', label: 'Is an e-way bill needed?', text: 'The ₹50,000 test and exceptions' },
      { href: '/tools/bulk-eway-bill-data-checker', label: 'Bulk data checker', text: 'Check rows before a portal upload' },
      { href: '/tools/gstin-validator', label: 'GSTIN validator', text: 'Format and check digit' },
    ],
  },
];

export default function LinkHub({ current, title = 'Explore E-Way Easy', className = '' }: { current?: string; title?: string; className?: string }) {
  return (
    <nav aria-labelledby="link-hub-h" className={`rounded-4xl border border-brand-900/10 bg-white p-6 md:p-8 ${className}`}>
      <h2 id="link-hub-h" className="font-display text-2xl font-bold text-ink">{title}</h2>
      <div className="mt-6 grid gap-8 md:grid-cols-3">
        {GROUPS.map((g) => (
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
    </nav>
  );
}
