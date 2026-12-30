// Which document should a seller issue? Used by the picker on /invoice-format-excel.
// CGST Act s.31 (tax invoice, bill of supply), CGST Rules 46, 46A, 49 and 55 (delivery challan).
export type Registration = 'regular' | 'composition' | 'none';
export type Activity = 'sell' | 'exempt' | 'price' | 'advance' | 'move';
export type DocumentId = 'gst' | 'simple' | 'supply' | 'proforma' | 'quotation' | 'challan';

export const REGISTRATIONS: { id: Registration; label: string }[] = [
  { id: 'regular', label: 'Yes, regular GST' },
  { id: 'composition', label: 'Yes, composition scheme' },
  { id: 'none', label: 'No, not registered' },
];

export const ACTIVITIES: { id: Activity; label: string }[] = [
  { id: 'sell', label: 'Billing a taxable sale' },
  { id: 'exempt', label: 'Billing exempt goods or services' },
  { id: 'price', label: 'Giving a price before the order' },
  { id: 'advance', label: 'Asking for an advance' },
  { id: 'move', label: 'Sending goods without a sale' },
];

export interface DocumentChoice {
  id: DocumentId;
  reason: string;
  note?: string;
}

export function chooseDocument(registration: Registration, activity: Activity): DocumentChoice {
  if (activity === 'price') {
    return {
      id: 'quotation',
      reason: 'A quotation is an offer. It fixes the price, the terms and the date until which they hold.',
      note: registration === 'none' ? 'Leave the GSTIN and GST % cells empty, because you cannot charge GST.' : undefined,
    };
  }
  if (activity === 'advance') {
    return {
      id: 'proforma',
      reason: 'A proforma invoice shows the buyer what the final bill will be, so they can pay the advance. It is not a tax invoice.',
      note: registration === 'regular'
        ? 'Give a receipt voucher when the advance arrives, and the tax invoice at the time of supply.'
        : 'Leave the GST % column empty, because you cannot charge GST.',
    };
  }
  if (activity === 'move') {
    return {
      id: 'challan',
      reason: 'Goods sent for job work, an exhibition or your own use move on a delivery challan, because there is no sale to invoice.',
      note: registration === 'none' ? 'Leave the GSTIN cell empty. The challan then works as your own record of the goods sent.' : 'Check whether this movement also needs an e-way bill before the vehicle leaves.',
    };
  }
  if (registration === 'none') {
    return { id: 'simple', reason: 'You are not registered, so you cannot charge GST or show it. A simple bill is the right document.' };
  }
  if (registration === 'composition') {
    return { id: 'supply', reason: 'A composition dealer cannot collect tax, so the document is a bill of supply with the composition line at the top.' };
  }
  if (activity === 'exempt') {
    return {
      id: 'supply',
      reason: 'No tax is charged on exempt goods or services, so a registered seller issues a bill of supply.',
      note: 'Clear the composition line in cell A2. It is only for composition dealers.',
    };
  }
  return {
    id: 'gst',
    reason: 'A registered seller charging tax issues a GST tax invoice, with HSN codes, place of supply and the tax amounts.',
    note: 'If e-invoicing applies to you, a B2B invoice also needs an IRN from the official system.',
  };
}
