'use client';
import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { isPurchase, withInvoiceStyle, type Invoice } from '../shared/domain';
import { invoiceBrand, invoiceHtml, previewHtml } from '../shared/documents';
import { useStore } from '../store';

/**
 * An invoice as it prints: the PDF's own page (shared/documents invoiceHtml, the same as in the app) in the layout,
 * colour, logo and signature of the business, scaled to the width there is. While the invoice is typed the page is
 * changed in place, so it neither flashes nor jumps. The frame runs no scripts.
 */
export function InvoicePaper({ invoice, className = '' }: { invoice: Invoice; className?: string }) {
  const { business } = useStore();
  const shown = useDeferredValue(invoice);
  const html = useMemo(() => previewHtml(invoiceHtml(withInvoiceStyle(shown, business), isPurchase(shown) ? {} : invoiceBrand(business, shown.sellerGstin))), [shown, business]);
  const sheet = Number(/name="viewport" content="width=(\d+)"/.exec(html)?.[1] ?? 840);

  const box = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [first] = useState(html);
  const [loaded, setLoaded] = useState(false);
  const [width, setWidth] = useState(0);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    if (!box.current) return;
    const watch = new ResizeObserver(([entry]) => setWidth(entry!.contentRect.width));
    watch.observe(box.current);
    return () => watch.disconnect();
  }, []);

  // The page's own height: it changes with the lines, and when the logo has loaded.
  useEffect(() => {
    const page = frame.current?.contentDocument?.documentElement;
    if (!loaded || !page) return;
    const measure = () => setHeight(Math.ceil(page.getBoundingClientRect().height));
    const watch = new ResizeObserver(measure);
    watch.observe(page);
    measure();
    return () => watch.disconnect();
  }, [loaded]);

  useEffect(() => {
    const page = frame.current?.contentDocument;
    if (!loaded || !page) return;
    const next = new DOMParser().parseFromString(html, 'text/html');
    if (page.head.innerHTML !== next.head.innerHTML) page.head.innerHTML = next.head.innerHTML;
    if (page.body.innerHTML !== next.body.innerHTML) page.body.innerHTML = next.body.innerHTML;
  }, [html, loaded]);

  const scale = width ? Math.min(1, width / sheet) : 0;
  return (
    <div ref={box} className={`keep-light overflow-hidden bg-[#dfe3dc] ${className}`} style={{ height: scale && height ? Math.ceil(height * scale) : 360 }}>
      <iframe ref={frame} title={`Invoice ${invoice.invoiceNumber || 'preview'}`} srcDoc={first} sandbox="allow-same-origin" scrolling="no" onLoad={() => setLoaded(true)}
        className="block origin-top-left border-0" style={{ width: sheet, height: height || 1120, transform: `scale(${scale || 1})`, marginLeft: scale === 1 ? (width - sheet) / 2 : 0, visibility: scale ? 'visible' : 'hidden' }} />
    </div>
  );
}
