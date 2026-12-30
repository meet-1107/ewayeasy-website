// How many sheets a document takes. The preview measures its blocks (rows, boxes, paragraphs) and this works out
// where the pages end, with the same rules as the PDF: a row or box never splits, and the table heading is repeated.
import type { PaperDims } from './render';

const PX_PER_MM = 96 / 25.4;
/** The PDF keeps this much more space at the bottom for its page number, in points (see pdf/PdfDocument.tsx). */
export const FOOTER_PT = 6;

/** Height available for the document on one sheet, in CSS pixels. */
export function pageInnerPx(p: PaperDims): number {
  return (p.heightMm - 2 * p.marginMm) * PX_PER_MM - FOOTER_PT * (96 / 72);
}

export interface PageBlock {
  /** Distance from the top of the document's content, in px. */
  top: number;
  bottom: number;
  /** Long text that may split between two lines. */
  splits?: boolean;
  /** Height of the table heading that is repeated when this row starts a new page. */
  repeat?: number;
}

export interface PageCount {
  pages: number;
  /** Distance from the top of the content to the end of each full page, in px. */
  breaks: number[];
}

/** Lays the blocks on pages of `inner` px. A few pixels over are ignored: the PDF's text is a hair tighter. */
export function countPages(blocks: PageBlock[], inner: number, slack = 3): PageCount {
  const breaks: number[] = [];
  if (!(inner > 0)) return { pages: 1, breaks };
  let start = 0; // content position at the top of the current page
  let room = inner; // height the current page has for new content
  for (const b of [...blocks].sort((x, y) => x.top - y.top)) {
    let guard = 0;
    while (b.bottom - start > room + slack && guard++ < 500) {
      const whole = !b.splits && b.bottom - b.top <= inner - (b.repeat ?? 0);
      if (whole && b.top > start) {
        start = b.top;
        room = inner - (b.repeat ?? 0);
      } else {
        start += room;
        room = inner;
      }
      breaks.push(start);
    }
  }
  return { pages: breaks.length + 1, breaks };
}

/** Pages in a finished PDF file, read from its page objects. */
export function pdfPageCount(pdf: string): number {
  return (pdf.match(/\/Type\s*\/Page(?![s\w])/g) ?? []).length;
}
