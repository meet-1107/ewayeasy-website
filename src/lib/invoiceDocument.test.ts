import { describe, expect, it } from 'vitest';
import { ACTIVITIES, REGISTRATIONS, chooseDocument } from './invoiceDocument';

describe('chooseDocument', () => {
  it('never gives a tax invoice to a seller who cannot charge GST', () => {
    for (const r of REGISTRATIONS) for (const a of ACTIVITIES) {
      const d = chooseDocument(r.id, a.id);
      expect(d.reason.length).toBeGreaterThan(20);
      if (r.id !== 'regular') expect(d.id).not.toBe('gst');
      if (r.id === 'none') expect(d.id).not.toBe('supply');
    }
  });
  it('picks the document for the common cases', () => {
    expect(chooseDocument('regular', 'sell').id).toBe('gst');
    expect(chooseDocument('regular', 'exempt').id).toBe('supply');
    expect(chooseDocument('composition', 'sell').id).toBe('supply');
    expect(chooseDocument('none', 'sell').id).toBe('simple');
    expect(chooseDocument('none', 'price').id).toBe('quotation');
    expect(chooseDocument('regular', 'advance').id).toBe('proforma');
    expect(chooseDocument('composition', 'move').id).toBe('challan');
  });
});
