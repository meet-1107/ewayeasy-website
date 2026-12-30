// The two boxed / centred layouts and the eight ready-made designs, in both renderers.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { renderToBuffer } from '@react-pdf/renderer';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import DocumentPreview from '@/components/templates/DocumentPreview';
import { buildPdfElement } from '@/components/templates/pdf/PdfDocument';
import { registerPdfFonts } from '@/components/templates/pdf/fonts';
import { thermalHtml } from '@/components/templates/thermal';
import { computeDocument } from './calc';
import { DESIGN_IMAGE_SIZE, designImage, designOf, INVOICE_DESIGNS } from './designs';
import { TEMPLATE_IDS } from './ids';
import { emptyLine, LAYOUTS, normaliseDocument, type DocumentData } from './model';
import { pdfPageCount } from './pages';
import { PRESETS, SAMPLE_DATE } from './presets';
import { QUIET_ZONE, qrMatrix, qrShape } from './qr';
import { buildView } from './render';

registerPdfFonts(path.resolve(__dirname, '../../../public/fonts'));
// Set PDF_DUMP_DIR to keep the generated files for manual inspection.
const DUMP = process.env.PDF_DUMP_DIR;

async function pdf(d: DocumentData, name: string) {
  const buf = await renderToBuffer(buildPdfElement(d));
  if (DUMP) fs.writeFileSync(path.join(DUMP, `${name}.pdf`), buf);
  expect(buf.subarray(0, 5).toString('latin1')).toBe('%PDF-');
  return { buf, pages: pdfPageCount(buf.toString('latin1')) };
}
const html = (d: DocumentData, drawQr?: typeof qrShape) => renderToStaticMarkup(createElement(DocumentPreview, { data: d, drawQr }));

function make(gst: boolean, design: (typeof INVOICE_DESIGNS)[number], items: number, long: boolean): DocumentData {
  const d = PRESETS[gst ? 'gst-tax-invoice' : 'simple-sales-invoice'].sample(SAMPLE_DATE);
  d.branding = { ...d.branding, layout: design.layout, accent: design.accent, font: design.font };
  const name = 'Chlorinated polyvinyl chloride pressure pipe with solvent weld socket end ';
  d.items = Array.from({ length: items }, (_, i) => emptyLine({
    description: long ? `${name.repeat(3)}${i + 1} ${'X'.repeat(60)}` : `Pipe fitting ${i + 1}`,
    details: long ? 'Brand: Sample · Size: 110 mm · Colour: Grey · Length: 6 m · Pressure class: 10 kg' : '',
    code: '3917', qty: '12', unit: 'PCS', unitPrice: '640', discountPct: i % 3 ? '' : '5', taxRatePct: gst ? '18' : '',
  }));
  if (long) {
    d.seller.name = 'Shree Ganesh Polymers and Irrigation Systems Manufacturing Company Private Limited';
    d.buyer.name = 'Kaveri Agro Traders and General Merchants Co-operative Marketing Society Limited';
    d.buyer.address = 'Gala no. 45, second floor, Market Yard, Gultekdi, behind the old weighbridge, Pune, Maharashtra 411037';
  }
  return d;
}

describe('invoice designs', () => {
  it('are eight different looks, each with its two thumbnails', () => {
    expect(INVOICE_DESIGNS).toHaveLength(8);
    expect(new Set(INVOICE_DESIGNS.map((d) => d.id)).size).toBe(8);
    expect(new Set(INVOICE_DESIGNS.map((d) => `${d.layout}|${d.accent}|${d.font}`)).size).toBe(8);
    expect(new Set(INVOICE_DESIGNS.map((d) => d.layout))).toEqual(new Set(LAYOUTS));
    for (const d of INVOICE_DESIGNS) {
      expect(designOf({ ...d, accent: d.accent.toLowerCase() })).toBe(d.id);
      for (const gst of [true, false]) {
        const file = path.resolve(__dirname, '../../../public', designImage(d.id, gst).slice(1));
        expect(fs.existsSync(file), file).toBe(true);
        expect(fs.statSync(file).size).toBeLessThan(16 * 1024);
      }
    }
    expect(DESIGN_IMAGE_SIZE.width / DESIGN_IMAGE_SIZE.height).toBeCloseTo(210 / 297, 2);
    expect(designOf({ layout: 'classic', accent: '#123456', font: 'sans' })).toBeNull();
  });

  for (const design of INVOICE_DESIGNS) {
    it(`${design.id}: PDF and preview with and without GST, 1 and 30 items, long names`, async () => {
      for (const gst of [true, false]) {
        const tag = `${design.id}-${gst ? 'gst' : 'bill'}`;
        const one = await pdf(make(gst, design, 1, false), `${tag}-1`);
        expect(one.pages, `${tag} with 1 item`).toBe(1);
        const many = await pdf(make(gst, design, 30, false), `${tag}-30`);
        expect(many.pages, `${tag} with 30 items`).toBeLessThanOrEqual(2);
        const long = await pdf(make(gst, design, 30, true), `${tag}-30-long`);
        expect(long.pages).toBeGreaterThan(many.pages);
        const markup = html(make(gst, design, 2, true));
        expect(markup).toContain('Colour: Grey');
        expect(markup).toContain(gst ? 'TAX INVOICE' : 'INVOICE');
      }
    }, 120000);
  }

  it('the new layouts print every template sample on one A4 page with the same content', async () => {
    for (const id of TEMPLATE_IDS) {
      for (const layout of ['ruled', 'letterhead'] as const) {
        const d = PRESETS[id].sample(SAMPLE_DATE);
        d.branding.layout = layout;
        const r = await pdf(d, `${id}-${layout}`);
        expect(r.pages, `${id} ${layout}`).toBe(1);
        const markup = html(d);
        for (const it of d.items) expect(markup).toContain(it.description.replace('&', '&amp;'));
        for (const row of buildView(d).totalsRows) expect(markup).toContain(row.value);
      }
    }
  }, 120000);
});

/* ---------------- UPI QR code ---------------- */

/** Reads the module matrix back from a path of bars "M<x> <y>h<w>v1h-<w>z". */
function matrixOf(d: string, size: number): boolean[][] {
  const m = Array.from({ length: size }, () => Array<boolean>(size).fill(false));
  for (const [, x, y, w] of d.matchAll(/M(\d+) (\d+)h(\d+)v1h-\d+z/g)) for (let i = 0; i < Number(w); i++) m[Number(y)][Number(x) + i] = true;
  return m;
}
/** The same from a PDF: bars are drawn as "x y m, x+w y l, x+w y+1 l, x y+1 l" in module units. */
function matrixInPdf(buf: Buffer, size: number): boolean[][] {
  const m = Array.from({ length: size }, () => Array<boolean>(size).fill(false));
  const raw = buf.toString('latin1');
  for (const s of raw.matchAll(/stream\r?\n/g)) {
    const from = s.index + s[0].length;
    let text = '';
    try { text = zlib.inflateSync(buf.subarray(from, raw.indexOf('endstream', from))).toString('latin1'); } catch { continue; }
    for (const [, x, y, x2, y2, y3] of text.matchAll(/(\d+) (\d+) m\s+(\d+) (\d+) l\s+\3 (\d+) l\s+\1 \5 l\s+h/g)) {
      if (y !== y2 || Number(y3) !== Number(y) + 1) continue; // the white square behind the code is taller
      for (let i = Number(x); i < Number(x2); i++) if (m[Number(y)]) m[Number(y)][i] = true;
    }
  }
  return m;
}

describe('UPI QR code on the document', () => {
  const doc = () => {
    const d = PRESETS['gst-tax-invoice'].sample(SAMPLE_DATE);
    d.bank.upi = 'ganesh.polymers@upi';
    return d;
  };
  it('draws the same modules in the preview, the PDF and the receipt', async () => {
    const d = doc();
    const upi = buildView(d).upi!;
    const want = qrMatrix(upi.link);
    const shape = qrShape(upi.link);
    const size = want.length + 2 * QUIET_ZONE;
    expect(shape.size).toBe(size);
    const framed = Array.from({ length: size }, (_, y) => Array.from({ length: size }, (_, x) => want[y - QUIET_ZONE]?.[x - QUIET_ZONE] ?? false));
    const inHtml = html(d, qrShape).match(/<path d="([^"]+)"[^>]*data-qr/)![1];
    expect(matrixOf(inHtml, size)).toEqual(framed);
    const inReceipt = thermalHtml(d, computeDocument(d), 80, shape).match(/<path d="([^"]+)"/)![1];
    expect(matrixOf(inReceipt, size)).toEqual(framed);
    const { buf } = await pdf(d, 'upi-classic');
    expect(matrixInPdf(buf, size)).toEqual(framed);
  }, 60000);
  it('keeps the space while the code is loading and prints the ID and amount as text', () => {
    const d = doc();
    const markup = html(d);
    expect(markup).not.toContain('data-qr');
    expect(markup).toContain('Scan to pay by UPI');
    expect(markup).toContain('ganesh.polymers@upi');
    expect(markup).toContain('width:27mm;height:27mm');
    expect(markup).not.toContain('UPI ID: ');
  });
  it('fits on one page in every design', async () => {
    for (const design of INVOICE_DESIGNS) {
      const d = doc();
      d.branding = { ...d.branding, layout: design.layout, accent: design.accent, font: design.font };
      expect((await pdf(d, `upi-${design.id}`)).pages, design.id).toBe(1);
    }
  }, 120000);
});

describe('stored documents', () => {
  const base = () => PRESETS['gst-tax-invoice'].empty(SAMPLE_DATE);
  it('keeps data saved before the new layouts and the QR code', () => {
    const old = JSON.parse(JSON.stringify(PRESETS['gst-tax-invoice'].sample(SAMPLE_DATE)));
    delete old.bank.upiQr;
    delete old.bank.upiQrAmount;
    old.branding.layout = 'compact';
    const d = normaliseDocument(old, base())!;
    expect(d.branding.layout).toBe('compact');
    expect(d.items.map((i) => i.description)).toEqual(old.items.map((i: { description: string }) => i.description));
    expect(d.bank).toEqual({ ...old.bank, upiQr: true, upiQrAmount: true });
    expect(computeDocument(d).total).toBe(computeDocument(PRESETS['gst-tax-invoice'].sample(SAMPLE_DATE)).total);
  });
  it('accepts the new layout names and refuses unknown ones', () => {
    for (const layout of LAYOUTS) expect(normaliseDocument({ branding: { layout } }, base())!.branding.layout).toBe(layout);
    expect(normaliseDocument({ branding: { layout: 'fancy' } }, base())!.branding.layout).toBe('classic');
  });
  it('does not turn the QR code on for documents that are not sales invoices', () => {
    expect(normaliseDocument({ bank: { upi: 'a.b@upi' } }, PRESETS['export-commercial-invoice'].empty(SAMPLE_DATE))!.bank.upiQr).toBe(false);
    expect(normaliseDocument({ bank: { upi: 'a.b@upi', upiQr: false } }, base())!.bank.upiQr).toBe(false);
  });
});
