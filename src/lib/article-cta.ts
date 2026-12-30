// Where the mid-article sign-in card goes (used by src/components/ArticleLayout.tsx).

/**
 * Splits the article before the <h2> nearest its middle (never the first one), so one sign-in
 * card sits mid-article. Articles with fewer than three sections get no mid-article card.
 */
export function splitForCta(html: string): [string, string] | null {
  const starts: number[] = [];
  const re = /<h2[\s>]/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html))) starts.push(m.index);
  if (starts.length < 3) return null;
  const half = html.length / 2;
  const candidates = starts.slice(1);
  const at = candidates.reduce((best, i) => (Math.abs(i - half) < Math.abs(best - half) ? i : best), candidates[0]!);
  return [html.slice(0, at), html.slice(at)];
}

/** feature: the product page that does what the article explains (shown as a plain link, not a sales pitch). */
export type ArticleCta = { title: string; label: string; endTitle: string; feature?: { href: string; label: string } };

/**
 * Topic-matched sign-in wording for a guide or blog post (mid-article card and end banner).
 * Matched on the slug, first rule wins; every claim is a feature of the web app or the Android app.
 */
const RULES: { test: RegExp; cta: ArticleCta }[] = [
  { test: /einvoice/, cta: { title: 'Making e-invoices for B2B sales?', label: 'Start free — invoice, e-invoice and e-way bill', endTitle: 'Save the invoice on desktop or phone, then generate its e-invoice', feature: { href: '/einvoice-generation', label: 'E-invoice (IRN) generation in EwayEasy' } } },
  { test: /catalogue|product-variants/, cta: { title: 'Sending your price list on WhatsApp?', label: 'Start free — product catalogue PDF with your logo', endTitle: 'Save your products once, then share them as a catalogue PDF and bill from the same list', feature: { href: '/product-catalogue-maker', label: 'The EwayEasy product catalogue maker' } } },
  { test: /billing-software/, cta: { title: 'Outgrowing the Excel sheet?', label: 'Start free — GST invoices from saved products', endTitle: 'Save products and buyers once, then make each GST invoice from them', feature: { href: '/gst-billing-software', label: 'GST billing software for traders and manufacturers' } } },
  { test: /cancel/, cta: { title: 'Need to cancel an e-way bill?', label: 'Start free — cancel e-way bills in one click', endTitle: 'Cancel e-way bills in one click, within the 24-hour window', feature: {"href":"/eway-bill-management-app","label":"Managing e-way bills in EwayEasy"} } },
  { test: /correction|(^|-)edit(-|$)/, cta: { title: 'Made a mistake on an e-way bill?', label: 'Start free — fix Part B, extend or cancel', endTitle: 'Update Part B, extend or cancel e-way bills from your desk or phone', feature: {"href":"/eway-bill-management-app","label":"Managing e-way bills in EwayEasy"} } },
  { test: /consolidat/, cta: { title: 'Moving several consignments in one vehicle?', label: 'Start free — consolidated e-way bill in one click', endTitle: 'Make the consolidated e-way bill in one click', feature: {"href":"/eway-bill-management-app","label":"Managing e-way bills in EwayEasy"} } },
  { test: /bulk/, cta: { title: 'Many dispatches a day?', label: 'Start free — bulk e-way bills from your invoices', endTitle: 'Generate bulk e-way bills from your saved invoices', feature: { href: '/bulk-eway-bill-generation', label: 'Bulk e-way bill generation in EwayEasy' } } },
  { test: /part-b|vehicle|transporter|transshipment/, cta: { title: 'Vehicle changed on the way?', label: 'Start free — update Part-B from your phone', endTitle: 'Update Part-B and vehicle details from your desk or phone', feature: { href: '/eway-bill-management-app', label: 'Updating Part B in EwayEasy' } } },
  { test: /extend|validity|expir/, cta: { title: 'E-way bill about to expire?', label: 'Start free — extend e-way bills on time', endTitle: 'See expiry times and extend e-way bills on time', feature: { href: '/eway-bill-management-app', label: 'Extending e-way bills in EwayEasy' } } },
  { test: /distance|pin-code/, cta: { title: 'Tired of working out the distance?', label: 'Start free — distance filled from PIN codes', endTitle: 'Generate e-way bills with the distance filled from PIN codes', feature: { href: '/eway-bill-generator', label: 'The EwayEasy e-way bill generator' } } },
  { test: /(^|-)(limit|threshold)(-|$)/, cta: { title: 'Checking the ₹50,000 limit on every dispatch?', label: 'Start free — e-way bills from your invoices', endTitle: 'Make the invoice, then generate its e-way bill from it in a few clicks', feature: { href: '/tools/eway-bill-eligibility-checker', label: 'Free e-way bill eligibility checker' } } },
  { test: /error|reject|mistake/, cta: { title: 'Want fewer portal errors?', label: 'Start free — e-way bills checked before submitting', endTitle: 'Catch GSTIN, PIN and date mistakes before the portal does', feature: { href: '/eway-bill-generator', label: 'How the e-way bill generator checks details' } } },
];

const INVOICE_CTA: ArticleCta = { title: 'Doing this on real invoices?', label: 'Start free — GST invoices and e-way bills', endTitle: 'Make GST sales invoices, and the e-way bill from the same invoice', feature: { href: '/invoice-generator', label: 'The free GST invoice generator' } };
const EWB_CTA: ArticleCta = { title: 'Generating e-way bills every week?', label: 'Start free — e-way bills from your invoices', endTitle: 'Generate your next e-way bill from the invoice, in a few clicks', feature: { href: '/eway-bill-generator', label: 'The EwayEasy e-way bill generator' } };

export function articleCta(slug: string, category: string): ArticleCta {
  const rule = RULES.find((r) => r.test.test(slug));
  if (rule) return rule.cta;
  return category === 'invoicing' || category === 'gst-compliance' ? INVOICE_CTA : EWB_CTA;
}
