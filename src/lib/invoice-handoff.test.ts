import { describe, expect, it } from 'vitest';
import { getPreset } from './templates/presets';
import { HANDOFF_MAX_AGE_MS, isHandoff, pinFromAddress, toHandoff, withImport } from './invoice-handoff';
import { applyHandoff } from '@/webapp/handoff';
import { newInvoice } from '@/webapp/shared/domain';
import { cleanSrc, signInHref } from './signin';
import { splitForCta } from './article-cta';

function sampleDoc() {
  const d = getPreset('gst-tax-invoice').empty('2026-12-06');
  d.meta.number = 'WEB/001';
  d.seller = { ...d.seller, name: 'Seller Co', stateCode: '24', taxId: '24AAAAA0000A1Z5', address: 'Rajkot' };
  d.buyer = { ...d.buyer, name: 'Buyer Traders', taxId: '27pqrsx5678k1z2', stateCode: '27', address: 'Plot 4, MIDC, Pune 411001', phone: '9800000000' };
  d.meta.placeOfSupply = '27';
  d.bank = { ...d.bank, accountNo: '123456789', ifsc: 'HDFC0000001' };
  d.items = [
    { ...d.items[0]!, description: 'PVC pipe 110 mm', code: '3917', qty: '10', unit: 'KGS', unitPrice: '200', discountPct: '10', taxRatePct: '18' },
    { ...d.items[0]!, id: 'blank', description: '', unitPrice: '' },
  ];
  d.transport = { ...d.transport, mode: 'road', vehicleNo: 'gj03 ab 1234', distanceKm: '650 km' };
  return d;
}

describe('invoice handoff (free generator → web app)', () => {
  it('copies only invoice content: no bank details, no seller secrets', () => {
    const h = toHandoff(sampleDoc(), 1_000);
    expect(JSON.stringify(h)).not.toContain('123456789');
    expect(JSON.stringify(h)).not.toContain('HDFC');
    expect(h.buyer).toEqual({ name: 'Buyer Traders', gstin: '27PQRSX5678K1Z2', address: 'Plot 4, MIDC, Pune 411001', stateCode: '27', pincode: '411001' });
    expect(h.lines).toHaveLength(1); // blank row dropped
    expect(h.invoiceNumber).toBe('WEB/001');
  });

  it('expires after a day and rejects junk', () => {
    const h = toHandoff(sampleDoc(), 1_000);
    expect(isHandoff(h, 2_000)).toBe(true);
    expect(isHandoff(h, 1_000 + HANDOFF_MAX_AGE_MS + 1)).toBe(false);
    expect(isHandoff({ v: 2 }, 2_000)).toBe(false);
    expect(isHandoff(null, 2_000)).toBe(false);
  });

  it('reads the last PIN code in an address', () => {
    expect(pinFromAddress('Shop 2, 380001 Road, Ahmedabad 380015')).toBe('380015');
    expect(pinFromAddress('No pin here 12345')).toBe('');
  });

  it('applies to a new web invoice, keeping the business seller and number', () => {
    const draft = { ...newInvoice(), sellerName: 'My Firm', sellerGstin: '24AAAAA0000A1Z5', sellerState: 'Gujarat', invoiceNumber: 'MF/26-27/7' };
    const inv = applyHandoff(draft, toHandoff(sampleDoc(), Date.now()));
    expect(inv.sellerName).toBe('My Firm');
    expect(inv.invoiceNumber).toBe('MF/26-27/7');
    expect(inv.buyerName).toBe('Buyer Traders');
    expect(inv.buyerState).toBe('Maharashtra');
    expect(inv.placeOfSupply).toBe('Maharashtra');
    expect(inv.supplyType).toBe('inter');
    expect(inv.buyerPincode).toBe('411001');
    expect(inv.lines).toHaveLength(1);
    const line = inv.lines[0]!;
    expect(line.unit).toBe('KGS');
    expect(line.unitPricePaise).toBe(20_000);
    expect(line.discountPaise).toBe(20_000); // 10% of ₹2,000
    expect(line.taxablePaise).toBe(180_000);
    expect(line.taxRate).toBe(18);
    expect(inv.vehicleNumber).toBe('GJ03AB1234');
    expect(inv.transportMode).toBe('Road');
    expect(inv.distanceKm).toBe('650');
  });
});

describe('sign-in links', () => {
  it('builds /register with next, import and src', () => {
    expect(signInHref('home_hero')).toBe('/register?src=home_hero');
    expect(signInHref('header', { mode: 'login' })).toBe('/login?src=header');
    expect(signInHref('invoice_generator_handoff', { next: '/app/sales-invoice/create?import=draft', extra: { import: 'draft' } }))
      .toBe('/register?next=%2Fapp%2Fsales-invoice%2Fcreate%3Fimport%3Ddraft&import=draft&src=invoice_generator_handoff');
  });
  it('drops unsafe src values', () => {
    expect(cleanSrc('<script>')).toBe('');
    expect(cleanSrc('tool_gst_calculator')).toBe('tool_gst_calculator');
  });
  it('adds import=draft only to the create-invoice page', () => {
    expect(withImport('/app/sales-invoice/create', true)).toBe('/app/sales-invoice/create?import=draft');
    expect(withImport('/app/sales-invoice/create?import=draft', true)).toBe('/app/sales-invoice/create?import=draft');
    expect(withImport('/app/dashboard', true)).toBe('/app/dashboard');
    expect(withImport('/app/sales-invoice/create', false)).toBe('/app/sales-invoice/create');
  });
});

describe('mid-article CTA split', () => {
  it('splits before a middle h2, never the first', () => {
    const html = '<p>a</p><h2 id="1">One</h2><p>xx</p><h2 id="2">Two</h2><p>yy</p><h2 id="3">Three</h2><p>zz</p>';
    const parts = splitForCta(html)!;
    expect(parts[0] + parts[1]).toBe(html);
    expect(parts[1].startsWith('<h2')).toBe(true);
    expect(parts[1].startsWith('<h2 id="1"')).toBe(false);
  });
  it('skips short articles', () => {
    expect(splitForCta('<h2>a</h2><h2>b</h2>')).toBeNull();
  });
});
