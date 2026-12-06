// "Value first, then sign in": the free invoice generator (/invoice-generator) hands the drafted
// invoice to the web app through sessionStorage, so after sign-in /app/sales-invoice/create opens it
// in the editor. Only invoice content travels: buyer, items, transport and notes. No bank details,
// no logo, nothing secret. It stays in this browser tab, expires after a day and is removed once imported.
import type { DocumentData } from './templates/model';

export const HANDOFF_KEY = 'ewayeasy:invoice-handoff';
export const HANDOFF_MAX_AGE_MS = 24 * 60 * 60 * 1000;
/** Where the generator sends the visitor after saving the draft. */
export const HANDOFF_NEXT = '/app/sales-invoice/create?import=draft';

export type HandoffLine = {
  description: string;
  hsn: string;
  quantity: string;
  unit: string;
  /** Rupees per unit before discount, as typed ("1250.50"). */
  unitPrice: string;
  discountPct: string;
  taxRatePct: string;
};

export type InvoiceHandoff = {
  v: 1;
  createdAt: number;
  invoiceNumber: string;
  invoiceDate: string;
  sellerStateCode: string;
  buyer: { name: string; gstin: string; address: string; stateCode: string; pincode: string };
  shipTo: { name: string; gstin: string; address: string; stateCode: string; pincode: string } | null;
  placeOfSupplyCode: string;
  lines: HandoffLine[];
  transport: { mode: string; vehicleNo: string; transporter: string; distanceKm: string; docNo: string; docDate: string };
  notes: string;
};

const cut = (s: string | undefined, n = 300) => (s ?? '').toString().trim().slice(0, n);
/** The generator has no PIN field: take the last 6-digit Indian PIN written in the address. */
export function pinFromAddress(address: string): string {
  const all = address.match(/(?<!\d)[1-9]\d{5}(?!\d)/g);
  return all ? all[all.length - 1]! : '';
}

/** Builds the handoff from the generator's document. Blank item rows are dropped. */
export function toHandoff(d: DocumentData, now = Date.now()): InvoiceHandoff {
  const party = (p: DocumentData['buyer']) => ({
    name: cut(p.name, 120), gstin: cut(p.taxId, 15).toUpperCase(), address: cut(p.address), stateCode: cut(p.stateCode, 2), pincode: pinFromAddress(p.address ?? ''),
  });
  return {
    v: 1,
    createdAt: now,
    invoiceNumber: cut(d.meta.number, 40),
    invoiceDate: cut(d.meta.issueDate, 10),
    sellerStateCode: cut(d.seller.stateCode, 2),
    buyer: party(d.buyer),
    shipTo: d.shipToSame ? null : party(d.shipTo),
    placeOfSupplyCode: cut(d.meta.placeOfSupply, 2),
    lines: d.items
      .filter((it) => it.description.trim() || Number(it.unitPrice) > 0)
      .slice(0, 50)
      .map((it) => ({
        description: cut(it.description, 200), hsn: cut(it.code, 8), quantity: cut(it.qty, 12) || '1', unit: cut(it.unit, 8),
        unitPrice: cut(it.unitPrice, 16), discountPct: cut(it.discountPct, 6), taxRatePct: cut(it.taxRatePct, 5),
      })),
    transport: {
      mode: d.transport.mode, vehicleNo: cut(d.transport.vehicleNo, 20), transporter: cut(d.transport.transporter, 100),
      distanceKm: cut(d.transport.distanceKm, 5), docNo: cut(d.transport.lrNo, 30), docDate: cut(d.transport.lrDate, 10),
    },
    notes: cut(d.text.notes, 500),
  };
}

export function isHandoff(x: unknown, now = Date.now()): x is InvoiceHandoff {
  if (!x || typeof x !== 'object') return false;
  const h = x as Partial<InvoiceHandoff>;
  return h.v === 1 && typeof h.createdAt === 'number' && now - h.createdAt < HANDOFF_MAX_AGE_MS && now >= h.createdAt - 60_000
    && !!h.buyer && Array.isArray(h.lines) && !!h.transport;
}

export function saveHandoff(h: InvoiceHandoff): boolean {
  try { sessionStorage.setItem(HANDOFF_KEY, JSON.stringify(h)); return true; } catch { return false; }
}

export function readHandoff(now = Date.now()): InvoiceHandoff | null {
  try {
    const raw = sessionStorage.getItem(HANDOFF_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (isHandoff(parsed, now)) return parsed;
    sessionStorage.removeItem(HANDOFF_KEY);
    return null;
  } catch {
    return null;
  }
}

export function clearHandoff() {
  try { sessionStorage.removeItem(HANDOFF_KEY); } catch { /* storage blocked */ }
}

/** Adds import=draft to the create-invoice page, so the drafted invoice is imported there. */
export function withImport(next: string, importing: boolean) {
  if (!importing || !next.startsWith('/app/sales-invoice/create') || /[?&]import=draft\b/.test(next)) return next;
  return `${next}${next.includes('?') ? '&' : '?'}import=draft`;
}
