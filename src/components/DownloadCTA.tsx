import PlayBadge from './PlayBadge';
import ProductShot from './ProductShot';

export default function DownloadCTA({
  placement,
  title = 'Make your e-way bill workflow simpler',
  text = 'Create the sales invoice, review e-way bill details and generate, from your phone with the E-Way Easy Android app. Same account as the web app.',
}: { placement: string; title?: string; text?: string }) {
  return (
    <section className="no-print relative overflow-hidden rounded-4xl bg-gradient-to-br from-brand-800 to-brand-950 p-8 text-white shadow-lift md:p-10">
      <div aria-hidden className="absolute inset-0 bg-hero-grid opacity-50" />
      <div className="relative grid items-center gap-8 md:grid-cols-[1fr_auto]">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-400">Android app</p>
          <h2 className="mt-2 font-display text-2xl font-bold md:text-3xl">{title}</h2>
          <p className="mt-3 max-w-xl text-brand-100/90">{text}</p>
          <div className="mt-6"><PlayBadge placement={placement} /></div>
        </div>
        <div className="hidden md:block">
          <ProductShot
            name="android-dashboard"
            alt="E-Way Easy Android app dashboard with wallet, total sales, Create invoice and Import PDF (business details blurred)"
            className="w-[170px]"
            caption="Real app screen"
            dark
            sizes="170px"
          />
        </div>
      </div>
    </section>
  );
}
