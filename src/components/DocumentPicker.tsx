'use client';
import { useState } from 'react';
import { EXCEL_FORMATS, excelFile } from '@/lib/excelFormats';
import { ACTIVITIES, REGISTRATIONS, chooseDocument, type Activity, type Registration } from '@/lib/invoiceDocument';

function Choices<T extends string>({ legend, name, options, value, onChange }: {
  legend: string; name: string; options: { id: T; label: string }[]; value: T; onChange: (v: T) => void;
}) {
  return (
    <fieldset className="min-w-0">
      <legend className="font-semibold text-ink">{legend}</legend>
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map((o) => (
          <label key={o.id} className="cursor-pointer">
            <input type="radio" name={name} value={o.id} checked={value === o.id} onChange={() => onChange(o.id)} className="peer sr-only" />
            <span className="flex min-h-[44px] items-center rounded-full border border-brand-900/20 bg-white px-4 text-sm font-semibold text-ink transition hover:border-brand-600 peer-checked:border-brand-700 peer-checked:bg-brand-700 peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-amber-500 peer-focus-visible:ring-offset-2">
              {o.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Two questions, one answer: which document to issue and the Excel file for it. */
export default function DocumentPicker() {
  const [registration, setRegistration] = useState<Registration>('regular');
  const [activity, setActivity] = useState<Activity>('sell');
  const choice = chooseDocument(registration, activity);
  const format = EXCEL_FORMATS.find((f) => f.id === choice.id)!;
  return (
    <div className="grid grid-cols-1 gap-6 rounded-[1.5rem] border border-brand-900/10 bg-cream p-5 md:p-7 lg:grid-cols-[1.25fr_1fr] lg:gap-10">
      <div className="space-y-6">
        <Choices legend="1. Are you registered under GST?" name="registration" options={REGISTRATIONS} value={registration} onChange={setRegistration} />
        <Choices legend="2. What are you doing?" name="activity" options={ACTIVITIES} value={activity} onChange={setActivity} />
      </div>
      <div className="rounded-2xl border-2 border-brand-700 bg-white p-5" aria-live="polite">
        <p className="text-sm font-semibold text-ink-soft">You need a</p>
        <p className="mt-1 font-display text-2xl font-bold text-ink">{format.name}</p>
        <p className="mt-3 text-[15px] leading-6 text-ink-soft">{choice.reason}</p>
        {choice.note && <p className="mt-2 text-[15px] leading-6 text-ink-soft">{choice.note}</p>}
        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
          <a href={excelFile(format, true)} download className="btn-primary">Download blank .xlsx</a>
          <a href={`#${format.anchor}`} className="text-sm font-semibold text-brand-700 underline">See it filled in</a>
        </div>
      </div>
    </div>
  );
}
