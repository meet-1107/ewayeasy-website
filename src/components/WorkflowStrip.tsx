export type FlowStep = { by: string; title: string; text: string };

/**
 * A process as boxes joined by arrows: across on a wide screen, down the page on a phone. `by` says who does the
 * step (you, EwayEasy or the official system), so a reader sees at a glance what is left for them to do.
 */
export default function WorkflowStrip({ steps, label, className = '' }: { steps: FlowStep[]; label: string; className?: string }) {
  return (
    <ol aria-label={label} className={`grid gap-8 lg:gap-7 ${steps.length === 5 ? 'lg:grid-cols-5' : 'lg:grid-cols-4'} ${className}`}>
      {steps.map((s, i) => (
        <li key={s.title} className="relative rounded-3xl border border-brand-900/10 bg-white p-5">
          <span className="inline-flex rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700">{s.by}</span>
          <h3 className="mt-3 font-display text-lg font-bold leading-snug text-ink">{s.title}</h3>
          <p className="mt-2 text-sm leading-6 text-ink-soft">{s.text}</p>
          {i < steps.length - 1 && (
            <span
              aria-hidden
              className="absolute -bottom-[1.6rem] left-1/2 grid h-5 w-5 -translate-x-1/2 rotate-90 place-items-center text-brand-600 lg:-right-[1.5rem] lg:bottom-auto lg:left-auto lg:top-1/2 lg:-translate-y-1/2 lg:translate-x-0 lg:rotate-0"
            >
              <svg viewBox="0 0 20 20" className="h-5 w-5"><path d="M3 10h13m-5-5 5 5-5 5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </span>
          )}
        </li>
      ))}
    </ol>
  );
}
