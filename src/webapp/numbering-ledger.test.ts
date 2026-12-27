import { describe, expect, it } from 'vitest';
import { invoiceSeriesProblem, invoiceTotals, newInvoice, newLine, nextInvoiceNumber, restartedNumber, type Invoice } from './shared/domain';
import { amountDue, partyKey, partyStatement, partySummaries, type Entry } from './shared/ledger';

const GSTIN = '24AAACS1234A1Z8';

function saved(id: string, invoiceNumber: string, changes: Partial<Invoice> = {}): Invoice {
  return { ...newInvoice(), id, invoiceNumber, invoiceDate: '2026-05-10', createdAt: '2026-05-10T05:00:00.000Z', sellerName: 'ABC Traders', sellerGstin: GSTIN, buyerName: 'XYZ Enterprises', status: 'ready', unsaved: false, ...changes };
}

/** An invoice of `rupees` at 0% GST, so its total is the same amount. */
const worth = (rupees: number): Partial<Invoice> => ({ lines: [{ ...newLine(), description: 'Bolt', hsn: '7318', quantity: '1', taxablePaise: rupees * 100, taxRate: 0 }] });

const receipt = (id: string, rupees: number, changes: Partial<Entry> = {}): Entry => ({ id, kind: 'receipt', account: 'cash', amountPaise: rupees * 100, date: '2026-05-20', createdAt: '2026-05-20T05:00:00.000Z', updatedAt: '2026-05-20T05:00:00.000Z', ...changes });

describe('invoice numbers that end in the financial year', () => {
  it('counts the number before the year, not the year', () => {
    expect(nextInvoiceNumber([saved('a', '001/26-27')], new Set(), '2026-06-01')).toBe('002/26-27');
    expect(nextInvoiceNumber([saved('a', 'INV-12/2026-27')], new Set(), '2026-06-01')).toBe('INV-13/2026-27');
    expect(nextInvoiceNumber([saved('a', '009/26-27'), saved('b', '010/26-27', { createdAt: '2026-05-11T05:00:00.000Z' })], new Set(), '2026-06-01')).toBe('011/26-27');
  });

  it('accepts the next number of the series and still stops one outside it', () => {
    const others = [saved('a', '001/26-27')];
    expect(invoiceSeriesProblem(saved('b', '002/26-27'), others)).toBeNull();
    expect(invoiceSeriesProblem(saved('b', 'GR-5'), others)).toMatchObject({ latest: '001/26-27', next: '002/26-27' });
  });

  it('starts again from 1 in the next financial year, with the year moved on', () => {
    expect(restartedNumber({ invoiceNumber: '045/26-27', invoiceDate: '2026-05-10' }, 2027)).toBe('001/27-28');
    expect(nextInvoiceNumber([saved('a', '045/26-27')], new Set(), '2027-04-02')).toBe('001/27-28');
  });

  it('leaves the other styles as they were', () => {
    expect(nextInvoiceNumber([saved('a', 'INV-009')], new Set(), '2026-06-01')).toBe('INV-010');
    expect(nextInvoiceNumber([saved('a', 'INV/26-27/009')], new Set(), '2026-06-01')).toBe('INV/26-27/010');
    expect(nextInvoiceNumber([saved('a', 'FY25-26/305', { invoiceDate: '2026-03-30' })], new Set(), '2026-04-02')).toBe('FY26-27/001');
    // Not the invoice's own financial year: the last digits are the counter.
    expect(nextInvoiceNumber([saved('a', 'A1/14-15')], new Set(), '2026-06-01')).toBe('A1/14-16');
  });
});

describe('party ledger of unregistered parties', () => {
  it('keeps parties with the GSTIN "URP" apart by name', () => {
    expect(partyKey('Asha Kirana', 'URP')).toBe('name:asha kirana');
    expect(partyKey('Asha Kirana', ' urp ')).toBe(partyKey('Asha Kirana', ''));
    expect(partyKey('Asha Kirana', '24aabcg1111b1zp')).toBe('24AABCG1111B1ZP');
    const invoices = [saved('a', 'INV-1', { buyerName: 'Asha Kirana', buyerGstin: 'URP', ...worth(1000) }), saved('b', 'INV-2', { buyerName: 'Balaji Stores', buyerGstin: 'URP', ...worth(400) })];
    const entries = [receipt('r', 300, { partyName: 'Asha Kirana', partyGstin: 'URP' })];
    expect(partySummaries(invoices, entries).map(({ name, balance }) => ({ name, balance }))).toEqual([{ name: 'Asha Kirana', balance: 70_000 }, { name: 'Balaji Stores', balance: 40_000 }]);
    expect(partyStatement(invoices, entries, partyKey('Balaji Stores', 'URP'))?.rows).toHaveLength(1);
  });
});

describe('amount due on an invoice', () => {
  const invoice = saved('inv', 'INV-1', worth(1000));
  const note = (id: string, changes: Partial<Invoice> = {}) => saved(id, id.toUpperCase(), { documentType: 'Credit note', refInvoiceId: 'inv', ...worth(200), ...changes });

  it('takes off the credit notes made against it, and the payments', () => {
    expect(invoiceTotals(invoice).total).toBe(100_000);
    expect(amountDue(invoice, [], [invoice, note('cn-1')])).toBe(80_000);
    expect(amountDue(invoice, [receipt('r', 300, { invoiceId: 'inv' })], [invoice, note('cn-1')])).toBe(50_000);
    expect(amountDue(invoice, [receipt('r', 900, { invoiceId: 'inv' })], [invoice, note('cn-1')])).toBe(0);
  });

  it('ignores drafts, unsaved notes, debit notes and notes against another invoice', () => {
    const others = [note('cn-1', { status: 'draft' }), note('cn-2', { unsaved: true }), note('dn-1', { documentType: 'Debit note' }), note('cn-3', { refInvoiceId: 'other' })];
    expect(amountDue(invoice, [], [invoice, ...others])).toBe(100_000);
  });
});
