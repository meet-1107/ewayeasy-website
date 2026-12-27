import { nextNumberForSeller, sameDocumentType, today, uid, type EwbRecord, type Invoice } from './shared/domain';

/**
 * One document made from another, as the app's invoice screen does (app/invoice/[id].tsx): a delivery challan billed,
 * and a proforma invoice converted. Nothing is saved here: the editor opens with the result.
 */

/** What a delivery challan can be billed as. */
export const CHALLAN_BILLS = ['Tax invoice', 'Bill of supply'];

/**
 * A saved delivery challan billed: a new invoice with its party, goods and transport, numbered next in that series and
 * dated today. The challan stays. Its goods left the stock with the challan, so the invoice does not take them out again.
 */
export function billChallan(challan: Invoice, documentType: string, invoices: Invoice[], ewbs: EwbRecord[]): Invoice {
  const now = new Date().toISOString();
  const invoiceDate = today();
  // A bill of supply carries no GST.
  const noTax = sameDocumentType({ documentType }, 'Bill of supply');
  return {
    ...challan,
    id: uid('inv_'),
    documentType,
    invoiceNumber: nextNumberForSeller(invoices, challan.sellerGstin, ewbs, documentType, invoiceDate),
    invoiceDate,
    challanType: undefined,
    challanDesc: undefined,
    fromChallanId: challan.id,
    keepStock: undefined,
    lines: noTax ? challan.lines.map((line) => ({ ...line, taxRate: 0, rateWithTaxPaise: undefined })) : challan.lines,
    charges: noTax ? challan.charges?.map((charge) => ({ ...charge, taxRate: 0 })) : challan.charges,
    ewbId: undefined,
    ewbNumber: undefined,
    idempotencyKey: undefined,
    ewbRequired: undefined,
    einvoice: undefined,
    extraction: undefined,
    sourceFileName: undefined,
    newSeriesNumber: undefined,
    status: 'draft',
    unsaved: true,
    createdBy: undefined,
    updatedBy: undefined,
    createdAt: now,
    updatedAt: now,
    revisionHistory: [],
  };
}

/** A saved proforma invoice becomes the document chosen, with the next number of that series and today's date. */
export function convertProforma(proforma: Invoice, documentType: string, invoices: Invoice[], ewbs: EwbRecord[]): Invoice {
  const invoiceDate = today();
  const noTax = sameDocumentType({ documentType }, 'Bill of supply');
  return {
    ...proforma,
    documentType,
    invoiceDate,
    invoiceNumber: nextNumberForSeller(invoices.filter((other) => other.id !== proforma.id), proforma.sellerGstin, ewbs, documentType, invoiceDate),
    ewbRequired: undefined,
    newSeriesNumber: undefined,
    lines: noTax ? proforma.lines.map((line) => ({ ...line, taxRate: 0, rateWithTaxPaise: undefined })) : proforma.lines,
  };
}
