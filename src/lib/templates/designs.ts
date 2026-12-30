// The ready-made invoice designs: a layout with a colour and a font that suit each other. They change only
// `branding`, so everything typed on the document stays. The thumbnails in public/images/invoice-designs are the
// first page of the real PDF with sample data (see DESIGN_IMAGE).
import type { Branding } from './model';

export type DesignId = 'classic' | 'modern' | 'compact' | 'trade' | 'letterhead' | 'service' | 'wholesale' | 'bold';

export interface InvoiceDesign extends Pick<Branding, 'layout' | 'accent' | 'font'> {
  id: DesignId;
  label: string;
  /** What it is good for, read out with the name. */
  hint: string;
}

export const INVOICE_DESIGNS: InvoiceDesign[] = [
  { id: 'classic', label: 'Classic', hint: 'Clean, for any business', layout: 'classic', accent: '#174F39', font: 'sans' },
  { id: 'trade', label: 'Trade', hint: 'Fully boxed bill for goods', layout: 'ruled', accent: '#1F3A5F', font: 'sans' },
  { id: 'modern', label: 'Modern', hint: 'Colour band on top', layout: 'modern', accent: '#0F766E', font: 'sans' },
  { id: 'letterhead', label: 'Letterhead', hint: 'Name and logo in the centre', layout: 'letterhead', accent: '#7A2E2E', font: 'serif' },
  { id: 'compact', label: 'Compact', hint: 'Fits more items on a page', layout: 'compact', accent: '#111827', font: 'sans' },
  { id: 'service', label: 'Service', hint: 'Light and open, for services', layout: 'letterhead', accent: '#5B3A87', font: 'sans' },
  { id: 'wholesale', label: 'Wholesale', hint: 'Black and white boxed bill', layout: 'ruled', accent: '#111827', font: 'serif' },
  { id: 'bold', label: 'Bold', hint: 'Strong colour that stands out', layout: 'modern', accent: '#B45309', font: 'serif' },
];

/** Size of every thumbnail file in pixels (A4 shape). */
export const DESIGN_IMAGE_SIZE = { width: 280, height: 396 };

/** Thumbnail of a design: the tax invoice, or the simple bill without tax columns. */
export function designImage(id: DesignId, gst: boolean): string {
  return `/images/invoice-designs/${id}${gst ? '' : '-bill'}.webp`;
}

/** The design a document uses now, or null when the user mixed their own. */
export function designOf(b: Pick<Branding, 'layout' | 'accent' | 'font'>): DesignId | null {
  return INVOICE_DESIGNS.find((d) => d.layout === b.layout && d.font === b.font && d.accent.toLowerCase() === b.accent.toLowerCase())?.id ?? null;
}
