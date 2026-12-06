import Link from 'next/link';
import { PLAY_STORE_URL, WEBAPP_URL } from '@/lib/site';

/**
 * The E-Way Easy app on the web. The app itself (the same code as the Android app, exported for
 * the web) runs at WEBAPP_URL and is shown in a frame here, so it keeps its own phone-sized layout.
 * Desktop: a guide panel on the left and the app beside it. Phones: the app fills the screen.
 */
const STEPS = [
  { title: 'Sign in', text: 'Google or e-mail. The same account works in the Android app and here.' },
  { title: 'Add your business', text: 'GSTIN, firm name and address. Your data syncs with the app.' },
  { title: 'Set up the API login once', text: 'Create the e-way bill API username and password on the portal (step-by-step guide inside).' },
  { title: 'Create invoice → e-way bill', text: 'Fill the invoice, review the e-way bill and generate it on the NIC system.' },
];

export default function WebAppFrame() {
  return (
    <section className="webapp-shell bg-cream">
      <div className="mx-auto flex h-[calc(100dvh-4rem)] max-w-[1400px] gap-8 lg:px-8 lg:py-6">
        <aside className="hidden w-[340px] shrink-0 flex-col justify-between overflow-y-auto lg:flex">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-amber-600">E-Way Easy on the web</p>
            <h1 className="mt-2 font-display text-3xl font-bold leading-tight text-ink">Generate e-way bills from your desktop</h1>
            <p className="mt-3 text-sm leading-relaxed text-ink-soft">
              The same E-Way Easy you use on your phone. Everything you create here appears in the app, and the other way round.
            </p>
            <ol className="mt-6 grid gap-4">
              {STEPS.map((step, index) => (
                <li key={step.title} className="flex gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-700 text-sm font-bold text-white">{index + 1}</span>
                  <span>
                    <span className="block font-semibold text-ink">{step.title}</span>
                    <span className="block text-sm leading-relaxed text-ink-soft">{step.text}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
          <div className="mt-6 grid gap-2 text-sm">
            <a href={WEBAPP_URL} target="_blank" rel="noopener" className="font-semibold text-brand-700 hover:underline">Open in a full window ↗</a>
            <Link href="/eway-bill-api-setup" className="text-ink-soft hover:text-brand-700">How to create the e-way bill API login</Link>
            <Link href="/help" className="text-ink-soft hover:text-brand-700">Help and support</Link>
            {PLAY_STORE_URL ? <a href={PLAY_STORE_URL} target="_blank" rel="noopener" className="text-ink-soft hover:text-brand-700">Prefer your phone? Get the Android app</a> : null}
          </div>
        </aside>
        <div className="flex min-w-0 flex-1 justify-center">
          <iframe
            src={WEBAPP_URL}
            title="E-Way Easy app"
            className="h-full w-full border-0 bg-[#f6f5ef] lg:max-w-[860px] lg:rounded-3xl lg:border lg:border-brand-900/10 lg:shadow-lift"
            allow="clipboard-write; clipboard-read; fullscreen"
          />
        </div>
      </div>
    </section>
  );
}
