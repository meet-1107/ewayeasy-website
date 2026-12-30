import { describe, expect, it } from 'vitest';
import { computeDocument } from './calc';
import { emptyLine } from './model';
import { PRESETS, SAMPLE_DATE } from './presets';
import { qrMatrix, qrShape } from './qr';
import { buildView } from './render';
import { canPrintUpiQr, isUpiId, upiLink, upiPayment } from './upi';

describe('UPI payment link', () => {
  it('has the fields in the usual order, with rupees and encoded values', () => {
    expect(upiLink({ pa: 'ganesh.polymers@upi', pn: 'Shree Ganesh & Sons', amount: 1234550, tn: 'SGP/26-27/0147' }))
      .toBe('upi://pay?pa=ganesh.polymers@upi&pn=Shree%20Ganesh%20%26%20Sons&am=12345.50&cu=INR&tn=SGP%2F26-27%2F0147');
  });
  it('leaves out the amount and the number when there are none', () => {
    expect(upiLink({ pa: 'a.b@okbank', pn: 'A B', amount: null, tn: ' ' })).toBe('upi://pay?pa=a.b@okbank&pn=A%20B&cu=INR');
    expect(upiLink({ pa: 'a.b@okbank', pn: '', amount: 0, tn: '1' })).toBe('upi://pay?pa=a.b@okbank&pn=a.b%40okbank&cu=INR&tn=1');
    expect(upiLink({ pa: 'a.b@okbank', pn: 'A', amount: 5, tn: '' })).toContain('am=0.05');
  });
  it('cuts a very long or Hindi name at a whole character, so the code stays easy to scan', () => {
    const link = upiLink({ pa: 'x1@upi', pn: 'श्री गणेश पॉलिमर्स एंड इरिगेशन सिस्टम्स प्राइवेट लिमिटेड', amount: 100, tn: 'INV/26-27/0001' });
    const pn = new URLSearchParams(link.split('?')[1]).get('pn')!;
    expect('श्री गणेश पॉलिमर्स एंड इरिगेशन सिस्टम्स प्राइवेट लिमिटेड'.startsWith(pn)).toBe(true);
    expect(pn).not.toContain('\uFFFD');
    expect(qrMatrix(link).length).toBeLessThanOrEqual(57);
  });
  it('knows a UPI ID', () => {
    for (const ok of ['name@upi', '98250-00000@ybl', 'shop.name_1@okhdfcbank', ' name@upi ']) expect(isUpiId(ok), ok).toBe(true);
    for (const bad of ['', 'name', 'name@', '@upi', 'na me@upi', 'name@bank.com', 'a@upi', 'name@1bank']) expect(isUpiId(bad), bad).toBe(false);
  });
});

describe('when the code is printed', () => {
  const doc = () => {
    const d = PRESETS['simple-sales-invoice'].empty(SAMPLE_DATE);
    d.seller.name = 'Nilgiri Handloom Studio';
    d.meta.number = 'INV/26-27/0001';
    d.items = [emptyLine({ description: 'Table runner', qty: '2', unitPrice: '780.25' })];
    d.bank.upi = 'nilgiri@upi';
    d.sections.bank = true;
    return d;
  };
  it('on by default for a sales invoice, with the total', () => {
    const d = doc();
    const v = buildView(d);
    expect(v.upi!.link).toBe('upi://pay?pa=nilgiri@upi&pn=Nilgiri%20Handloom%20Studio&am=1560.50&cu=INR&tn=INV%2F26-27%2F0001');
    expect(v.upi!.amount).toBe('₹1,560.50');
    expect(v.bankRows.some(([k]) => k === 'UPI ID')).toBe(false);
    d.bank.accountName = 'N. Handloom';
    expect(upiPayment(d, 100)!.pn).toBe('N. Handloom');
  });
  it('without the amount when that is switched off or the total is zero', () => {
    const d = doc();
    d.bank.upiQrAmount = false;
    expect(buildView(d).upi!.link).not.toContain('am=');
    expect(buildView(d).upi!.amount).toBeNull();
    d.bank.upiQrAmount = true;
    d.items = [emptyLine()];
    expect(computeDocument(d).total).toBe(0);
    expect(buildView(d).upi!.link).not.toContain('am=');
  });
  it('not for a wrong ID, another currency, a hidden bank section or when switched off', () => {
    const wrong = doc(); wrong.bank.upi = 'nilgiri';
    const usd = doc(); usd.meta.currency = 'USD';
    const hidden = doc(); hidden.sections.bank = false;
    const off = doc(); off.bank.upiQr = false;
    for (const d of [wrong, usd, hidden, off]) expect(buildView(d).upi).toBeNull();
    expect(canPrintUpiQr(usd)).toBe(false);
    expect(buildView(off).bankRows).toContainEqual(['UPI ID', 'nilgiri@upi']);
  });
  it('a long ID is cut into lines without losing a character', () => {
    const d = doc();
    d.bank.upi = 'paytmqr2810050501011abcdefghijklm@paytm';
    expect(buildView(d).upi!.idLines.join('')).toBe(d.bank.upi);
    expect(Math.max(...buildView(d).upi!.idLines.map((l) => l.length))).toBeLessThanOrEqual(24);
  });
  it('the drawing has a quiet zone of four modules', () => {
    const s = qrShape('upi://pay?pa=a.b@upi');
    expect(s.size).toBe(qrMatrix('upi://pay?pa=a.b@upi').length + 8);
    expect(s.d.startsWith('M4 4h7')).toBe(true);
  });
});
