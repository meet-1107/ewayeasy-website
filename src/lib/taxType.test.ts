import { describe, expect, it } from 'vitest';
import { checkTaxType, type TaxTypeInput } from './taxType';

const base: TaxTypeInput = {
  supplierState: '24', // Gujarat
  buyerType: 'registered',
  deliveryCase: 'movement',
  deliveryState: '24',
  billToState: '',
};

describe('checkTaxType', () => {
  it('same state delivery is CGST + SGST', () => {
    const r = checkTaxType(base)!;
    expect(r.head).toBe('cgst-sgst');
    expect(r.placeOfSupply).toBe('Gujarat');
    expect(r.law).toMatch(/10\(1\)\(a\).*8\(1\)/);
  });

  it('delivery in another state is IGST', () => {
    const r = checkTaxType({ ...base, deliveryState: '08' })!;
    expect(r.head).toBe('igst');
    expect(r.placeOfSupply).toBe('Rajasthan');
    expect(r.law).toMatch(/7\(1\)/);
  });

  it('bill-to-ship-to uses the bill-to state even when the goods stay in the state', () => {
    const r = checkTaxType({ ...base, deliveryCase: 'bill-to-ship-to', deliveryState: '24', billToState: '27' })!;
    expect(r.head).toBe('igst');
    expect(r.placeOfSupply).toBe('Maharashtra');
    expect(r.notes.join(' ')).toMatch(/Bill To – Ship To/);
  });

  it('bill-to-ship-to with a bill-to party in your state is CGST + SGST even if the goods leave the state', () => {
    const r = checkTaxType({ ...base, deliveryCase: 'bill-to-ship-to', deliveryState: '27', billToState: '24' })!;
    expect(r.head).toBe('cgst-sgst');
  });

  it('SEZ in your own state is still IGST and zero-rated', () => {
    const r = checkTaxType({ ...base, buyerType: 'sez', deliveryState: '24' })!;
    expect(r.head).toBe('igst');
    expect(r.zeroRated).toBe(true);
  });

  it('export is IGST with the place of supply outside India', () => {
    const r = checkTaxType({ ...base, buyerType: 'export' })!;
    expect(r.head).toBe('igst');
    expect(r.placeOfSupply).toBe('Outside India');
    expect(r.zeroRated).toBe(true);
  });

  it('a UT without a legislature charges UTGST', () => {
    const r = checkTaxType({ ...base, supplierState: '04', deliveryState: '04' })!;
    expect(r.head).toBe('cgst-utgst');
    expect(r.label).toBe('CGST + UTGST');
  });

  it('Delhi has a legislature, so it charges SGST', () => {
    expect(checkTaxType({ ...base, supplierState: '07', deliveryState: '07' })!.head).toBe('cgst-sgst');
  });

  it('Chandigarh to Punjab is inter-state (a UT and a state)', () => {
    expect(checkTaxType({ ...base, supplierState: '04', deliveryState: '03' })!.head).toBe('igst');
  });

  it('installation at site uses the installation state', () => {
    const r = checkTaxType({ ...base, deliveryCase: 'installation', deliveryState: '29' })!;
    expect(r.head).toBe('igst');
    expect(r.law).toMatch(/10\(1\)\(d\)/);
  });

  it('unregistered buyer: the address on the invoice is the place of supply', () => {
    const buyer: TaxTypeInput = { ...base, buyerType: 'unregistered', deliveryCase: 'address-on-invoice' };
    const other = checkTaxType({ ...buyer, deliveryState: '08' })!;
    expect(other.head).toBe('igst');
    expect(other.placeOfSupply).toBe('Rajasthan');
    expect(other.law).toMatch(/10\(1\)\(ca\).*7\(1\)/);
    expect(other.notes.join(' ')).toMatch(/209\/3\/2024-GST/);
    expect(checkTaxType(buyer)!.head).toBe('cgst-sgst');
    expect(checkTaxType({ ...buyer, deliveryState: '' })).toBeNull();
  });

  it('unregistered buyer without an address, such as a counter sale: the supplier’s own state', () => {
    const r = checkTaxType({ ...base, buyerType: 'unregistered', deliveryCase: 'no-address', deliveryState: '' })!;
    expect(r.head).toBe('cgst-sgst');
    expect(r.placeOfSupply).toBe('Gujarat');
    expect(r.law).toMatch(/10\(1\)\(ca\).*8\(1\)/);
    // A state left over from another choice does not count.
    expect(checkTaxType({ ...base, buyerType: 'unregistered', deliveryCase: 'no-address', deliveryState: '08' })!.head).toBe('cgst-sgst');
  });

  it('unregistered buyer: installation still uses the installation state', () => {
    const r = checkTaxType({ ...base, buyerType: 'unregistered', deliveryCase: 'installation', deliveryState: '29' })!;
    expect(r.head).toBe('igst');
    expect(r.law).toMatch(/10\(1\)\(d\)/);
  });

  it('a case the buyer cannot have falls back to the buyer’s first case', () => {
    expect(checkTaxType({ ...base, buyerType: 'unregistered', deliveryCase: 'bill-to-ship-to', deliveryState: '08', billToState: '24' })!.placeOfSupply).toBe('Rajasthan');
    expect(checkTaxType({ ...base, deliveryCase: 'no-address', deliveryState: '08' })!.law).toMatch(/10\(1\)\(a\)/);
  });

  it('splits the amount: half CGST and half SGST within the state', () => {
    const r = checkTaxType({ ...base, taxablePaise: 2_00_000_00, rateBp: 1800 })!;
    expect(r.split).toEqual({ cgst: 18_000_00, sgst: 18_000_00, igst: 0, tax: 36_000_00, total: 2_36_000_00 });
  });

  it('splits the amount: full IGST between states', () => {
    const r = checkTaxType({ ...base, deliveryState: '08', taxablePaise: 2_00_000_00, rateBp: 1800 })!;
    expect(r.split?.igst).toBe(36_000_00);
    expect(r.split?.cgst).toBe(0);
  });

  it('returns null until the needed states are chosen', () => {
    expect(checkTaxType({ ...base, supplierState: '' })).toBeNull();
    expect(checkTaxType({ ...base, deliveryState: '' })).toBeNull();
    expect(checkTaxType({ ...base, deliveryCase: 'bill-to-ship-to', billToState: '' })).toBeNull();
  });
});
