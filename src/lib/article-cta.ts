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

export type ArticleCta = { title: string; label: string; endTitle: string };

/**
 * Topic-matched sign-in wording for a guide or blog post (mid-article card and end banner).
 * Matched on the slug, first rule wins; every claim is a feature of the web app or the Android app.
 */
const RULES: { test: RegExp; cta: ArticleCta }[] = [
  { test: /cancel/, cta: { title: 'Need to cancel an e-way bill?', label: 'Start free — cancel e-way bills in one click', endTitle: 'Cancel e-way bills in one click, within the 24-hour window' } },
  { test: /consolidat/, cta: { title: 'Moving several consignments in one vehicle?', label: 'Start free — consolidated e-way bill in one click', endTitle: 'Make the consolidated e-way bill in one click' } },
  { test: /bulk/, cta: { title: 'Many dispatches a day?', label: 'Start free — bulk e-way bills from your invoices', endTitle: 'Generate bulk e-way bills from your saved invoices' } },
  { test: /part-b|vehicle|transporter|transshipment/, cta: { title: 'Vehicle changed on the way?', label: 'Start free — update Part-B from your phone', endTitle: 'Update Part-B and vehicle details from your desk or phone' } },
  { test: /extend|validity|expir/, cta: { title: 'E-way bill about to expire?', label: 'Start free — extend e-way bills on time', endTitle: 'See expiry times and extend e-way bills on time' } },
  { test: /distance|pin-code/, cta: { title: 'Tired of working out the distance?', label: 'Start free — distance filled from PIN codes', endTitle: 'Generate e-way bills with the distance filled from PIN codes' } },
  { test: /error|reject|mistake/, cta: { title: 'Want fewer portal errors?', label: 'Start free — e-way bills checked before submitting', endTitle: 'Catch GSTIN, PIN and date mistakes before the portal does' } },
];

const INVOICE_CTA: ArticleCta = { title: 'Doing this on real invoices?', label: 'Start free — make GST invoices free', endTitle: 'Make GST sales invoices free, and the e-way bill from the same invoice' };
const EWB_CTA: ArticleCta = { title: 'Generating e-way bills every week?', label: 'Start free — e-way bills from your invoices', endTitle: 'Generate your next e-way bill from the invoice, in a few clicks' };

export function articleCta(slug: string, category: string): ArticleCta {
  const rule = RULES.find((r) => r.test.test(slug));
  if (rule) return rule.cta;
  return category === 'invoicing' || category === 'gst-compliance' ? INVOICE_CTA : EWB_CTA;
}
