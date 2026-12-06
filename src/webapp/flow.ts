/**
 * Pure helpers for the web app's invoice and e-way bill screens (no React, no browser APIs),
 * so the decisions they make are unit-tested in flow.test.ts. Rules that the Android app has
 * are mirrored from its screens (named next to each helper); the logic itself lives in
 * ./shared (copied unchanged from the app).
 */
import { formatDate, formatInr, invoiceTotals, liveEwbStatus, type EwbRecord, type Invoice } from './shared/domain';
import { effectiveEnd, effectiveEndIso } from './shared/ewb-status';

const HOUR = 3_600_000;

/** Saved sales invoices that still need an e-way bill: ready, not marked "not required", newest first. */
export function ewbPendingInvoices(invoices: Invoice[]) {
  return invoices
    .filter((invoice) => !invoice.unsaved && invoice.status === 'ready' && invoice.ewbRequired !== false)
    .sort((a, b) => b.invoiceDate.localeCompare(a.invoiceDate) || b.updatedAt.localeCompare(a.updatedAt));
}

export type InvoiceTab = 'saved' | 'create';

/**
 * Which tab step 1 of Generate E-Way Bill opens on. An invoice asked for by id (?invoice=) opens
 * on "From saved invoices"; with no saved invoice still needing a bill the page opens straight on
 * "Create new invoice" (owner rule), so nobody lands on an empty picker.
 */
export function initialInvoiceTab(pending: Pick<Invoice, 'id'>[], requestedId?: string | null): InvoiceTab {
  if (requestedId && pending.some((invoice) => invoice.id === requestedId)) return 'saved';
  return pending.length ? 'saved' : 'create';
}

/** A wa.me link that opens WhatsApp (web or app) with the text ready to send. Files cannot be attached from a browser. */
export function whatsappUrl(text: string) {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

/** The bill summary the app shares (app/ewb/[id].tsx shareText). */
export function ewbShareText(ewb: EwbRecord) {
  const sandbox = ewb.provider === 'sandbox';
  return `E-way bill ${ewb.ewbNumber}${sandbox ? ' (SANDBOX — not valid)' : ''}\nInvoice ${ewb.invoiceNumber} · ${formatInr(ewb.totals.total)}\nFrom ${ewb.sellerName} (${ewb.fromState}) to ${ewb.buyerName} (${ewb.toState})\n${ewb.transport.vehicleNumber ? `Vehicle ${ewb.transport.vehicleNumber} · ` : ''}${ewb.status === 'part_b_pending' ? `Waiting for Part-B · add vehicle by ${formatDate(effectiveEndIso(ewb), true)}` : `Valid until ${formatDate(ewb.validUntil, true)}`}`;
}

/** A short invoice summary for WhatsApp: number, date, seller, buyer, total (and the e-way bill when there is one). */
export function invoiceShareText(invoice: Invoice) {
  const totals = invoiceTotals(invoice);
  return [
    `${invoice.documentType || 'Tax invoice'} ${invoice.invoiceNumber || '(draft)'} · ${formatDate(invoice.invoiceDate)}`,
    `From ${invoice.sellerName}${invoice.sellerGstin ? ` (GSTIN ${invoice.sellerGstin})` : ''}`,
    `To ${invoice.buyerName || '—'}${invoice.buyerGstin ? ` (GSTIN ${invoice.buyerGstin})` : ''}`,
    `Total ${formatInr(totals.total)}`,
    ...(invoice.ewbNumber ? [`E-way bill ${invoice.ewbNumber}`] : []),
  ].join('\n');
}

/** What the server allows on a bill now, with the app's windows (app/ewb/[id].tsx). */
export function ewbActionWindows(ewb: EwbRecord, now = Date.now()) {
  const status = liveEwbStatus(ewb, now);
  const waitingPartB = ewb.status === 'part_b_pending';
  const validUntil = effectiveEnd(ewb);
  const generatedAt = Date.parse(ewb.generatedAt);
  return {
    status,
    waitingPartB,
    validUntil,
    canCancel: status !== 'cancelled' && now - generatedAt <= 24 * HOUR,
    canExtend: status !== 'cancelled' && !waitingPartB && Math.abs(now - validUntil) <= 8 * HOUR,
    canUpdateVehicle: (status === 'active' || status === 'part_b_pending') && !ewb.consolidatedInto,
    extendOpensAt: validUntil - 8 * HOUR,
  };
}

/** Credits for an action against the balance: what the review step shows before Generate. */
export function creditCheck(cost: number | null, balance: number | null) {
  if (cost === null || balance === null) return { known: false, enough: true, after: null as number | null };
  return { known: true, enough: balance >= cost, after: balance - cost };
}
