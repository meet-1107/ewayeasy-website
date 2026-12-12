import type { ReactNode } from 'react';
import Breadcrumbs, { type Crumb } from './Breadcrumbs';

/** Product-first page hero: breadcrumbs, H1, intro and CTAs on the left, a real product screen on the right. */
export default function ProductHero({
  crumbs, eyebrow, title, intro, actions, note, visual,
}: { crumbs: Crumb[]; eyebrow?: string; title: string; intro: ReactNode; actions: ReactNode; note?: ReactNode; visual: ReactNode }) {
  return (
    <header className="relative overflow-hidden bg-brand-700 text-white">
      <div aria-hidden className="absolute inset-0 bg-hero-grid opacity-70" />
      <div aria-hidden className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-brand-500/40 blur-3xl" />
      <div className="container relative grid items-center gap-10 pb-14 pt-8 md:pb-16 md:pt-10 lg:grid-cols-[1fr_1.1fr] lg:gap-12">
        <div>
          <Breadcrumbs crumbs={crumbs} light />
          {eyebrow && <p className="mt-6 text-xs font-semibold uppercase tracking-[0.18em] text-sand">{eyebrow}</p>}
          <h1 className="mt-3 font-display text-[2.1rem] font-extrabold leading-[1.1] tracking-tight md:text-5xl">{title}</h1>
          <div className="mt-5 max-w-xl text-lg leading-8 text-brand-50/90">{intro}</div>
          <div className="mt-7 flex flex-wrap items-center gap-3">{actions}</div>
          {note && <div className="mt-5 text-sm text-brand-50/85">{note}</div>}
        </div>
        <div>{visual}</div>
      </div>
    </header>
  );
}
