import { describe, expect, it } from 'vitest';
import { DEFAULT_LAYOUT, draftForBusiness, invoiceAccent, layoutOf, newInvoice, PLAIN_INVOICE, templates, withInvoiceStyle, type Business } from './shared/domain';
import { invoiceHtml } from './shared/documents';

const business = { name: 'Sample Traders', gstin: '24AAAZS1234A1ZX', address: '12 Market Yard, Rajkot', state: 'Gujarat', pincode: '360001' } as Business;

describe('invoice colour', () => {
  it('prints in the colour picked for the invoice', () => {
    const html = invoiceHtml({ ...newInvoice('compact'), accentColor: '#be185d' });
    expect(html).toContain('background: #be185d');
    expect(html).not.toContain(templates.find((item) => item.id === 'compact')!.accent);
  });

  it("keeps the layout's own colour when none is picked", () => {
    expect(invoiceAccent(newInvoice('dispatch'))).toBe('#8a3b2e');
    expect(invoiceAccent({ ...newInvoice('dispatch'), accentColor: '' })).toBe('#8a3b2e');
  });

  it('ignores anything that is not a colour code of ours, since it goes into the printed HTML', () => {
    expect(invoiceAccent({ ...newInvoice('classic'), accentColor: 'red;}</style><script>' })).toBe(layoutOf('classic').accent);
    expect(invoiceHtml({ ...newInvoice('classic'), accentColor: 'red;}</style><script>' })).not.toContain('<script>');
  });

  it("new invoices take the business's default colour and layout", () => {
    const draft = draftForBusiness({ ...business, defaultTemplateId: 'compact', defaultAccentColor: '#1e3a8a' }, business.gstin, []);
    expect(draft.templateId).toBe('compact');
    expect(draft.accentColor).toBe('#1e3a8a');
    // Nothing chosen yet: the ruled layout with its HSN tax table, in black and white.
    expect(draftForBusiness(business, business.gstin, [])).toMatchObject({ templateId: DEFAULT_LAYOUT, accentColor: PLAIN_INVOICE });
  });

  it('prints old invoices in the layout and colour now chosen in settings', () => {
    const old = newInvoice('classic');
    const styled = withInvoiceStyle(old, { ...business, defaultTemplateId: 'compact', defaultAccentColor: '#be185d' });
    expect(styled.templateId).toBe('compact');
    expect(invoiceHtml(styled)).toContain('background: #be185d');
    // "Layout colour" in settings: the layout's own colour, even if the invoice once had another.
    expect(invoiceAccent(withInvoiceStyle({ ...old, accentColor: '#be185d' }, { ...business, defaultTemplateId: 'dispatch', defaultAccentColor: '' }))).toBe('#8a3b2e');
    // Nothing chosen yet: the default layout, in black and white.
    expect(withInvoiceStyle(old, business)).toMatchObject({ templateId: DEFAULT_LAYOUT, accentColor: PLAIN_INVOICE });
  });

  it("keeps a purchase in the seller's own look", () => {
    const purchase = { ...newInvoice('classic'), kind: 'purchase' as const };
    expect(withInvoiceStyle(purchase, { ...business, defaultTemplateId: 'compact', defaultAccentColor: '#be185d' })).toBe(purchase);
  });
});
