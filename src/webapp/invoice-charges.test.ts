import { describe, expect, it } from 'vitest';
import { formatInr, invoiceTotals, newInvoice, newLine, taxedItems, toEwbInput, type Invoice, type InvoiceCharge } from './shared/domain';
import { invoiceHtml } from './shared/documents';
import { reportHtml } from './shared/reports';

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

describe('additional charges', () => {
  it('leaves an invoice without charges or discount exactly as before', () => {
    const totals = invoiceTotals(invoiceWith());
    expect(totals).toMatchObject({ taxable: 100_000, tax: 18_000, total: 118_000, roundOff: 0, cashDiscount: 0, chargesTaxable: 0, subtotal: 100_000 });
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
});

describe('cash discount (before GST)', () => {
  it('comes off the taxable value, and GST is charged on the amount after the discount', () => {
    const totals = invoiceTotals(invoiceWith({ cashDiscountPaise: 10_000 }));
    expect(totals.subtotal).toBe(100_000);
    expect(totals.cashDiscount).toBe(10_000);
    expect(totals.taxable).toBe(90_000);
    expect(totals.tax).toBe(16_200);
    expect(totals.total).toBe(106_200);
  });

  it('works out a percent of goods + charges, shares it over them and rounds the bill to the rupee', () => {
    // 2.5% of ₹1,150 = ₹28.75: ₹25 off the goods, ₹2.50 off freight, ₹1.25 off packing.
    const totals = invoiceTotals(invoiceWith({ charges: [charge('Freight', 10_000, 18), charge('Packing charges', 5_000, 12)], cashDiscountPercent: 2.5, cashDiscountPaise: 99_999 }));
    expect(totals.cashDiscount).toBe(2_875);
    expect(totals.taxable).toBe(112_125);
    expect(totals.tax).toBe(17_550 + 1_755 + 585);
    expect(totals.total).toBe(132_000);
    expect(totals.roundOff).toBe(-15);
  });

  it('splits the discount over different GST rates so the shares add up to the paisa', () => {
    const invoice = invoiceWith({
      lines: [
        { ...newLine(), description: 'Steel pipe', hsn: '7306', quantity: '1', taxablePaise: 100_000, taxRate: 18 },
        { ...newLine(), description: 'Fertiliser', hsn: '3105', quantity: '1', taxablePaise: 33_333, taxRate: 5 },
      ],
      cashDiscountPaise: 1_000,
    });
    const { items } = taxedItems(invoice);
    expect(items.map((item) => item.taxable)).toEqual([99_250, 33_083]);
    expect(items.map((item) => item.tax)).toEqual([17_865, 1_654]);
    expect(invoiceTotals(invoice).taxable).toBe(133_333 - 1_000);
  });

  it('never takes the taxable value below zero', () => {
    const totals = invoiceTotals(invoiceWith({ cashDiscountPaise: 10_000_000 }));
    expect(totals.cashDiscount).toBe(100_000);
    expect(totals.taxable).toBe(0);
    expect(totals.total).toBe(0);
  });
});

describe('e-way bill values', () => {
  it('sends the goods after the discount as items, and the charges with GST as other value, so the totals match the invoice', () => {
    // ₹50 off ₹1,100 (goods ₹1,000 + freight ₹100): ₹45.45 off the goods, ₹4.55 off freight.
    const invoice = invoiceWith({ charges: [charge('Freight', 10_000, 18)], cashDiscountPaise: 5_000 });
    const input = toEwbInput(invoice);
    expect(input.lines.map((line) => line.taxablePaise)).toEqual([95_455]);
    expect(input.totals).toEqual({ taxable: 95_455, tax: 17_182, total: 123_900, other: 9_545 + 1_718 });
    expect(input.totals.total).toBe(invoiceTotals(invoice).total);
  });

  it('sends no other value for a cash discount alone: it is in the goods value', () => {
    expect(toEwbInput(invoiceWith({ cashDiscountPaise: 1_800 })).totals).toEqual({ taxable: 98_200, tax: 17_676, total: 115_900 });
  });

  it('sends no other value when there are no charges or discount', () => {
    expect(toEwbInput(invoiceWith()).totals).toEqual({ taxable: 100_000, tax: 18_000, total: 118_000 });
  });
});

describe('printed invoice', () => {
  it('shows the charges, the subtotal and the cash discount before the taxable value', () => {
    const html = invoiceHtml(invoiceWith({ charges: [charge('Freight', 10_000, 18)], cashDiscountPercent: 2 }));
    expect(html).toContain('Goods value');
    expect(html).toContain('Freight (18% GST)');
    expect(html.indexOf('Subtotal')).toBeGreaterThan(-1);
    expect(html.indexOf('Cash discount (2%)')).toBeLessThan(html.indexOf('Taxable amount'));
    expect(html).not.toContain('Total before discount');
  });

  it('lists each charge in the tax summary with values after the discount', () => {
    // 2% of ₹1,100 = ₹22: ₹20 off the goods (₹980), ₹2 off freight (₹98).
    const summary = invoiceHtml(invoiceWith({ templateId: 'tax-summary', charges: [charge('Freight', 10_000, 18)], cashDiscountPercent: 2 }));
    const cells = summary.replace(/<[^>]+>/g, '|').replace(/\|[\s|]*/g, '|');
    expect(cells).toContain('|7306|980.00|9%|88.20|9%|88.20|176.40|');
    expect(cells).toContain('|Freight|98.00|9%|8.82|9%|8.82|17.64|');
  });

  it('reports GST by rate with the charges, after the cash discount', () => {
    // ₹1,000 of goods and ₹100 freight at 18%, less 10%: ₹990 taxable, ₹178.20 GST.
    const invoice = invoiceWith({ status: 'ready', invoiceDate: '2026-12-20', charges: [charge('Freight', 10_000, 18)], cashDiscountPercent: 10 });
    const html = reportHtml(null, [invoice], [], { from: '2026-12-01', to: '2026-12-31', party: '', documentType: '', kind: 'sales' }, 'December');
    const row = /<tr><td>18%<\/td>.*?<\/tr>/.exec(html)?.[0] ?? '';
    expect(row).toContain(formatInr(99_000));
    expect(row).toContain(formatInr(17_820));
  });
});
