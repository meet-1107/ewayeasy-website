import { describe, expect, it } from 'vitest';
import { changeLine, enteredDiscount, enteredRate, productChoices, productFromLine, usualDiscount, withProduct } from './lines';
import { invoiceTotals, lineTax, lineTaxable, newLine, rateWithoutTax, rateWithTax, type InvoiceLine, type Product } from './shared/domain';

const fan = { name: 'Ceiling Fan', hsn: '8414', unit: 'NOS', taxRate: 18, unitPricePaise: 10_000, rateIncludesTax: true };
const pipe = { name: 'PVC Pipe', hsn: '3917', unit: 'NOS', taxRate: 18, unitPricePaise: 10_000 };
const totalOf = (line: InvoiceLine) => line.taxablePaise + lineTax(line);
const amountsOf = ({ quantity, taxRate, unitPricePaise, discountPaise, taxablePaise, rateWithTaxPaise }: InvoiceLine) => ({ quantity, taxRate, unitPricePaise, discountPaise, taxablePaise, rateWithTaxPaise });

describe('A product saved with an inclusive rate', () => {
  it('is billed at its rate, with the GST taken out of it', () => {
    const line = withProduct(newLine(), fan);
    expect(amountsOf(line)).toEqual({ quantity: '1', taxRate: 18, unitPricePaise: 8_475, discountPaise: undefined, taxablePaise: 8_475, rateWithTaxPaise: 10_000 });
    // ₹84.75 + ₹15.26 GST: a paisa over, as in the app, which the invoice's round off takes. Not ₹118.
    expect(totalOf(line)).toBe(10_001);
    expect(invoiceTotals({ lines: [line], supplyType: 'inter' }).total).toBe(10_000);
  });

  it('takes the GST out of quantity × rate, not out of one unit', () => {
    const line = changeLine(withProduct(newLine(), fan), { quantity: '7' });
    // 7 × 84.75 would be 593.25.
    expect(amountsOf(line)).toEqual({ quantity: '7', taxRate: 18, unitPricePaise: 8_475, discountPaise: undefined, taxablePaise: 59_322, rateWithTaxPaise: 10_000 });
    expect(totalOf(line)).toBe(70_000);
  });

  it('keeps what the buyer pays when the GST rate changes', () => {
    const line = changeLine(changeLine(withProduct(newLine(), fan), { quantity: '7' }), { taxRate: 5 });
    expect(amountsOf(line)).toEqual({ quantity: '7', taxRate: 5, unitPricePaise: 9_524, discountPaise: undefined, taxablePaise: 66_667, rateWithTaxPaise: 10_000 });
    expect(totalOf(line)).toBe(70_000);
  });

  it('takes a newly typed rate as inclusive, and leaves no older one behind', () => {
    const typed = changeLine(withProduct(newLine(), fan), { ratePaise: 23_600 });
    expect(amountsOf(typed)).toMatchObject({ unitPricePaise: 20_000, taxablePaise: 20_000, rateWithTaxPaise: 23_600 });
    const emptied = changeLine(typed, { ratePaise: 0 });
    expect(emptied).toMatchObject({ unitPricePaise: undefined, taxablePaise: 0 });
    expect(emptied).not.toHaveProperty('rateWithTaxPaise');
  });

  it('is billed at its rate without GST on a bill of supply', () => {
    const line = withProduct(newLine(), fan, 0);
    expect(line).toMatchObject({ taxRate: 0, unitPricePaise: 10_000, taxablePaise: 10_000 });
    // The type changed to a bill of supply after the product was added.
    expect(totalOf(changeLine(withProduct(newLine(), fan), { taxRate: 0 }))).toBe(10_000);
  });

  it('replaces an exclusive product on the line, and the other way round', () => {
    const line = { ...withProduct(newLine(), pipe), quantity: '2' };
    expect(withProduct(line, fan)).toMatchObject({ description: 'Ceiling Fan', quantity: '2', taxablePaise: 16_949, rateWithTaxPaise: 10_000 });
    const back = withProduct(withProduct(line, fan), pipe);
    expect(back).toMatchObject({ description: 'PVC Pipe', quantity: '2', unitPricePaise: 10_000, taxablePaise: 20_000 });
    expect(back).not.toHaveProperty('rateWithTaxPaise');
  });
});

describe('A line made in the app', () => {
  // 10 × ₹118 inclusive less ₹59: the app saves the discount without GST.
  const made: InvoiceLine = { id: 'l1', description: 'Bolt', hsn: '7318', quantity: '10', unit: 'NOS', unitPricePaise: 10_000, discountPaise: 5_000, taxablePaise: 95_000, rateWithTaxPaise: 11_800, taxRate: 18 };
  const appOnly = { ...made, productId: 'pr_9', variantId: 'v_2' } as InvoiceLine;

  it('shows its rate and discount as they were entered', () => {
    expect(enteredRate(made)).toBe(11_800);
    expect(enteredDiscount(made)).toBe(5_900);
  });

  it('keeps the same discount for another quantity, and the fields the web does not know', () => {
    const line = changeLine(appOnly, { quantity: '20' });
    expect(line).toMatchObject({ unitPricePaise: 10_000, discountPaise: 5_000, taxablePaise: 195_000, rateWithTaxPaise: 11_800, productId: 'pr_9', variantId: 'v_2' });
    expect(totalOf(line)).toBe(230_100);
  });

  it('comes back the same after its quantity box was emptied', () => {
    const discount = enteredDiscount(made);
    const emptied = changeLine(made, { quantity: '' }, discount);
    expect(emptied.taxablePaise).toBe(0);
    expect(changeLine(emptied, { quantity: '10' }, discount)).toEqual(made);
  });

  it('switches between inclusive and exclusive at the rate as entered', () => {
    const exclusive = changeLine(made, { inclusive: false });
    expect(exclusive).toMatchObject({ unitPricePaise: 11_800, discountPaise: 5_900, taxablePaise: 112_100 });
    expect(exclusive).not.toHaveProperty('rateWithTaxPaise');
    expect(changeLine(exclusive, { inclusive: true })).toEqual(made);
  });
});

describe('An exclusive line', () => {
  it('works as before: quantity × rate less the discount, GST on top', () => {
    const line = withProduct(newLine(), pipe);
    expect(amountsOf(line)).toEqual({ quantity: '1', taxRate: 18, unitPricePaise: 10_000, discountPaise: undefined, taxablePaise: 10_000, rateWithTaxPaise: undefined });
    expect(totalOf(line)).toBe(11_800);
    expect(changeLine({ ...line, discountPaise: 500 }, { quantity: '3' })).toMatchObject({ discountPaise: 500, taxablePaise: 29_500 });
  });

  it('keeps the taxable value of a line read without a rate until its amount changes', () => {
    const read = { ...newLine(), description: 'Bolt', quantity: '3', taxablePaise: 10_000 };
    expect(changeLine(read, { taxRate: 12 })).toEqual({ ...read, taxRate: 12 });
    expect(changeLine(read, { inclusive: true })).toEqual(read);
    expect(changeLine(read, { ratePaise: 3_333 }).taxablePaise).toBe(9_999);
  });

  it('rounds half a paisa up, as the app does', () => {
    expect(71.71 * 350).toBeLessThan(25_098.5);
    expect(lineTaxable('71.71', 350)).toBe(25_099);
  });
});

describe('Rates and products', () => {
  it('takes GST out of a rate and adds it', () => {
    expect(rateWithoutTax(11_800, 18, true)).toBe(10_000);
    expect(rateWithoutTax(11_800, 18)).toBe(11_800);
    expect(rateWithTax(10_000, 18)).toBe(11_800);
  });

  it('saves an inclusive line as an inclusive product', () => {
    expect(productFromLine(withProduct(newLine(), fan))).toEqual(fan);
    expect(productFromLine(withProduct(newLine(), pipe))).toEqual(pipe);
  });
});

describe('Products with variants and a usual discount', () => {
  const elbow: Product = {
    id: 'el', name: 'Elbow', hsn: '3917', unit: 'NOS', taxRate: 18, unitPricePaise: 0, updatedAt: '',
    variants: [{ id: 'a', name: '1/2 inch', unitPricePaise: 1_200 }, { id: 'b', name: '3/4 inch', unitPricePaise: 1_800 }],
  };
  const tape: Product = { id: 't', name: 'Bond tape', hsn: '3919', unit: 'NOS', taxRate: 18, unitPricePaise: 10_000, updatedAt: '', discount: { mode: 'percent', value: 10 } };

  it('lists each variant instead of its product', () => {
    expect(productChoices([elbow, tape]).map(({ key, name }) => [key, name])).toEqual([['t', 'Bond tape'], ['el/a', 'Elbow - 1/2 inch'], ['el/b', 'Elbow - 3/4 inch']]);
  });

  it('bills the variant at its own rate and remembers which one it is', () => {
    const line = withProduct(newLine(), elbow, 18, 0, elbow.variants![1]);
    expect(line).toMatchObject({ description: 'Elbow - 3/4 inch', productId: 'el', variantId: 'b', unitPricePaise: 1_800, taxablePaise: 1_800 });
    expect(withProduct(line, tape)).not.toHaveProperty('variantId');
  });

  it('takes the usual discount off the quantity billed', () => {
    const line = withProduct({ ...newLine(), quantity: '3' }, tape);
    expect(amountsOf(line)).toMatchObject({ discountPaise: 3_000, taxablePaise: 27_000 });
    expect(usualDiscount({ mode: 'unit', value: 250 }, '4', 10_000)).toBe(1_000);
    expect(usualDiscount({ mode: 'unit', value: 25_000 }, '1', 10_000)).toBe(10_000);
    expect(usualDiscount(undefined, '4', 10_000)).toBe(0);
  });
});
