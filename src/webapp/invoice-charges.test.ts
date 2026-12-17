import { describe, expect, it } from 'vitest';
import { invoiceTotals, newInvoice, newLine, toEwbInput, type Invoice, type InvoiceCharge } from './shared/domain';
import { invoiceHtml } from './shared/documents';

const charge = (name: string, amountPaise: number, taxRate: number): InvoiceCharge => ({ id: `c-${name}`, name, amountPaise, taxRate });

/** ₹1,000 of goods at 18% GST, intra-state. */
function invoiceWith(changes: Partial<Invoice> = {}): Invoice {
  const invoice = newInvoice('classic');
  return {
    ...invoice,
    supplyType: 'intra',
    invoiceNumber: 'INV-1',
    lines: [{ ...newLine(), description: 'Steel pipe', hsn: '7306', quantity: '10', taxablePaise: 100_000, taxRate: 18 }],
    ...changes,
  };
}

describe('additional charges and cash discount', () => {
  it('leaves an invoice without them exactly as before', () => {
    const totals = invoiceTotals(invoiceWith());
    expect(totals).toMatchObject({ taxable: 100_000, tax: 18_000, total: 118_000, roundOff: 0, cashDiscount: 0, chargesTaxable: 0 });
  });

  it('adds each charge to the taxable value with its own GST rate', () => {
    const totals = invoiceTotals(invoiceWith({ charges: [charge('Freight', 10_000, 18), charge('Packing charges', 5_000, 12)] }));
    expect(totals.goodsTaxable).toBe(100_000);
    expect(totals.chargesTaxable).toBe(15_000);
    expect(totals.taxable).toBe(115_000);
    // 18% of ₹1,000 + 18% of ₹100 + 12% of ₹50
    expect(totals.tax).toBe(18_000 + 1_800 + 600);
    expect(totals.cgst + totals.sgst).toBe(totals.tax);
    expect(totals.total).toBe(135_400);
  });

  it('ignores a charge row with no amount', () => {
    expect(invoiceTotals(invoiceWith({ charges: [charge('Labour charges', 0, 18)] })).total).toBe(118_000);
  });

  it('takes a cash discount off the amount after GST, without changing the GST', () => {
    const totals = invoiceTotals(invoiceWith({ cashDiscountPaise: 1_800 }));
    expect(totals.tax).toBe(18_000);
    expect(totals.gross).toBe(118_000);
    expect(totals.cashDiscount).toBe(1_800);
    expect(totals.total).toBe(116_200);
  });

  it('works out a percent discount from the final amount and rounds the bill to the rupee', () => {
    // 2.5% of ₹1,354 = ₹33.85 → ₹1,320.15, rounded to ₹1,320
    const totals = invoiceTotals(invoiceWith({ charges: [charge('Freight', 10_000, 18), charge('Packing charges', 5_000, 12)], cashDiscountPercent: 2.5, cashDiscountPaise: 99_999 }));
    expect(totals.cashDiscount).toBe(3_385);
    expect(totals.total).toBe(132_000);
    expect(totals.roundOff).toBe(-15);
  });

  it('never lets the discount take the bill below zero', () => {
    const totals = invoiceTotals(invoiceWith({ cashDiscountPaise: 10_000_000 }));
    expect(totals.cashDiscount).toBe(118_000);
    expect(totals.total).toBe(0);
  });

  it('sends the goods as items and the charges less the cash discount as other value, so the e-way bill total is the invoice total', () => {
    // Freight ₹100 + 18% = ₹118, less ₹50 cash discount: other ₹68, invoice ₹1,248.
    const input = toEwbInput(invoiceWith({ charges: [charge('Freight', 10_000, 18)], cashDiscountPaise: 5_000 }));
    expect(input.totals).toEqual({ taxable: 100_000, tax: 18_000, total: 124_800, other: 6_800 });
    expect(input.lines).toHaveLength(1);
  });

  it('sends a negative other value for a cash discount alone', () => {
    expect(toEwbInput(invoiceWith({ cashDiscountPaise: 1_800 })).totals).toEqual({ taxable: 100_000, tax: 18_000, total: 116_200, other: -1_800 });
  });

  it('sends no other value when there are no charges or discount', () => {
    expect(toEwbInput(invoiceWith()).totals).toEqual({ taxable: 100_000, tax: 18_000, total: 118_000 });
  });

  it('prints the charges, their GST and the cash discount on the invoice', () => {
    const html = invoiceHtml(invoiceWith({ charges: [charge('Freight', 10_000, 18)], cashDiscountPercent: 2 }));
    expect(html).toContain('Goods value');
    expect(html).toContain('Freight (18% GST)');
    expect(html).toContain('Total before discount');
    expect(html).toContain('Cash discount (2%)');
    // The tax summary layout lists the charge under its own name, next to the HSN rows.
    const summary = invoiceHtml(invoiceWith({ templateId: 'tax-summary', charges: [charge('Freight', 10_000, 18)] }));
    expect(summary).toContain('<td>Freight</td>');
    expect(summary).toContain('<td>7306</td>');
  });
});
