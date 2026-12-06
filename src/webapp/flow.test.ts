import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { creditCheck, ewbActionWindows, ewbPendingInvoices, ewbShareText, initialInvoiceTab, invoiceShareText, whatsappUrl } from './flow';
import { ewbCsv, financialYearOptions, monthWise, partyWise, salesCsv } from './reports-web';
import { draftForBusiness, invoiceTotals, lineTaxable, newInvoice, newLine, toEwbInput, type Business, type EwbRecord, type Invoice } from './shared/domain';
import { ewbHtml, invoiceHtml, invoicePdfLabel, pdfFileName } from './shared/documents';
import { ewbSheet } from './shared/ewb-sheet';
import { salesSummary } from './shared/reports';
import { upiLink, upiQr } from './shared/upi';

const business: Business = {
  name: 'ABC Traders', gstin: '24AAACS1234A1Z8', state: 'Gujarat', address: '12 Market Yard, Rajkot', pincode: '360001', phone: '', email: '', timezone: 'Asia/Kolkata', defaultGstin: '24AAACS1234A1Z8',
  gstRegistrations: [{ gstin: '24AAACS1234A1Z8', displayName: 'ABC Traders', state: 'Gujarat', isDefault: true }],
} as Business;

function invoice(id: string, changes: Partial<Invoice> = {}): Invoice {
  return { ...newInvoice(), id, invoiceNumber: id.toUpperCase(), invoiceDate: '2026-05-10', sellerName: 'ABC Traders', sellerGstin: '24AAACS1234A1Z8', sellerState: 'Gujarat', sellerPincode: '360001', buyerName: 'XYZ Enterprises', buyerGstin: '24AABCG1111B1ZP', buyerState: 'Gujarat', buyerPincode: '380001', status: 'ready', unsaved: false, ...changes };
}

function ewb(changes: Partial<EwbRecord> = {}): EwbRecord {
  const at = '2026-12-05T06:15:00.000Z';
  return {
    id: 'ewb_1', invoiceId: 'inv_1', invoiceNumber: 'SI-001', invoiceDate: '2026-12-05', provider: 'live', providerBillId: '381234567890', ewbNumber: '381234567890', status: 'active',
    generatedAt: at, validUntil: '2026-12-06T18:29:00.000Z', validityDays: 2, lastVerifiedAt: at, verificationSource: 'portal', sellerName: 'ABC Traders', sellerGstin: '24AAACS1234A1Z8',
    buyerName: 'XYZ Enterprises', buyerGstin: '27AABCP2222C1Z2', fromState: 'Gujarat', toState: 'Maharashtra', totals: { taxable: 12_500_000, tax: 2_250_000, total: 14_750_000 },
    lines: [{ description: 'LED Lights', hsn: '9405', quantity: '100', unit: 'PCS', taxablePaise: 10_000_000, taxRate: 18 }],
    transport: { transporterName: '', transporterId: '', vehicleNumber: 'GJ01AB1234', mode: 'Road', distanceKm: '520' }, history: [{ at, action: 'Generated', detail: '' }], extensionCount: 0,
    ...changes,
  };
}

describe('Generate E-Way Bill: which tab step 1 opens on', () => {
  it('opens "Create new invoice" when no saved invoice still needs a bill (owner rule)', () => {
    expect(initialInvoiceTab([])).toBe('create');
    const done = [invoice('a', { status: 'ewb_generated' }), invoice('b', { status: 'draft' }), invoice('c', { ewbRequired: false }), invoice('d', { unsaved: true })];
    expect(initialInvoiceTab(ewbPendingInvoices(done))).toBe('create');
  });
  it('opens "From saved invoices" when one is waiting, or one was asked for', () => {
    const pending = ewbPendingInvoices([invoice('a'), invoice('b', { status: 'draft' })]);
    expect(pending.map((item) => item.id)).toEqual(['a']);
    expect(initialInvoiceTab(pending)).toBe('saved');
    expect(initialInvoiceTab(pending, 'a')).toBe('saved');
    expect(initialInvoiceTab([], 'missing')).toBe('create');
  });
  it('lists the newest invoice first', () => {
    const list = ewbPendingInvoices([invoice('old', { invoiceDate: '2026-04-02' }), invoice('new', { invoiceDate: '2026-06-01' })]);
    expect(list.map((item) => item.id)).toEqual(['new', 'old']);
  });
});

describe('totals parity with the app functions', () => {
  it('matches the approved example: 2 lines at 18% within the state', () => {
    const lines = [
      { ...newLine(), description: 'LED Lights', hsn: '9405', quantity: '100', unit: 'Pcs', unitPricePaise: 100_000, taxablePaise: lineTaxable('100', 100_000), taxRate: 18 },
      { ...newLine(), description: 'LED Drivers', hsn: '8504', quantity: '20', unit: 'Pcs', unitPricePaise: 125_000, taxablePaise: lineTaxable('20', 125_000), taxRate: 18 },
    ];
    const totals = invoiceTotals({ lines, supplyType: 'intra' });
    expect(totals).toMatchObject({ taxable: 12_500_000, cgst: 1_125_000, sgst: 1_125_000, igst: 0, total: 14_750_000, roundOff: 0 });
    expect(invoiceTotals({ lines, supplyType: 'inter' })).toMatchObject({ igst: 2_250_000, cgst: 0, total: 14_750_000 });
  });
  it('rounds the total to the rupee and the e-way bill request carries the same totals', () => {
    const inv = invoice('r', { lines: [{ ...newLine(), description: 'Bolt', hsn: '7318', quantity: '3', unitPricePaise: 3_333, taxablePaise: lineTaxable('3', 3_333), taxRate: 18 }] });
    const totals = invoiceTotals(inv);
    expect(totals.total % 100).toBe(0);
    expect(totals.total - totals.exact).toBe(totals.roundOff);
    expect(toEwbInput(inv).totals).toEqual({ taxable: totals.taxable, tax: totals.tax, total: totals.total });
  });
  it('a new invoice starts from the selected GSTIN with the next number of its series', () => {
    const draft = draftForBusiness(business, '24AAACS1234A1Z8', [invoice('x', { invoiceNumber: 'SI-007', invoiceDate: '2026-05-01' })], undefined, [], '2026-05-20');
    expect(draft).toMatchObject({ sellerName: 'ABC Traders', sellerGstin: '24AAACS1234A1Z8', invoiceNumber: 'SI-008', unsaved: true, status: 'draft' });
  });

  const app = path.resolve('C:/Users/HP/ewb-generator-app/artifacts/ewb-vendor-app/lib');
  const copies: [string, string][] = [['domain.ts', 'domain.ts'], ['code128.ts', 'code128.ts'], ['ewb-status.ts', 'ewb-status.ts'], ['ewb-sheet.ts', 'ewb-sheet.ts'], ['reports.ts', 'reports.ts'], ['ledger.ts', 'ledger.ts']];
  const strip = (text: string) => text.replace(/\r/g, '').split('\n').filter((line) => !line.startsWith('// Copied from') && !/^import /.test(line)).join('\n').trim();
  it.skipIf(!existsSync(app))('the copied files are unchanged from the app (when the app repo is on this machine)', () => {
    for (const [mine, theirs] of copies) {
      expect(strip(readFileSync(path.join(__dirname, 'shared', mine), 'utf8')), mine).toBe(strip(readFileSync(path.join(app, theirs), 'utf8')));
    }
  });
});

describe('documents', () => {
  it('builds the app\'s printable invoice and e-way bill with a safe file name', () => {
    const inv = invoice('inv_9', { invoiceNumber: 'FY26-27/305', lines: [{ ...newLine(), description: 'Brass <Set>', hsn: '7412', quantity: '2', unitPricePaise: 50_000, taxablePaise: 100_000, taxRate: 18 }] });
    const html = invoiceHtml(inv);
    expect(html).toContain('Brass &lt;Set&gt;');
    expect(html).not.toMatch(/Emblem|Government of India|Ministry of Finance/);
    expect(invoicePdfLabel(inv)).toBe('Tax Invoice-FY26-27/305');
    expect(pdfFileName(invoicePdfLabel(inv))).toBe('Tax Invoice-FY26-27-305.pdf');
    const bill = ewbHtml(ewb(), false, inv);
    expect(bill).toContain('3812 3456 7890');
    expect(bill).not.toMatch(/Government of India|Ministry of Finance/);
  });
  it('takes validity from the server record', () => {
    const sheet = ewbSheet(ewb());
    expect(sheet.header.find(([label]) => label === 'Valid Until:')?.[1]).toBe('06/12/2026');
  });
});

describe('sharing and bill actions', () => {
  it('shares a text summary with the number on WhatsApp', () => {
    const text = ewbShareText(ewb());
    expect(text).toContain('E-way bill 381234567890');
    expect(whatsappUrl(text)).toMatch(/^https:\/\/wa\.me\/\?text=E-way%20bill%20381234567890/);
    expect(invoiceShareText(invoice('inv_1', { invoiceNumber: 'SI-001' }))).toContain('Tax invoice SI-001');
  });
  it('uses the app\'s windows for cancel (24 h), extend (±8 h of expiry) and Part-B', () => {
    const bill = ewb();
    const generated = Date.parse(bill.generatedAt);
    expect(ewbActionWindows(bill, generated + 3_600_000)).toMatchObject({ canCancel: true, canExtend: false, canUpdateVehicle: true });
    expect(ewbActionWindows(bill, generated + 25 * 3_600_000).canCancel).toBe(false);
    expect(ewbActionWindows(bill, Date.parse(bill.validUntil) - 3_600_000).canExtend).toBe(true);
    expect(ewbActionWindows(ewb({ status: 'cancelled' }), generated + 1000)).toMatchObject({ canCancel: false, canExtend: false, canUpdateVehicle: false });
    expect(ewbActionWindows(ewb({ status: 'part_b_pending' }), generated + 1000)).toMatchObject({ waitingPartB: true, canExtend: false, canUpdateVehicle: true });
  });
  it('checks credits against the balance', () => {
    expect(creditCheck(5, 110)).toEqual({ known: true, enough: true, after: 105 });
    expect(creditCheck(5, 3)).toMatchObject({ enough: false });
    expect(creditCheck(null, 3)).toMatchObject({ known: false, enough: true });
  });
});

describe('UPI', () => {
  it('builds the upi:// link with the amount (credits × price) and a scannable QR', () => {
    const link = upiLink({ id: 'pay@bank', name: 'E-Way Easy' }, 100, 100 * 100);
    expect(link).toBe('upi://pay?pa=pay%40bank&pn=E-Way%20Easy&am=100.00&cu=INR&tn=E-Way%20Easy%20100%20credits');
    const qr = upiQr(link);
    expect(qr.total).toBeGreaterThan(20);
    expect(qr.d.length).toBeGreaterThan(100);
  });
});

describe('reports', () => {
  const rows = [
    invoice('a', { invoiceDate: '2026-04-10', lines: [{ ...newLine(), description: 'A', hsn: '9405', quantity: '1', taxablePaise: 100_000, taxRate: 18 }] }),
    invoice('b', { invoiceDate: '2026-06-02', buyerName: 'Other Co', buyerGstin: '27AABCP2222C1Z2', lines: [{ ...newLine(), description: 'B', hsn: '9405', quantity: '1', taxablePaise: 50_000, taxRate: 18 }] }),
    invoice('c', { invoiceDate: '2026-06-20', documentType: 'Credit note', lines: [{ ...newLine(), description: 'C', hsn: '9405', quantity: '1', taxablePaise: 10_000, taxRate: 18 }] }),
  ];
  it('groups sales by party with credit notes subtracted (the app\'s summary rules)', () => {
    const parties = partyWise(rows);
    expect(parties[0]).toMatchObject({ name: 'XYZ Enterprises', count: 2, taxable: 90_000 });
    expect(parties.reduce((sum, party) => sum + party.total, 0)).toBe(salesSummary(rows).total);
  });
  it('lists every month of the period, empty ones as 0', () => {
    const months = monthWise(rows, [ewb({ generatedAt: '2026-06-03T05:00:00.000Z' })], '2026-04-01', '2026-07-31');
    expect(months.map((month) => month.month)).toEqual(['2026-04', '2026-05', '2026-06', '2026-07']);
    expect(months[1]).toMatchObject({ count: 0, total: 0 });
    expect(months[2]).toMatchObject({ count: 2, ewbs: 1 });
  });
  it('offers the financial years from the first invoice and writes CSV', () => {
    expect(financialYearOptions([{ invoiceDate: '2025-02-01' }], '2026-12-06').map((year) => year.label)).toEqual(['FY 2026-27', 'FY 2025-26', 'FY 2024-25']);
    const csv = salesCsv(rows);
    expect(csv.split('\r\n')).toHaveLength(4);
    expect(csv).toContain('-118.00');
    expect(ewbCsv([ewb()])).toContain('381234567890');
  });
});
