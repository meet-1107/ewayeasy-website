/**
 * What saved bills did to the stock of the products picked on them, by product id (or "product:variant"). The phone
 * app's stockMoves (lib/domain.ts there): the stock saved with a product is what was entered, and the app adds these to
 * show what is in hand. Change both.
 */
type Bill = {
  id: string; kind?: string; documentType?: string; status?: string;
  unsaved?: boolean; keepStock?: boolean; fromChallanId?: string; refInvoiceId?: string;
  lines: { productId?: string; variantId?: string; quantity: string | number }[];
};

const SALE: Record<string, number> = { 'credit note': 1, 'debit note': 0, 'proforma invoice': 0 };
const PURCHASE: Record<string, number> = { 'credit note': -1, 'debit note': 0, 'proforma invoice': 0, 'delivery challan': 0 };
const typeOf = (bill: Bill) => (bill.documentType || 'Tax invoice').trim().toLowerCase();
const moves = (bill: Bill) => !bill.unsaved && bill.status !== 'draft' && !bill.keepStock;

export function stockMoves(records: readonly unknown[]): Map<string, number> {
  const bills = records as readonly Bill[];
  const challans = new Set(bills.filter((bill) => moves(bill) && bill.kind !== 'purchase' && typeOf(bill) === 'delivery challan').map((bill) => bill.id));
  const kept = new Set(bills.filter((bill) => bill.keepStock).map((bill) => bill.id));
  const result = new Map<string, number>();
  for (const bill of bills) {
    if (!moves(bill) || (bill.fromChallanId && challans.has(bill.fromChallanId))) continue;
    const direction = bill.kind === 'purchase' ? PURCHASE[typeOf(bill)] ?? 1 : SALE[typeOf(bill)] ?? -1;
    if (!direction || (typeOf(bill) === 'credit note' && bill.refInvoiceId && kept.has(bill.refInvoiceId))) continue;
    for (const line of bill.lines) {
      const quantity = Number(line.quantity);
      if (!line.productId || !(quantity > 0)) continue;
      const key = line.variantId ? `${line.productId}:${line.variantId}` : line.productId;
      result.set(key, (result.get(key) ?? 0) + direction * quantity);
    }
  }
  return result;
}
