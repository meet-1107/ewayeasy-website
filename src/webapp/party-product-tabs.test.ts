import { describe, expect, it } from 'vitest';
import { isServiceProduct, newInvoice, noteAgainstText, partyRoles, type Invoice } from './shared/domain';
import { invoiceHtml } from './shared/documents';

const sale = (buyerName: string, buyerGstin = '', changes: Partial<Invoice> = {}): Invoice => ({ ...newInvoice('classic'), buyerName, buyerGstin, ...changes });
const purchase = (sellerName: string, sellerGstin = '', changes: Partial<Invoice> = {}): Invoice => ({ ...newInvoice('classic'), kind: 'purchase', sellerName, sellerGstin, ...changes });
const party = (name: string, gstin = '', role?: 'customer' | 'supplier') => ({ name, gstin, role });

describe('Customers and suppliers tabs (partyRoles)', () => {
  it('puts the buyer on a sale under customers and the seller on a purchase under suppliers', () => {
    const roleOf = partyRoles([sale('Asha Traders', '24AAACA1234A1Z5'), purchase('Mill Supplies', '27AAACM1234B1Z2')]);
    expect(roleOf(party('Asha Traders', '24AAACA1234A1Z5'))).toEqual({ customer: true, supplier: false });
    expect(roleOf(party('Mill Supplies', '27AAACM1234B1Z2'))).toEqual({ customer: false, supplier: true });
  });

  it('lists a party on both a sale and a purchase in both tabs', () => {
    const roleOf = partyRoles([sale('Both Co', '24AAACB1234C1Z1'), purchase('Both Co', '24AAACB1234C1Z1')]);
    expect(roleOf(party('Both Co', '24AAACB1234C1Z1'))).toEqual({ customer: true, supplier: true });
  });

  it('matches by GSTIN whatever the case, and by name when there is none', () => {
    const roleOf = partyRoles([purchase('Old Name Pvt Ltd', '24aaacd1234d1z9'), purchase('Local Kirana', 'URP')]);
    expect(roleOf(party('New Name Pvt Ltd', '24AAACD1234D1Z9')).supplier).toBe(true);
    expect(roleOf(party('  local kirana ', '')).supplier).toBe(true);
  });

  it('uses the role chosen for a party with no invoices, else makes it a customer', () => {
    const roleOf = partyRoles([]);
    expect(roleOf(party('New Supplier', '', 'supplier'))).toEqual({ customer: false, supplier: true });
    expect(roleOf(party('New Customer', '', 'customer'))).toEqual({ customer: true, supplier: false });
    expect(roleOf(party('Nobody Yet'))).toEqual({ customer: true, supplier: false });
  });

  it('ignores an invoice that was never saved', () => {
    const roleOf = partyRoles([purchase('Draft Seller', '', { unsaved: true })]);
    expect(roleOf(party('Draft Seller'))).toEqual({ customer: true, supplier: false });
  });
});

describe('Products and services tabs (isServiceProduct)', () => {
  it('treats a SAC code (starting 99) as a service and an HSN code as goods', () => {
    expect(isServiceProduct({ hsn: '9967' })).toBe(true);
    expect(isServiceProduct({ hsn: ' 998314 ' })).toBe(true);
    expect(isServiceProduct({ hsn: '7308' })).toBe(false);
    expect(isServiceProduct({ hsn: '' })).toBe(false);
  });

  it('follows the kind the user chose over the code', () => {
    expect(isServiceProduct({ hsn: '7308', kind: 'service' })).toBe(true);
    expect(isServiceProduct({ hsn: '9967', kind: 'goods' })).toBe(false);
  });
});

describe('Credit / debit note against an invoice', () => {
  const note = (changes: Partial<Invoice>): Invoice => ({ ...newInvoice('classic'), documentType: 'Credit note', invoiceNumber: 'CN-1', ...changes });

  it('names the original invoice and its date', () => {
    expect(noteAgainstText(note({ refInvoiceNumber: 'INV-12', refInvoiceDate: '2026-12-01' }))).toBe('Against Invoice No. INV-12 dated 1 Dec 2026');
    expect(noteAgainstText(note({ refInvoiceNumber: 'INV-12' }))).toBe('Against Invoice No. INV-12');
  });

  it('says bill on a purchase, and nothing on other documents or without a number', () => {
    expect(noteAgainstText(note({ kind: 'purchase', documentType: 'Debit note', refInvoiceNumber: 'B-7' }))).toBe('Against Bill No. B-7');
    expect(noteAgainstText(note({ documentType: 'Tax invoice', refInvoiceNumber: 'INV-12' }))).toBe('');
    expect(noteAgainstText(note({ refInvoiceNumber: '  ' }))).toBe('');
  });

  it('prints it on its own line after the header of the PDF', () => {
    const html = invoiceHtml(note({ refInvoiceNumber: 'INV-12', refInvoiceDate: '2026-12-01' }));
    const line = html.indexOf('Against Invoice No. INV-12 dated 1 Dec 2026');
    expect(line).toBeGreaterThan(html.indexOf('CN-1'));
    expect(invoiceHtml(note({}))).not.toContain('Against ');
  });
});
