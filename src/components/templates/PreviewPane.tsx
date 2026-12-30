'use client';
/** @jsxRuntime automatic */
// On-screen preview at true paper width scaled to fit its pane, plus the print-only copy of the
// document that is mounted straight under <body> while the browser prints.
import { memo, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { DocumentData } from '@/lib/templates/model';
import { countPages, pageInnerPx, type PageBlock } from '@/lib/templates/pages';
import type { QrShape } from '@/lib/templates/qr';
import { paperDims } from '@/lib/templates/render';
import DocumentPreview from './DocumentPreview';

const PX_PER_MM = 96 / 25.4;
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export type DrawQr = (text: string) => QrShape;
let qrLib: DrawQr | null = null;
/** The QR drawing code, fetched the first time a document needs it (null until then). */
export function useDrawQr(needed: boolean): DrawQr | null {
  const [draw, setDraw] = useState<DrawQr | null>(() => qrLib);
  useEffect(() => {
    if (!needed || draw) return;
    let live = true;
    import('@/lib/templates/qr').then((m) => { qrLib = m.qrShape; if (live) setDraw(() => m.qrShape); }).catch(() => {});
    return () => { live = false; };
  }, [needed, draw]);
  return draw;
}

/** Blocks of the sheet in document pixels, from the top of its content (see data-block in previewParts). */
function readBlocks(sheet: HTMLElement, scale: number, marginPx: number): PageBlock[] {
  const origin = sheet.getBoundingClientRect().top;
  let repeat = 0;
  return [...sheet.querySelectorAll<HTMLElement>('[data-block]')].map((el) => {
    const r = el.getBoundingClientRect();
    const kind = el.dataset.block;
    if (kind === 'head') repeat = r.height / scale;
    return { top: (r.top - origin) / scale - marginPx, bottom: (r.bottom - origin) / scale - marginPx, splits: kind === 'split', repeat: kind === 'row' ? repeat : 0 };
  });
}

/**
 * The live preview. `full` shows it at 100% with sideways scrolling instead of fitting it to the pane.
 * `onPages` gets the number of pages this document takes on the chosen paper. While `paused` (hidden on a phone
 * behind the form) it is not drawn again, so typing there costs nothing here.
 */
interface ScaledPreviewProps {
  data: DocumentData;
  drawQr: DrawQr | null;
  full?: boolean;
  paused?: boolean;
  onPages: (pages: number) => void;
}
export const ScaledPreview = memo(function ScaledPreview({ data, drawQr, full = false, onPages }: ScaledPreviewProps) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  // Until it is measured in the browser the pane keeps the shape of one page, so nothing below it moves.
  const [box, setBox] = useState({ scale: 1, height: 0 });
  const [breaks, setBreaks] = useState<number[]>([]);
  const dims = paperDims(data.paper);
  const sheetW = dims.widthMm * PX_PER_MM;
  const marginPx = dims.marginMm * PX_PER_MM;
  const innerPx = pageInnerPx(dims);

  useIsoLayoutEffect(() => {
    const o = outer.current, i = inner.current;
    if (!o || !i) return;
    const measure = () => {
      if (!o.clientWidth) return; // hidden on a phone while the form shows
      const scale = full ? 1 : Math.min(1, o.clientWidth / sheetW) || 1;
      const height = Math.ceil(i.offsetHeight * scale);
      setBox((b) => (b.scale === scale && b.height === height ? b : { scale, height }));
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(o);
    ro.observe(i);
    return () => ro.disconnect();
  }, [sheetW, full]);

  // Pages are counted after the preview is on screen, so typing never waits for it.
  useEffect(() => {
    const i = inner.current;
    const sheet = i?.firstElementChild as HTMLElement | null | undefined;
    if (!i || !sheet || !sheet.getBoundingClientRect().width) return;
    const { pages, breaks: at } = countPages(readBlocks(sheet, sheet.getBoundingClientRect().width / sheetW, marginPx), innerPx);
    setBreaks((b) => (b.length === at.length && b.every((v, k) => Math.abs(v - at[k]) < 1) ? b : at));
    onPages(pages);
  }, [data, drawQr, box, sheetW, marginPx, innerPx, onPages]);

  return (
    <div ref={outer} className={`w-full rounded-xl border border-brand-900/10 bg-white shadow-card ${full ? 'overflow-x-auto' : 'overflow-hidden'}`}
      style={full ? undefined : box.height ? { height: box.height } : { aspectRatio: `${dims.widthMm} / ${dims.heightMm}` }}>
      <div ref={inner} className="relative" style={{ width: `${sheetW}px`, transform: full ? undefined : `scale(${box.scale})`, transformOrigin: 'top left', opacity: box.height ? undefined : 0 }}>
        <DocumentPreview data={data} drawQr={drawQr} mode="screen" />
        {breaks.map((y, i) => (
          <div key={i} aria-hidden className="pointer-events-none absolute inset-x-0 border-t-2 border-dashed border-amber-500/70" style={{ top: `${y + marginPx}px` }}>
            <span className="absolute right-2 top-0 bg-white/80 px-1 text-[11px] font-semibold text-amber-700">Page {i + 2}</span>
          </div>
        ))}
      </div>
    </div>
  );
}, (a, b) => b.paused || (a.data === b.data && a.drawQr === b.drawQr && a.full === b.full && a.paused === b.paused && a.onPages === b.onPages));

/** Print stylesheet for the chosen paper: only #ee-print-root is printed, at 1:1. */
export function printCss(data: DocumentData): string {
  const d = paperDims(data.paper);
  return `
@media screen { #ee-print-root { display: none !important; } }
@media print {
  @page { size: ${d.cssSize}; margin: ${d.marginMm}mm; }
  html, body { background: #fff !important; margin: 0 !important; padding: 0 !important; }
  body > *:not(#ee-print-root) { display: none !important; }
  #ee-print-root { display: block !important; width: 100%; }
  #ee-print-root tr, #ee-print-root img { break-inside: avoid; page-break-inside: avoid; }
  #ee-print-root thead { display: table-header-group; }
}`;
}

export function PrintPortal({ data, drawQr }: { data: DocumentData; drawQr: DrawQr | null }) {
  if (typeof document === 'undefined') return null;
  return createPortal(
    <div id="ee-print-root">
      <style>{printCss(data)}</style>
      <DocumentPreview data={data} drawQr={drawQr} mode="print" />
    </div>,
    document.body,
  );
}
