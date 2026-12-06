'use client';
import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from 'react';
import { Icon, type IconName } from '../ui';

const FIELD = 'w-full rounded-xl border bg-white px-3.5 py-2.5 text-[15px] text-ink placeholder:text-ink-faint focus:outline-none focus:ring-2 disabled:bg-ew-bg disabled:text-ink-soft';
const OK = 'border-ew-line focus:border-ew-secondary focus:ring-ew-secondary/20';
const BAD = 'border-red-500 focus:border-red-500 focus:ring-red-500/20';

type Help = { label: string; error?: string; hint?: ReactNode; icon?: IconName };
const idFor = (label: string, id?: string, name?: string) => id ?? name ?? `f-${label.toLowerCase().replace(/\W+/g, '-')}`;

function Label({ htmlFor, label, required }: { htmlFor: string; label: string; required?: boolean }) {
  return <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-ink">{label}{required ? <span className="text-red-600"> *</span> : null}</label>;
}

function HelpText({ id, error, hint }: { id: string; error?: string; hint?: ReactNode }) {
  if (error) return <p id={`${id}-help`} className="mt-1 whitespace-pre-line text-sm text-red-600">{error}</p>;
  if (hint) return <p id={`${id}-help`} className="mt-1 text-xs text-ink-faint">{hint}</p>;
  return null;
}

export function FormInput({ label, error, hint, icon, right, className = '', ...props }: InputHTMLAttributes<HTMLInputElement> & Help & { right?: ReactNode }) {
  const id = idFor(label, props.id, props.name);
  return (
    <div className={className}>
      <Label htmlFor={id} label={label} required={props.required} />
      <div className="relative">
        {icon ? <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-ink-faint"><Icon name={icon} className="h-[18px] w-[18px]" /></span> : null}
        <input id={id} {...props} className={`${FIELD} ${error ? BAD : OK} ${icon ? 'pl-10' : ''} ${right ? 'pr-12' : ''}`} aria-invalid={Boolean(error)} aria-describedby={error || hint ? `${id}-help` : undefined} />
        {right ? <div className="absolute inset-y-0 right-1.5 flex items-center">{right}</div> : null}
      </div>
      <HelpText id={id} error={error} hint={hint} />
    </div>
  );
}

export function FormSelect({ label, error, hint, options, placeholder, className = '', ...props }: SelectHTMLAttributes<HTMLSelectElement> & Help & { options: { value: string; label: string }[]; placeholder?: string }) {
  const id = idFor(label, props.id, props.name);
  return (
    <div className={className}>
      <Label htmlFor={id} label={label} required={props.required} />
      <div className="relative">
        <select id={id} {...props} className={`${FIELD} ${error ? BAD : OK} appearance-none pr-10`} aria-invalid={Boolean(error)} aria-describedby={error || hint ? `${id}-help` : undefined}>
          {placeholder ? <option value="">{placeholder}</option> : null}
          {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
        <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-ink-faint"><Icon name="chevronDown" className="h-4 w-4" /></span>
      </div>
      <HelpText id={id} error={error} hint={hint} />
    </div>
  );
}

export function FormCheckbox({ checked, onChange, children }: { checked: boolean; onChange: (next: boolean) => void; children: ReactNode }) {
  return (
    <label className="flex cursor-pointer items-start gap-2.5 text-sm text-ink-soft">
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-[#07533F]" />
      <span>{children}</span>
    </label>
  );
}
