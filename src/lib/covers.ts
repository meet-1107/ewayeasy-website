// Thumbnail-style cover art for every article and guide (rendered by /cover/[slug], captured by
// scripts/capture-covers.mjs into public/images/covers/<slug>.jpg).
import type { ScreenName } from '@/components/AppScreens';

export type CoverVariant = 'person' | 'truck' | 'phone' | 'phones';

export interface CoverSpec {
  l1: string;
  l2: string;
  tag: string;
  variant: CoverVariant;
  screen?: ScreenName;
  /** Variant 'phone': the top of a PDF the app makes (public/images/product) instead of an app screen. */
  doc?: 'catalogue' | 'einvoice';
  flip?: boolean;
  ribbon?: 'red' | 'amber';
}

export const COVERS: Record<string, CoverSpec> = {
  // ---- Blog ----
  'who-is-responsible-for-generating-eway-bill': { l1: 'WHO MUST', l2: 'GENERATE?', tag: 'SELLER OR TRANSPORTER', variant: 'person', screen: 'review', flip: true },
  'eway-bill-limit-50000-threshold-exceptions': { l1: '₹50,000', l2: 'LIMIT', tag: '+ EXCEPTIONS', variant: 'phone', screen: 'invoice', ribbon: 'amber' },
  'eway-bill-part-a-and-part-b-explained': { l1: 'PART A', l2: 'VS PART B', tag: 'EXPLAINED', variant: 'phone', screen: 'review' },
  'how-to-update-vehicle-details-in-eway-bill': { l1: 'VEHICLE', l2: 'CHANGED?', tag: 'UPDATE PART B', variant: 'truck', ribbon: 'amber' },
  'what-to-do-when-eway-bill-expires': { l1: 'EXPIRED', l2: 'E-WAY BILL?', tag: 'DO THIS NOW', variant: 'person', screen: 'generated', flip: true },
  'delivery-challan-vs-tax-invoice': { l1: 'CHALLAN', l2: 'VS INVOICE', tag: 'WHEN TO USE WHICH', variant: 'phone', screen: 'invoice', ribbon: 'amber' },
  'how-to-calculate-gst-on-sales-invoice': { l1: 'GST', l2: 'CALCULATION', tag: 'WITH EXAMPLE', variant: 'phone', screen: 'invoice' },
  'hsn-codes-practical-guide': { l1: 'HSN CODE', l2: 'MADE EASY', tag: 'PRACTICAL GUIDE', variant: 'phone', screen: 'review', ribbon: 'amber' },
  'eway-bill-intrastate-movement-considerations': { l1: 'WITHIN', l2: 'YOUR STATE', tag: 'CHECK STATE LIMIT', variant: 'truck', ribbon: 'amber' },
  'eway-bill-rules-for-job-work': { l1: 'JOB WORK', l2: 'E-WAY BILL', tag: 'INTERSTATE = ALWAYS', variant: 'person', screen: 'review' },
  'eway-bill-returns-and-special-transactions': { l1: 'SALES', l2: 'RETURNS?', tag: 'SPECIAL CASES', variant: 'person', screen: 'invoice', flip: true },
  'eway-bill-for-skd-ckd-lots': { l1: 'SKD / CKD', l2: 'IN LOTS', tag: 'ONE INVOICE, MANY TRUCKS', variant: 'truck', ribbon: 'amber' },
  'eway-bill-number-14-digits-2027': { l1: '14-DIGIT', l2: 'E-WAY BILL NO.', tag: 'FROM 1 JAN 2027', variant: 'phone', screen: 'generated', ribbon: 'red' },
  'invoice-with-gst-vs-without-gst': { l1: 'WITH GST', l2: 'OR WITHOUT?', tag: 'TAX INVOICE VS BILL', variant: 'phone', screen: 'invoice', ribbon: 'amber' },
  'invoice-vs-bill-vs-receipt': { l1: 'INVOICE', l2: 'BILL · RECEIPT', tag: 'WHAT IS THE DIFFERENCE', variant: 'person', screen: 'invoice', flip: true },
  'how-to-make-gst-invoice-on-mobile': { l1: 'GST INVOICE', l2: 'ON MOBILE', tag: 'STEP BY STEP', variant: 'phones', ribbon: 'amber' },
  'einvoice-in-eway-easy-app': { l1: 'E-INVOICE', l2: 'IRN IN APP', tag: 'NEW · ANDROID APP', variant: 'phone', screen: 'invoice', ribbon: 'red' },
  'einvoice-vs-eway-bill': { l1: 'E-INVOICE', l2: 'VS E-WAY BILL', tag: 'WHEN YOU NEED BOTH', variant: 'truck', ribbon: 'amber' },
  'einvoice-vs-gst-invoice': { l1: 'E-INVOICE', l2: 'VS GST INVOICE', tag: 'SAME BILL + IRN · QR', variant: 'phone', doc: 'einvoice', ribbon: 'amber' },
  'einvoice-cancellation': { l1: 'CANCEL', l2: 'E-INVOICE', tag: '24-HOUR LIMIT', variant: 'person', screen: 'invoice' },
  'irn-and-einvoice-qr-code': { l1: 'IRN & QR', l2: 'VERIFY IT', tag: 'E-INVOICE EXPLAINED', variant: 'phone', doc: 'einvoice' },
  'how-to-make-product-catalogue-pdf': { l1: 'PRODUCT', l2: 'CATALOGUE', tag: 'WHOLESALE PDF', variant: 'phone', doc: 'catalogue', ribbon: 'amber' },
  'product-variants-sizes-and-prices': { l1: 'ONE PRODUCT', l2: 'MANY SIZES', tag: 'CODES · BRANDS · RATES', variant: 'phone', doc: 'catalogue' },
  'billing-software-vs-excel': { l1: 'SOFTWARE', l2: 'OR EXCEL?', tag: 'WHEN TO SWITCH', variant: 'phone', screen: 'invoice', ribbon: 'amber' },
  // ---- Guides ----
  'eway-bill-guide': { l1: 'E-WAY BILL', l2: 'MASTER GUIDE', tag: 'EVERYTHING IN ONE', variant: 'truck' },
  'eway-bill-generation': { l1: 'HOW TO', l2: 'GENERATE', tag: 'COMPLETE PROCESS', variant: 'phones' },
  'documents-required-for-eway-bill': { l1: 'DOCUMENTS', l2: '& DATA', tag: 'CHECKLIST', variant: 'person', screen: 'invoice', flip: true },
  'eway-bill-rules': { l1: 'RULE 138', l2: 'EXPLAINED', tag: 'E-WAY BILL RULES', variant: 'truck', ribbon: 'amber' },
  'eway-bill-validity': { l1: 'VALIDITY', l2: '& EXTENSION', tag: 'CALCULATE EXPIRY', variant: 'truck' },
  'eway-bill-distance-rules': { l1: 'PIN TO PIN', l2: 'DISTANCE', tag: '10% + 50 KM RULES', variant: 'phone', screen: 'review' },
  'eway-bill-cancellation': { l1: '24-HOUR', l2: 'CANCEL RULE', tag: "BEFORE IT'S LATE", variant: 'person', screen: 'generated' },
  'eway-bill-correction': { l1: 'WRONG', l2: 'DETAILS?', tag: 'WHAT YOU CAN FIX', variant: 'person', screen: 'review', flip: true },
  'bulk-eway-bill-generation': { l1: 'BULK', l2: 'GENERATION', tag: 'COMPLETE GUIDE', variant: 'truck', ribbon: 'amber' },
  'eway-bill-common-errors': { l1: 'ERRORS', l2: 'FIXED', tag: 'COMMON PROBLEMS', variant: 'person', screen: 'invoice' },
  'eway-bill-vs-sales-invoice': { l1: 'E-WAY BILL', l2: 'OR INVOICE?', tag: 'SALES INVOICE VS EWB', variant: 'phones' },
  'gst-invoice-rules': { l1: 'GST INVOICE', l2: 'RULES', tag: 'RULE 46 · MUST-HAVE FIELDS', variant: 'phone', screen: 'invoice' },
  'eway-bill-faq': { l1: '30 FAQs', l2: 'ANSWERED', tag: 'E-WAY BILL Q&A', variant: 'person', screen: 'review', ribbon: 'amber' },
  'consolidated-eway-bill': { l1: 'CONSOLIDATED', l2: 'E-WAY BILL', tag: 'ONE VEHICLE, MANY BILLS', variant: 'truck' },
  'eway-bill-login': { l1: 'E-WAY BILL', l2: 'LOGIN', tag: 'PORTAL · API · APP', variant: 'phone', screen: 'review', ribbon: 'amber' },
  'einvoice-guide': { l1: 'E-INVOICE', l2: 'UNDER GST', tag: 'IRN · QR · ₹5 CRORE TEST', variant: 'phone', screen: 'invoice' },
  'einvoice-api-login': { l1: 'E-INVOICE', l2: 'API LOGIN', tag: 'USUALLY NOTHING NEW', variant: 'person', screen: 'invoice', ribbon: 'amber' },
};

export const coverPath = (slug: string) => `/images/covers/${slug}.jpg`;
