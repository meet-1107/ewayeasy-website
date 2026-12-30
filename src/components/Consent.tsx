'use client';
import { useEffect } from 'react';
import { whenIdle } from '@/lib/idle';
import { CLARITY_ID, GA_ID } from '@/lib/site';

/** Longest wait for the page to finish loading before Google Analytics starts anyway: a visitor on a slow phone counts too. */
const GA_LATEST_MS = 5000;
/** Clarity's recording starts this long after Google Analytics, or at the first tap or key. */
const CLARITY_AFTER_MS = 4000;

// At once, before any component runs: events sent while the script is still to come wait in this list.
if (typeof window !== 'undefined' && GA_ID && !window.gtag) {
  window.dataLayer = window.dataLayer || [];
  // gtag expects the raw `arguments` object to be pushed.
  // eslint-disable-next-line prefer-rest-params
  window.gtag = function gtag() { window.dataLayer!.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', GA_ID, { anonymize_ip: true });
}

function loadGa() {
  if (!GA_ID || document.getElementById('ga-script')) return;
  const s = document.createElement('script');
  s.id = 'ga-script';
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.appendChild(s);
}

function loadClarity() {
  if (!CLARITY_ID || document.getElementById('clarity-script')) return;
  const w = window as unknown as { clarity?: { (...a: unknown[]): void; q?: unknown[] } };
  w.clarity = w.clarity || function clarity(...a: unknown[]) { (w.clarity!.q = w.clarity!.q || []).push(a); };
  const s = document.createElement('script');
  s.id = 'clarity-script';
  s.async = true;
  s.src = `https://www.clarity.ms/tag/${CLARITY_ID}`;
  document.head.appendChild(s);
}

/**
 * Loads analytics (Microsoft Clarity, and Google Analytics if an ID is set) for every visitor, with no banner.
 * Inputs in the tools, templates and contact form carry data-clarity-mask, so typed text is never recorded.
 * Google Analytics starts when the page has loaded and the browser is idle, or as soon as the visitor turns to another tab;
 * Clarity, which has more to do, a few seconds later. So neither slows the page's first seconds.
 */
export default function Consent() {
  useEffect(() => {
    if (!GA_ID && !CLARITY_ID) return;
    const undo: (() => void)[] = [];
    const on = (target: Window | Document, type: string, run: () => void) => {
      target.addEventListener(type, run, { passive: true });
      undo.push(() => target.removeEventListener(type, run));
    };
    const after = (ms: number, run: () => void) => {
      const timer = setTimeout(run, ms);
      undo.push(() => clearTimeout(timer));
    };
    const once = (run: () => void) => {
      let done = false;
      return () => { if (!done) { done = true; run(); } };
    };

    const clarity = once(() => undo.push(whenIdle(loadClarity)));
    const analytics = once(() => {
      loadGa();
      after(CLARITY_AFTER_MS, clarity);
      on(window, 'pointerdown', clarity);
      on(window, 'keydown', clarity);
    });
    const loaded = () => { undo.push(whenIdle(analytics, 2000)); };
    if (document.readyState === 'complete') loaded();
    else on(window, 'load', loaded);
    after(GA_LATEST_MS, analytics);
    on(document, 'visibilitychange', () => { if (document.visibilityState === 'hidden') analytics(); });
    return () => undo.forEach((stop) => stop());
  }, []);
  return null;
}
