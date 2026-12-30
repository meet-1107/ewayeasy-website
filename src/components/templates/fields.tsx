'use client';
/** @jsxRuntime automatic */
// Small accessible form controls for the template editor (labels, hints and errors wired via aria-describedby).
import { useEffect, useId, useMemo, useState, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes } from 'react';
import { GST_STATES } from '@/components/tools/invoice/states';
import { formNode, formText } from '@/lib/formText';

/**
 * A block of the form. `optional` cards can be folded on phones: they start closed there unless `filled` says they
 * hold data, and open again whenever `errorAt` changes to a new number above 0. On a computer they are always open. The starting state is
 * plain CSS, so the page does not jump while it loads.
 */
export function Card({ title, children, aside, id, optional = false, filled = false, errorAt = 0 }: {
  title: string; children: ReactNode; aside?: ReactNode; id?: string; optional?: boolean; filled?: boolean; errorAt?: number;
}) {
  const hid = useId();
  const [chosen, setChosen] = useState<boolean | null>(null);
  useEffect(() => { if (errorAt) setChosen(true); }, [errorAt]);
  // Once data opened it, clearing the last field must not fold it under the user's fingers.
  useEffect(() => { if (filled) setChosen((c) => c ?? true); }, [filled]);
  const open = chosen ?? filled;
  const body = open ? '' : 'hidden lg:block';
  if (!optional) {
    return (
      <section id={id} className="card space-y-4 p-4 md:p-5" aria-labelledby={hid}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id={hid} className="font-display text-lg font-bold text-ink">{formText(title)}</h2>
          {aside}
        </div>
        {children}
      </section>
    );
  }
  return (
    <section id={id} className={`card p-4 md:p-5 ${open ? 'space-y-4' : 'max-lg:py-1 lg:space-y-4'}`} aria-labelledby={hid}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id={hid} className="min-w-0 flex-1 font-display text-lg font-bold text-ink">
          <button type="button" className="flex min-h-[44px] w-full items-center justify-between gap-2 text-left lg:hidden" aria-expanded={open} aria-controls={`${hid}-body`} onClick={() => setChosen(!open)}>
            <span>{formText(title)}</span>
            <svg viewBox="0 0 20 20" className={`h-5 w-5 shrink-0 text-ink-faint transition ${open ? 'rotate-180' : ''}`} aria-hidden><path d="M5 7.5 10 12.5 15 7.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          <span className="hidden lg:inline">{formText(title)}</span>
        </h2>
        {aside && <div className={body}>{aside}</div>}
      </div>
      <div id={`${hid}-body`} className={`space-y-4 ${body}`}>{children}</div>
    </section>
  );
}

/** Text size that keeps iPhones from zooming into a focused field (16 px), and the usual size on a computer. */
const PHONE_TEXT = 'scroll-mb-28 text-[16px] lg:text-[15px]';

function describe(id: string, error?: string | null, hint?: ReactNode) {
  return error ? `${id}-err` : hint ? `${id}-hint` : undefined;
}

function Help({ id, error, hint }: { id: string; error?: string | null; hint?: ReactNode }) {
  if (error) return <p id={`${id}-err`} className="mt-1 text-xs font-medium text-red-600">{formText(error)}</p>;
  if (hint) return <p id={`${id}-hint`} className="mt-1 text-xs text-ink-faint">{formNode(hint)}</p>;
  return null;
}

export function Field({
  id, label, value, onChange, error, hint, className = '', ...rest
}: {
  id: string; label: ReactNode; value: string; onChange: (v: string) => void; error?: string | null; hint?: ReactNode; className?: string;
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'value' | 'onChange'>) {
  return (
    <div className={`min-w-0 ${className}`}>
      <label htmlFor={id} className="label">{formNode(label)}</label>
      <input
        id={id}
        className={`input ${PHONE_TEXT} ${error ? 'input-error' : ''}`}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={describe(id, error, hint)}
        {...rest}
      />
      <Help id={id} error={error} hint={hint} />
    </div>
  );
}

export function Area({
  id, label, value, onChange, rows = 3, hint, className = '', placeholder, maxLength = 4000,
}: { id: string; label: ReactNode; value: string; onChange: (v: string) => void; rows?: number; hint?: ReactNode; className?: string; placeholder?: string; maxLength?: number }) {
  return (
    <div className={`min-w-0 ${className}`}>
      <label htmlFor={id} className="label">{formNode(label)}</label>
      <textarea id={id} className={`input ${PHONE_TEXT}`} rows={rows} value={value} placeholder={placeholder} maxLength={maxLength}
        onChange={(e) => onChange(e.target.value)} aria-describedby={describe(id, null, hint)} />
      <Help id={id} hint={hint} />
    </div>
  );
}

export function Select({
  id, label, value, onChange, options, hint, error, className = '', ...rest
}: {
  id: string; label: ReactNode; value: string; onChange: (v: string) => void; options: { value: string; label: string }[];
  hint?: ReactNode; error?: string | null; className?: string;
} & Omit<SelectHTMLAttributes<HTMLSelectElement>, 'id' | 'value' | 'onChange'>) {
  // Long lists (states) keep the same elements between renders, so typing elsewhere does not touch them.
  const list = useMemo(() => options.map((o) => <option key={o.value} value={o.value}>{formText(o.label)}</option>), [options]);
  return (
    <div className={`min-w-0 ${className}`}>
      <label htmlFor={id} className="label">{formNode(label)}</label>
      <select id={id} className={`input min-h-[46px] ${PHONE_TEXT} ${error ? 'input-error' : ''}`} value={value} onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? true : undefined} aria-describedby={describe(id, error, hint)} {...rest}>
        {list}
      </select>
      <Help id={id} error={error} hint={hint} />
    </div>
  );
}

export const STATE_OPTIONS = [{ value: '', label: 'Select state / UT' }, ...GST_STATES.map((s) => ({ value: s.code, label: `${s.code} — ${s.name}` }))];

export function Check({ id, label, checked, onChange, className = '' }: { id: string; label: ReactNode; checked: boolean; onChange: (v: boolean) => void; className?: string }) {
  return (
    <label htmlFor={id} className={`flex min-h-[44px] cursor-pointer items-center gap-2.5 text-sm lg:min-h-0 font-semibold text-ink ${className}`}>
      <input id={id} type="checkbox" className="h-5 w-5 shrink-0 accent-brand-700" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span>{formNode(label)}</span>
    </label>
  );
}

export function Choice<T extends string>({
  name, legend, value, options, onChange, className = '',
}: { name: string; legend: ReactNode; value: T; options: { value: T; label: ReactNode }[]; onChange: (v: T) => void; className?: string }) {
  return (
    <fieldset className={className}>
      <legend className="label">{formNode(legend)}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label key={o.value} className="relative cursor-pointer">
            <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} className="peer sr-only" />
            <span className="inline-flex min-h-[44px] items-center lg:min-h-[38px] rounded-full border border-brand-900/15 bg-white px-3.5 py-1.5 text-sm font-semibold text-ink-soft transition hover:border-brand-600 peer-checked:border-brand-700 peer-checked:bg-brand-700 peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-amber-500 peer-focus-visible:ring-offset-2">
              {formNode(o.label)}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
