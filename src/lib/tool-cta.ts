// The "Next step" sign-in card shown under each free tool's result (ToolPageLayout).
// Each card is tied to what the visitor just worked out: the button label says what they can do
// with that result in E-Way Easy ("Start free — …"). Only features that exist in the web app or the
// Android app are mentioned. Unknown slugs fall back to DEFAULT.
/** links: product pages shown as plain links under the text (no extra button). */
export type ToolCta = { title: string; text: string; label: string; next?: string; links?: { href: string; label: string }[] };

const DEFAULT: ToolCta = {
  title: 'Turn this into a GST invoice and e-way bill',
  text: 'E-Way Easy makes the sales invoice and generates the e-way bill from it, on your desktop or Android phone.',
  label: 'Start free — make the invoice and e-way bill',
};

export const TOOL_CTA: Record<string, ToolCta> = {
  'distance-calculator': {
    title: 'Need this distance for an e-way bill?',
    text: 'E-Way Easy fills the road distance from the invoice’s PIN codes and generates the e-way bill from the same invoice, one at a time or in bulk.',
    label: 'Start free — generate the e-way bill for this trip',
    links: [
      { href: '/eway-bill-generator', label: 'E-way bill generator' },
      { href: '/bulk-eway-bill-generation', label: 'Bulk e-way bill generation' },
    ],
  },
  'gst-calculator': {
    title: 'Put this amount on a GST invoice',
    text: 'E-Way Easy works out CGST/SGST or IGST on every line of your sales invoice, then makes the e-way bill from it.',
    label: 'Start free — put this amount on a GST invoice',
  },
  'gst-inclusive-exclusive-calculator': {
    title: 'Bill this taxable value on a GST invoice',
    text: 'Make the GST sales invoice in E-Way Easy with taxes worked out per line, then generate the e-way bill from it.',
    label: 'Start free — bill this value on a GST invoice',
  },
  'multi-item-gst-calculator': {
    title: 'Turn these items into a GST invoice',
    text: 'Save the products once with HSN and GST rate, pick them on each invoice, and generate the e-way bill from it.',
    label: 'Start free — turn these items into an invoice',
  },
  'quantity-and-tax-calculator': {
    title: 'Use these lines on a GST invoice',
    text: 'E-Way Easy calculates quantity × rate and tax on each invoice line, then makes the e-way bill from the invoice.',
    label: 'Start free — use these lines on an invoice',
  },
  'hsn-code-lookup': {
    title: 'Use this HSN on your invoice',
    text: 'Add products once with their HSN and GST rate in E-Way Easy; every invoice and e-way bill picks them up.',
    label: 'Start free — use this HSN on your invoice',
  },
  'gstin-validator': {
    title: 'Invoice this buyer in one step',
    text: 'In E-Way Easy, typing a buyer’s GSTIN fills their registered name, address and state on the invoice.',
    label: 'Start free — invoice this buyer',
  },
  'gst-state-code-list': {
    title: 'Let the invoice pick the state for you',
    text: 'E-Way Easy reads the state from each GSTIN and chooses CGST/SGST or IGST on the invoice and e-way bill.',
    label: 'Start free — auto state & tax on invoices',
  },
  'eway-bill-eligibility-checker': {
    title: 'Need an e-way bill? Generate it here',
    text: 'Make the invoice and generate the e-way bill on the official system from your desktop or phone.',
    label: 'Start free — generate this e-way bill',
  },
  'invoice-vs-eway-bill-checker': {
    title: 'Stop mismatches at the source',
    text: 'In E-Way Easy the e-way bill is made from the invoice itself, so numbers, GSTINs and values match.',
    label: 'Start free — e-way bills made from the invoice',
  },
  'bulk-eway-bill-data-checker': {
    title: 'Generate bulk e-way bills from your invoices',
    text: 'Tick saved invoices in E-Way Easy and their e-way bills are generated one after another, each with the same checks. No upload file to prepare.',
    label: 'Start free — bulk e-way bills from your invoices',
  },
  'invoice-number-generator': {
    title: 'Keep this invoice series automatically',
    text: 'E-Way Easy numbers each GST invoice in your own series per GSTIN and makes the e-way bill from it.',
    label: 'Start free — auto-number your invoices',
  },
  'amount-in-words-converter': {
    title: 'Get amount in words on every invoice',
    text: 'E-Way Easy prints the total in words on each GST sales invoice and makes the e-way bill from the same invoice.',
    label: 'Start free — amount in words on every invoice',
  },
  'delivery-challan-generator': {
    title: 'Moving goods on a challan? Generate the e-way bill',
    text: 'E-Way Easy supports delivery challans for e-way bills, with the reason for movement picked from the portal’s list.',
    label: 'Start free — e-way bill for this challan',
  },
  'quotation-generator': {
    title: 'Quote accepted? Make the invoice',
    text: 'Create the GST sales invoice in E-Way Easy and generate the e-way bill for the dispatch from it.',
    label: 'Start free — turn this quote into an invoice',
  },
  'einvoice-applicability-checker': {
    title: 'E-invoice and e-way bill from one invoice',
    text: 'In the E-Way Easy Android app, a saved B2B invoice gets its IRN, signed QR and, if you want, the e-way bill in one step.',
    label: 'Start free — make the invoice and e-invoice',
  },
  'gst-interest-calculator': {
    title: 'Keep every sale on record',
    text: 'E-Way Easy keeps your GST sales invoices and e-way bills together, with reports.',
    label: 'Start free — invoices and e-way bills together',
  },
  'gst-late-fee-calculator': {
    title: 'Keep your sales records in one place',
    text: 'Every invoice and e-way bill made in E-Way Easy is saved, with reports you can check before filing.',
    label: 'Start free — sales records in one place',
  },
  'gstr-1-checker': {
    title: 'Make invoices with the right GSTIN and tax',
    text: 'In E-Way Easy the buyer’s GSTIN sets the state and CGST/SGST or IGST on each invoice, and the e-way bill comes from the same invoice.',
    label: 'Start free — make correct GST invoices',
  },
  'gstr-1-vs-gstr-3b-reconciliation': {
    title: 'One record for invoices and e-way bills',
    text: 'E-Way Easy keeps each sales invoice and its e-way bill together, so the values you report come from one place.',
    label: 'Start free — invoices and e-way bills in one record',
  },
  'gstr-2b-reconciliation': {
    title: 'Bill your buyers correctly',
    text: 'In E-Way Easy the buyer’s GSTIN fills their registered details, so your sales invoices show the right GSTIN and state.',
    label: 'Start free — invoice with the buyer’s GSTIN',
  },
};

export function toolCta(slug: string): ToolCta {
  return TOOL_CTA[slug] ?? DEFAULT;
}
