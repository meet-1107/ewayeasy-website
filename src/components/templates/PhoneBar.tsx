'use client';
/** @jsxRuntime automatic */
// Slim bar at the bottom of a phone screen while the editor is in view: total, form or preview, and the PDF.
// It marks <html data-editor-bar>, which hides the site's own sticky bar (.sticky-cta), so there is never a second one.
import { useEffect, useState, type ReactNode, type RefObject } from 'react';

export default function PhoneBar({ editor, total, preview, onToggle, onDownload, busy, message }: {
  editor: RefObject<HTMLElement | null>;
  total: string;
  preview: boolean;
  onToggle: () => void;
  onDownload: () => void;
  busy: boolean;
  /** Short result of the last action, shown above the bar. */
  message: ReactNode;
}) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const el = editor.current;
    if (!el || typeof IntersectionObserver === 'undefined') { setShow(true); return; }
    const io = new IntersectionObserver(([e]) => setShow(e.isIntersecting), { rootMargin: '0px 0px -25% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [editor]);
  useEffect(() => {
    const root = document.documentElement;
    if (show) root.setAttribute('data-editor-bar', '');
    else root.removeAttribute('data-editor-bar');
    return () => root.removeAttribute('data-editor-bar');
  }, [show]);
  return (
    <>
      <style>{'@media (max-width: 1023px) { html[data-editor-bar] .sticky-cta { display: none !important; } }'}</style>
      {show && (
        <div className="no-print fixed inset-x-0 bottom-0 z-40 max-w-[100vw] lg:hidden" role="region" aria-label="Invoice total and actions">
          {message && <div className="mx-3 mb-2 rounded-2xl bg-brand-950 px-4 py-2.5 text-sm font-medium text-white shadow-lift">{message}</div>}
          <div className="flex items-center gap-2 border-t border-brand-900/10 bg-white/95 px-3 pt-2 shadow-lift backdrop-blur" style={{ paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom))' }}>
            <p className="min-w-0 flex-1 leading-tight">
              <span className="block text-[11px] font-semibold text-ink-faint">Total</span>
              <span className="block truncate text-base font-bold tabular-nums text-ink">{total}</span>
            </p>
            <button type="button" className="btn-ghost min-h-[44px] !px-4 !py-2" onClick={onToggle}>{preview ? 'Edit' : 'Preview'}</button>
            <button type="button" className="btn-primary min-h-[44px] !px-4 !py-2" onClick={onDownload} disabled={busy} aria-busy={busy}>{busy ? 'Creating PDF…' : 'Download PDF'}</button>
          </div>
        </div>
      )}
    </>
  );
}
