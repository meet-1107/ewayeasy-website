import { describe, expect, it } from 'vitest';
import { billChallan, convertProforma } from './convert';
import { newInvoice, newLine, stockMoves, takesStock, today, type Invoice, type Product } from './shared/domain';

const GSTIN = '24AAACS1234A1Z8';
const pipe = { id: 'p', name: 'PVC pipe', hsn: '3917', unit: 'NOS', taxRate: 18, unitPricePaise: 10_000, updatedAt: '' } as Product;
const saved = (id: string, documentType: string, invoiceNumber: string, changes: Partial<Invoice> = {}): Invoice => ({
  ...newInvoice(), id, documentType, invoiceNumber, invoiceDate: today(), sellerGstin: GSTIN, buyerName: 'XYZ Enterprises', status: 'ready', unsaved: false,
  lines: [{ ...newLine(), description: 'PVC pipe', hsn: '3917', quantity: '5', unitPricePaise: 10_000, taxablePaise: 50_000, taxRate: 18, productId: 'p' }], ...changes,
});

describe('billing a delivery challan', () => {
  const challan = saved('c', 'Delivery challan', 'DC-4', { challanType: 'Job work', vehicleNumber: 'GJ01AB1234', ewbId: 'e', ewbNumber: '123', status: 'ewb_generated' });
  const invoices = [challan, saved('a', 'Tax invoice', 'INV-7')];

  it('makes a new tax invoice with the same goods and transport, numbered in its own series', () => {
    const made = billChallan(challan, 'Tax invoice', invoices, []);
    expect(made).toMatchObject({ documentType: 'Tax invoice', invoiceNumber: 'INV-8', invoiceDate: today(), fromChallanId: 'c', buyerName: 'XYZ Enterprises', vehicleNumber: 'GJ01AB1234', status: 'draft', unsaved: true });
    expect(made.id).not.toBe('c');
    expect([made.ewbId, made.ewbNumber, made.challanType]).toEqual([undefined, undefined, undefined]);
  });

  it('takes the goods out of the stock once', () => {
    const made: Invoice = { ...billChallan(challan, 'Tax invoice', invoices, []), status: 'ready', unsaved: false };
    expect(takesStock(made, [pipe], invoices)).toBe(false);
    expect(stockMoves([challan, made]).get('p')).toBe(-5);
  });

  it('carries no GST on a bill of supply', () => {
    expect(billChallan(challan, 'Bill of supply', invoices, []).lines[0]!.taxRate).toBe(0);
  });
});

it('converts a proforma invoice in place, with the next number and today’s date', () => {
  const proforma = saved('q', 'Proforma invoice', 'PI-2', { invoiceDate: '2026-04-05', ewbRequired: false });
  const made = convertProforma(proforma, 'Tax invoice', [proforma, saved('a', 'Tax invoice', 'INV-7')], []);
  expect(made).toMatchObject({ id: 'q', documentType: 'Tax invoice', invoiceNumber: 'INV-8', invoiceDate: today() });
  expect(made.ewbRequired).toBeUndefined();
});
