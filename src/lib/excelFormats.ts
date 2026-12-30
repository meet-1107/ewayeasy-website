// The free Excel formats of /invoice-format-excel. The files are made by scripts/make-excel-formats.mjs.
import type { DocumentId } from './invoiceDocument';

export interface ExcelFormat {
  id: DocumentId;
  /** Anchor of its section on the page. */
  anchor: string;
  file: string;
  name: string;
  who: string;
  points: string[];
  imageAlt: string;
  /** Size of the 1200 px preview. */
  width: number;
  height: number;
  online?: { href: string; label: string };
}

export const excelFile = (f: ExcelFormat, blank = false) => `/downloads/${f.file}${blank ? '-blank' : ''}.xlsx`;
export const excelImage = (f: ExcelFormat, width: 600 | 1200) => `/images/excel/${f.file}-${width}.webp`;

export const EXCEL_FORMATS: ExcelFormat[] = [
  {
    id: 'gst',
    anchor: 'gst-invoice',
    file: 'gst-invoice-format',
    name: 'GST tax invoice',
    who: 'Registered sellers who charge GST',
    points: ['CGST + SGST or IGST chosen from the state codes', 'HSN, discount and GST % on every line', 'Bill to, ship to, place of supply and reverse charge'],
    imageAlt: 'GST invoice format in Excel filled with sample data: seller and buyer GSTIN, HSN, taxable value, IGST and invoice total in words',
    width: 1200,
    height: 930,
    online: { href: '/invoice-generator', label: 'Make it online' },
  },
  {
    id: 'simple',
    anchor: 'non-gst-bill',
    file: 'bill-format-without-gst',
    name: 'Bill without GST',
    who: 'Sellers who are not registered under GST',
    points: ['No GSTIN, HSN or tax columns', '12 item rows with quantity and rate', 'Discount, other charges and a rounded total'],
    imageAlt: 'Simple bill format in Excel without GST, filled with sample data: shop name, items, quantity, rate, amount and total in words',
    width: 1200,
    height: 1453,
    online: { href: '/invoice-generator#without-gst', label: 'Make it online' },
  },
  {
    id: 'supply',
    anchor: 'bill-of-supply',
    file: 'bill-of-supply-format',
    name: 'Bill of supply',
    who: 'Composition dealers, and registered sellers of exempt goods',
    points: ['No tax column, because no GST may be charged', 'Composition line at the top, ready to keep or clear', 'HSN, discount, round-off and total in words'],
    imageAlt: 'Bill of supply format in Excel filled with sample data, with the composition taxable person line at the top and no tax columns',
    width: 1200,
    height: 1172,
  },
  {
    id: 'proforma',
    anchor: 'proforma-invoice',
    file: 'proforma-invoice-format',
    name: 'Proforma invoice',
    who: 'Anyone who wants an advance before the supply',
    points: ['Marked “This is not a tax invoice”', 'Valid-until date', 'Type the advance %, and the balance works itself out'],
    imageAlt: 'Proforma invoice format in Excel filled with sample data, showing the advance to pay now and the balance',
    width: 1200,
    height: 932,
  },
  {
    id: 'quotation',
    anchor: 'quotation',
    file: 'quotation-format-excel',
    name: 'Quotation',
    who: 'Anyone giving a price before the order',
    points: ['Valid-until date for the price', 'Delivery terms and payment terms', 'A line where the customer signs to accept'],
    imageAlt: 'Quotation format in Excel filled with sample data, with a valid-until date, terms and an acceptance line for the customer',
    width: 1200,
    height: 930,
    online: { href: '/tools/quotation-generator', label: 'Make it online' },
  },
  {
    id: 'challan',
    anchor: 'delivery-challan',
    file: 'delivery-challan-format',
    name: 'Delivery challan',
    who: 'Goods sent without a sale: job work, exhibition, own use',
    points: ['Reason for movement and copy marking from a list', 'Vehicle, transporter and e-way bill number', 'Tax only when the movement is a supply'],
    imageAlt: 'Delivery challan format in Excel filled with sample data for goods sent for job work, with vehicle and transporter details',
    width: 1200,
    height: 894,
    online: { href: '/tools/delivery-challan-generator', label: 'Make it online' },
  },
];

export const excelFormat = (id: DocumentId) => EXCEL_FORMATS.find((f) => f.id === id)!;
