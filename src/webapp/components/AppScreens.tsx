'use client';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useStore } from '../store';
import { Spinner } from '../ui';
import { PrimaryButton } from './Buttons';

/** Where the phone app's web build is served from (scripts/build-app-view.mjs). */
const APP_VIEW = '/app-view';
/** The app usually opens in a few seconds; after this a "Try again" shows. */
const SLOW_MS = 30_000;

/** The pages of /app that are the phone app's own screens. `home`: the app's screen a page opens with; `has`: its others. */
const SECTIONS = [
  { page: '/app/products', title: 'Products', home: '/products', has: /^\/(products?|import-products|saved\/products)$/ },
  { page: '/app/einvoice', title: 'E-invoice', home: '/einvoice', has: /^\/(einvoice|einvoice\/.+|einvoice-guide|ewb-login)$/ },
  { page: '/app/catalogue', title: 'Product catalogue', home: '/catalogue', has: /^\/(catalogue|logo)$/ },
  { page: '/app/orders', title: 'Customer orders', home: '/orders', has: /^\/(orders|my-orders|order\/.+)$/ },
] as const;

/** Screens of the app the website has a page of its own for: those open instead. */
const WEBSITE_PAGES: Record<string, string> = {
  '/': '/app/dashboard',
  '/more': '/app/dashboard',
  '/invoices': '/app/sales-invoice/history',
  '/sales': '/app/sales-invoice/history',
  '/ewbs': '/app/eway-bill/history',
  '/buyers': '/app/parties',
  '/subscription': '/app/plan',
  '/billing': '/app/plan',
  '/wallet': '/app/plan',
  '/account': '/app/settings',
  '/setup': '/app/setup',
  '/support': '/help',
  '/help': '/help',
};

/** An invoice (made from an order, or opened from an e-invoice) or an e-way bill: the website's own page of it opens, the app keeps its screen shut. */
const documentIn = (path: string) => {
  const [, kind, id] = /^\/(invoice|ewb)\/([^/]+)$/.exec(path) ?? [];
  return kind && id ? { kind, id: decodeURIComponent(id) } : null;
};
/** How long the website looks for it in the account; after that its list opens. */
const DOCUMENT_MS = 10_000;

/** One record or screen of a page, from its address: /app/orders?id=…, /app/einvoice?invoice=…, /app/catalogue?open=logo */
function recordIn(page: string, params: URLSearchParams): string | null {
  const id = params.get(page === '/app/einvoice' ? 'invoice' : 'id');
  if (page === '/app/einvoice' && id) return `/einvoice/${encodeURIComponent(id)}`;
  if (page === '/app/orders' && id) return `/order/${encodeURIComponent(id)}`;
  if (page === '/app/catalogue' && params.get('open') === 'logo') return '/logo';
  return null;
}

/** Whether this page of /app shows the app's screens (the layout then gives them the whole page). */
export const isAppScreenPage = (pathname: string) => SECTIONS.some((item) => item.page === pathname);

const HOME_EVENT = 'ew-app-screen-home';
/** The menu entry of the page already open was clicked: from a product or an order, back to the list. */
export const openAppScreenHome = (page: string) => window.dispatchEvent(new CustomEvent(HOME_EVENT, { detail: page }));

/** `then` opens on top of `path`; `sync`: the website saved something, fetch it first. */
type ToApp = { path?: string; then?: string; sync?: boolean };
type FromApp = { ewayeasy?: 'screen' | 'saved'; path?: string };

/**
 * The phone app's own screens for products (with the CSV upload), e-invoice, product catalogue and customer orders: the
 * app's code built for the web, in one frame of the same site with the same sign-in. The frame is made when the first of
 * these pages opens and then kept, so the next one is there at once. The two keep in step by messages (the app's side is
 * its components/WebsiteBridge.tsx) and by the account's sync, as two devices do.
 */
export default function AppScreens() {
  const pathname = usePathname();
  const params = useSearchParams();
  const router = useRouter();
  const { syncNow, activeGstin, invoices, ewbs } = useStore();
  const section = SECTIONS.find((item) => item.page === pathname);
  const query = params.toString();

  const frame = useRef<HTMLIFrameElement>(null);
  /** The frame's first address; empty until one of the pages was opened. */
  const [source, setSource] = useState('');
  const [ready, setReady] = useState(false);
  const [slow, setSlow] = useState(false);
  const [attempt, setAttempt] = useState(0);
  /** The invoice or e-way bill the app opened, until the website has it too. */
  const [opening, setOpening] = useState<ReturnType<typeof documentIn>>(null);
  /** The app's screen open now; empty until it has loaded the account. */
  const screen = useRef('');
  const waiting = useRef<ToApp | null>(null);
  const latest = useRef({ page: pathname, gstin: activeGstin, syncNow });
  latest.current = { page: pathname, gstin: activeGstin, syncNow };

  const send = useCallback((message: ToApp) => {
    if (!screen.current) {
      waiting.current = { ...waiting.current, ...message };
      return;
    }
    frame.current?.contentWindow?.postMessage({ ewayeasy: 'open', ...message, gstin: latest.current.gstin }, window.location.origin);
  }, []);

  // A page was opened: the app shows its first screen, or the record the address names.
  useEffect(() => {
    if (!section) return;
    let current = true;
    const record = recordIn(section.page, new URLSearchParams(query));
    setSource((now) => now || `${APP_VIEW}${section.home}`);
    if (record) {
      // The record may have been saved on the website a moment ago: the account gets it first, then the app.
      void latest.current.syncNow().then(() => { if (current) send({ path: section.home, then: record, sync: true }); });
      router.replace(section.page);
      return;
    }
    if (!section.has.test(screen.current)) send({ path: section.home });
    void latest.current.syncNow().then(() => { if (current) send({ sync: true }); });
    return () => { current = false; };
  }, [section, query, router, send]);

  useEffect(() => { if (screen.current) send({}); }, [activeGstin, send]);

  useEffect(() => {
    const home = (event: Event) => {
      const item = SECTIONS.find((entry) => entry.page === (event as CustomEvent<string>).detail);
      if (item && item.page === latest.current.page) send({ path: item.home });
    };
    window.addEventListener(HOME_EVENT, home);
    return () => window.removeEventListener(HOME_EVENT, home);
  }, [send]);

  useEffect(() => {
    const listen = (event: MessageEvent) => {
      if (event.origin !== window.location.origin || !frame.current || event.source !== frame.current.contentWindow) return;
      const message = event.data as FromApp | null;
      if (message?.ewayeasy === 'saved') void latest.current.syncNow();
      if (message?.ewayeasy !== 'screen' || !message.path) return;
      const first = !screen.current;
      screen.current = message.path;
      if (first) {
        setReady(true);
        send(waiting.current ?? {});
        waiting.current = null;
        return;
      }
      // Moved on inside the app: the menu and the address follow, or the website's own page opens.
      if (!isAppScreenPage(latest.current.page)) return;
      const document = documentIn(message.path);
      if (document) {
        setOpening(document);
        void latest.current.syncNow();
        return;
      }
      const own = WEBSITE_PAGES[message.path];
      const now = SECTIONS.find((item) => item.has.test(message.path!));
      if (own) router.push(own);
      else if (now && now.page !== latest.current.page) router.replace(now.page);
    };
    window.addEventListener('message', listen);
    return () => window.removeEventListener('message', listen);
  }, [router, send]);

  // The app saves it to the account and says so (above); here it is opened once it has come.
  useEffect(() => {
    if (!opening) return;
    const invoice = opening.kind === 'invoice' ? invoices.find((item) => item.id === opening.id) : undefined;
    if (!invoice && !(opening.kind === 'ewb' && ewbs.some((item) => item.id === opening.id))) return;
    setOpening(null);
    const page = !invoice ? 'eway-bill/view' : invoice.status === 'draft' ? 'sales-invoice/create' : 'sales-invoice/view';
    router.push(`/app/${page}?id=${encodeURIComponent(opening.id)}`);
  }, [opening, invoices, ewbs, router]);
  useEffect(() => {
    if (!opening) return;
    const timer = setTimeout(() => {
      setOpening(null);
      router.push(opening.kind === 'invoice' ? '/app/sales-invoice/history' : '/app/eway-bill/history');
    }, DOCUMENT_MS);
    return () => clearTimeout(timer);
  }, [opening, router]);

  useEffect(() => {
    if (!source || ready) return;
    const timer = setTimeout(() => setSlow(true), SLOW_MS);
    return () => clearTimeout(timer);
  }, [source, ready, attempt]);

  if (!source) return null;
  return (
    // Kept while another page is open, out of sight, so what was open in it is still there.
    <div className={section ? 'relative min-h-0 flex-1' : 'pointer-events-none invisible fixed inset-0 -z-10'} aria-hidden={!section}>
      <iframe key={attempt} ref={frame} src={source} title={section?.title ?? 'EwayEasy'} className="block h-full w-full border-0 bg-ew-bg" />
      {ready && !opening ? null : (
        <div className="absolute inset-0 grid place-items-center bg-ew-bg p-6 text-center text-ink-soft">
          {slow ? (
            <div className="grid justify-items-center gap-3">
              <p>This is taking longer than usual. Check your internet connection.</p>
              <PrimaryButton onClick={() => { setSlow(false); setAttempt((value) => value + 1); }}>Try again</PrimaryButton>
            </div>
          ) : <Spinner className="h-6 w-6 text-ew-primary" />}
        </div>
      )}
    </div>
  );
}
