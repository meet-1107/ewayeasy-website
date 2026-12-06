// Imports the free invoice generator's draft (src/lib/invoice-handoff.ts) into a new web-app invoice.
// The seller and the invoice number stay the signed-in business's own (its GSTIN and number series);
// the buyer, items, transport and notes come from the draft. The editor's usual checks run on save.
import type { InvoiceHandoff } from '@/lib/invoice-handoff';
import { expectedSupplyType, lineTaxable, newLine, parseRupees, STATES, UNITS, type Invoice, type InvoiceLine } from './shared/domain';

const stateName = (code: string) => STATES.find((s) => s.code === code)?.name ?? '';
const UNIT_BY_UPPER = new Map(UNITS.map((u) => [u.toUpperCase(), u]));
const UNIT_ALIASES: Record<string, string> = { KG: 'Kgs', KGS: 'Kgs', MTR: 'Mtr', MTRS: 'Mtr', LTR: 'Ltr', LTRS: 'Ltr', NOS: 'Nos', PCS: 'Pcs', BOX: 'Box', SET: 'Set', TON: 'Ton', HRS: 'Hrs' };
export function mapUnit(raw: string, fallback: string): string {
  const u = raw.trim().toUpperCase();
  return UNIT_ALIASES[u] ?? UNIT_BY_UPPER.get(u) ?? fallback;
}
const MODES: Record<string, string> = { road: 'Road', rail: 'Rail', air: 'Air', ship: 'Ship' };
const num = (s: string) => {
  const n = Number(String(s).replace(/[,%\s]/g, ''));
  return Number.isFinite(n) && n >= 0 ? n : 0;
};

export function handoffLine(l: InvoiceHandoff['lines'][number], templateId?: string): InvoiceLine {
  const base = newLine(templateId);
  const unitPricePaise = parseRupees(l.unitPrice || '0');
  const quantity = String(num(l.quantity) || 1);
  const gross = lineTaxable(quantity, unitPricePaise);
  const discountPaise = Math.min(gross, Math.round((gross * Math.min(num(l.discountPct), 100)) / 100));
  const rate = num(l.taxRatePct);
  return {
    ...base,
    description: l.description,
    hsn: l.hsn.replace(/\D/g, '').slice(0, 8),
    quantity,
    unit: mapUnit(l.unit, base.unit),
    unitPricePaise,
    ...(discountPaise ? { discountPaise } : {}),
    taxablePaise: lineTaxable(quantity, unitPricePaise, discountPaise),
    taxRate: rate,
  };
}

/** Returns the draft invoice with the handoff applied (pure; the caller sets it in the editor). */
export function applyHandoff(draft: Invoice, h: InvoiceHandoff): Invoice {
  const lines = h.lines.map((l) => handoffLine(l, draft.templateId));
  const buyerState = stateName(h.buyer.stateCode);
  const next: Invoice = {
    ...draft,
    buyerName: h.buyer.name,
    buyerGstin: h.buyer.gstin,
    buyerAddress: h.buyer.address,
    buyerState,
    buyerPincode: h.buyer.pincode,
    placeOfSupply: stateName(h.placeOfSupplyCode) || buyerState,
    lines: lines.length ? lines : draft.lines,
    transportMode: MODES[h.transport.mode] ?? draft.transportMode,
    vehicleNumber: h.transport.vehicleNo.toUpperCase().replace(/\s+/g, ''),
    transporterName: h.transport.transporter,
    distanceKm: h.transport.distanceKm.replace(/\D/g, ''),
    transportDocNo: h.transport.docNo,
    transportDocDate: h.transport.docDate,
    notes: h.notes,
    updatedAt: new Date().toISOString(),
  };
  if (h.shipTo && (h.shipTo.address || h.shipTo.name)) {
    next.shipTo = h.shipTo.address;
    next.shipToState = stateName(h.shipTo.stateCode);
    next.shipToPincode = h.shipTo.pincode;
    next.shipToName = h.shipTo.name;
    next.shipToGstin = h.shipTo.gstin;
  }
  const supply = expectedSupplyType(next);
  if (supply) next.supplyType = supply;
  return next;
}
