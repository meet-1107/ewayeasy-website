// The UPI payment link behind the QR code on an invoice, and the rules for when it is printed. Pure code: the QR
// library is not imported here (see qr.ts), so this file costs almost nothing in the first load.
import type { DocumentData } from './model';

/** Payee address (VPA): name@handle, as NPCI allows it. */
const UPI_ID = /^[A-Za-z0-9._-]{2,99}@[A-Za-z][A-Za-z0-9]{1,63}$/;
export const isUpiId = (v: string): boolean => UPI_ID.test(v.trim());

/** Longest encoded payee name: a longer one makes the squares of the code too small to scan from paper. */
const MAX_NAME = 60;

/** Percent-encoded text, cut to whole characters that fit in `max` encoded characters. */
function encodeCut(text: string, max: number): string {
  let out = '';
  for (const ch of text.trim().replace(/\s+/g, ' ')) {
    const next = encodeURIComponent(ch);
    if (out.length + next.length > max) break;
    out += next;
  }
  return out.replace(/(%20)+$/, '');
}

export interface UpiPayment {
  /** UPI ID of the seller. */
  pa: string;
  /** Payee name shown in the buyer's app. */
  pn: string;
  /** Amount in paise; left out of the link when null or 0, so the buyer types it. */
  amount: number | null;
  /** Note: the invoice number. */
  tn: string;
}

/** upi://pay?pa=…&pn=…&am=1180.00&cu=INR&tn=… with encoded values (the @ of the UPI ID stays, as in NPCI's own examples). */
export function upiLink({ pa, pn, amount, tn }: UpiPayment): string {
  const parts = [`pa=${encodeURIComponent(pa.trim()).replace('%40', '@')}`, `pn=${encodeCut(pn || pa, MAX_NAME)}`];
  if (amount && amount > 0) parts.push(`am=${(amount / 100).toFixed(2)}`);
  parts.push('cu=INR');
  if (tn.trim()) parts.push(`tn=${encodeCut(tn, MAX_NAME)}`);
  return `upi://pay?${parts.join('&')}`;
}

/** UPI pays in rupees only, so the QR code is offered for INR documents with a valid UPI ID. */
export function canPrintUpiQr(data: DocumentData): boolean {
  return data.meta.currency === 'INR' && isUpiId(data.bank.upi);
}

/** What the QR code on this document says, or null when none is printed. `total` is in paise. */
export function upiPayment(data: DocumentData, total: number): UpiPayment | null {
  if (!data.bank.upiQr || !canPrintUpiQr(data)) return null;
  return {
    pa: data.bank.upi.trim(),
    pn: data.bank.accountName.trim() || data.seller.name.trim(),
    amount: data.bank.upiQrAmount && total > 0 ? total : null,
    tn: data.meta.number.trim(),
  };
}
