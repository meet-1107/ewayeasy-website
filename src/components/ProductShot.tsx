// Real screenshots of EwayEasy (public/images/product). Nothing here is drawn or mocked up:
//  - web-app shots were captured from the real web app (ewayeasy.in/app) running on its built-in
//    sample-data mode (src/webapp/mock.ts: "Sample Traders", GSTINs no real business can hold),
//    so no customer's name, GSTIN, address, amount or e-mail appears;
//  - Android shots are the app itself at phone size, with the same sample data.
//  - the catalogue and e-invoice shots are the top of the PDFs the app makes (its own lib/catalogue-pdf.ts and
//    lib/invoice-pdf), for "Sample Traders"; the IRN and QR on the e-invoice say "sample".
// Each web shot exists at 800 and 1600 px wide (16:10); Android shots at 300 and 460 px.

type WebShot = 'dashboard' | 'invoice' | 'generate' | 'bulk' | 'invoices' | 'ewb-view' | 'reports' | 'parties' | 'ewbs';
type DocShot = 'catalogue' | 'einvoice';
type Shot = WebShot | DocShot | 'api-login' | 'android-dashboard' | 'android-invoice';

const SIZES: Record<Shot, { widths: [number, number]; ratio: number; kind: 'web' | 'crop' | 'android' | 'doc' }> = {
  dashboard: { widths: [800, 1600], ratio: 0.625, kind: 'web' },
  invoice: { widths: [800, 1600], ratio: 0.625, kind: 'web' },
  generate: { widths: [800, 1600], ratio: 0.625, kind: 'web' },
  bulk: { widths: [800, 1600], ratio: 0.625, kind: 'web' },
  invoices: { widths: [800, 1600], ratio: 0.625, kind: 'web' },
  'ewb-view': { widths: [800, 1600], ratio: 0.625, kind: 'web' },
  reports: { widths: [800, 1600], ratio: 0.625, kind: 'web' },
  parties: { widths: [800, 1600], ratio: 0.625, kind: 'web' },
  ewbs: { widths: [800, 1600], ratio: 0.625, kind: 'web' },
  catalogue: { widths: [800, 1600], ratio: 0.625, kind: 'doc' },
  einvoice: { widths: [800, 1600], ratio: 0.625, kind: 'doc' },
  'api-login': { widths: [600, 900], ratio: 1077 / 900, kind: 'crop' },
  'android-dashboard': { widths: [300, 460], ratio: 947 / 460, kind: 'android' },
  'android-invoice': { widths: [300, 460], ratio: 847 / 460, kind: 'android' },
};

export const SHOT_CAPTION = {
  web: 'Real EwayEasy web app screen · sample data',
  crop: 'Real EwayEasy web app screen · sample data',
  android: 'Real Android app screen · sample data',
  doc: 'Real PDF made by EwayEasy · sample data',
} as const;

export function shotSrc(name: Shot, big = true) {
  const s = SIZES[name];
  return `/images/product/${name}-${big ? s.widths[1] : s.widths[0]}.webp`;
}

export default function ProductShot({
  name, alt, priority = false, sizes, caption, className = '', dark = false,
}: {
  name: Shot;
  alt: string;
  /** Above-the-fold image (the LCP candidate): loaded eagerly with high fetch priority. */
  priority?: boolean;
  sizes?: string;
  /** Custom caption, or false to hide it (the default names the screen as real, with sample data). */
  caption?: string | false;
  className?: string;
  /** On a dark background: lighter caption. */
  dark?: boolean;
}) {
  const s = SIZES[name];
  const [small, big] = s.widths;
  const width = big;
  const height = Math.round(big * s.ratio);
  const android = s.kind === 'android';
  const img = (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/images/product/${name}-${big}.webp`}
      srcSet={`/images/product/${name}-${small}.webp ${small}w, /images/product/${name}-${big}.webp ${big}w`}
      sizes={sizes ?? (android ? '(max-width: 640px) 60vw, 280px' : '(max-width: 1024px) 94vw, 720px')}
      width={width}
      height={height}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      decoding={priority ? 'sync' : 'async'}
      {...(priority ? { fetchPriority: 'high' as const } : {})}
      className="block h-auto w-full"
    />
  );
  const text = caption === false ? null : caption ?? SHOT_CAPTION[s.kind];
  return (
    <figure className={className}>
      {android ? (
        <div className="mx-auto overflow-hidden rounded-[2rem] border-[7px] border-brand-950 bg-brand-950 shadow-lift">{img}</div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-brand-900/10 bg-white shadow-lift ring-1 ring-black/5">{img}</div>
      )}
      {text && <figcaption className={`mt-2.5 text-center text-xs ${dark ? 'text-brand-100/75' : 'text-ink-faint'}`}>{text}</figcaption>}
    </figure>
  );
}
