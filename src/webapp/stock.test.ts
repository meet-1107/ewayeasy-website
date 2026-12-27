import { describe, expect, it } from 'vitest';
import { stockMoves as movesOf, type Invoice } from './shared/domain';

/** Only the fields the stock reads. */
const stockMoves = (bills: object[]) => movesOf(bills as Invoice[]);

const line = (productId: string, quantity: string, variantId?: string) => ({ productId, variantId, quantity });
const bill = (id: string, documentType: string, lines: object[], more: object = {}) => ({ id, kind: 'sale', documentType, status: 'ready', lines, ...more });

describe('stockMoves', () => {
  it('takes sales out and brings purchases and returned goods in', () => {
    const moves = stockMoves([
      bill('a', 'Tax invoice', [line('p', '5'), line('q', '2', 'v')]),
      bill('b', 'Tax invoice', [line('p', '12')], { kind: 'purchase' }),
      bill('c', 'Credit note', [line('p', '1')], { refInvoiceId: 'a' }),
    ]);
    expect(moves.get('p')).toBe(8);
    expect(moves.get('q:v')).toBe(-2);
  });

  it('leaves out drafts, unsaved bills, quotes, debit notes, lines without a product and bills that keep the stock', () => {
    const moves = stockMoves([
      bill('a', 'Tax invoice', [line('p', '5')], { status: 'draft' }),
      bill('b', 'Tax invoice', [line('p', '5')], { unsaved: true }),
      bill('c', 'Proforma invoice', [line('p', '5')]),
      bill('d', 'Debit note', [line('p', '5')]),
      bill('e', 'Tax invoice', [{ quantity: '5' }]),
      bill('f', 'Tax invoice', [line('p', '5')], { keepStock: true }),
      bill('g', 'Credit note', [line('p', '5')], { refInvoiceId: 'f' }),
    ]);
    expect(moves.size).toBe(0);
  });

  it('counts goods once when a challan is billed', () => {
    const invoice = bill('b', 'Tax invoice', [line('p', '3')], { fromChallanId: 'a' });
    expect(stockMoves([bill('a', 'Delivery challan', [line('p', '3')]), invoice]).get('p')).toBe(-3);
    expect(stockMoves([invoice]).get('p')).toBe(-3);
  });
});
