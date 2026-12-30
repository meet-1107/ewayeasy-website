'use client';
import { useState } from 'react';
import {
  AGE_LABEL, MISTAKE_LABEL, MOVEMENT_LABEL, asksVerified, findFix,
  type BillAge, type FixResult, type Mistake, type Movement,
} from '@/lib/ewbFix';
import { Segmented } from './ui';
import ToolUsageTracker from './ToolUsageTracker';

const STYLE: Record<FixResult['kind'], { box: string; tag: string; label: string }> = {
  fix: { box: 'border-brand-500 bg-brand-50', tag: 'bg-brand-700 text-white', label: 'Fix it on the same bill' },
  cancel: { box: 'border-amber-500 bg-amber-300/20', tag: 'bg-amber-500 text-ink', label: 'Cancel and make a new bill' },
  advice: { box: 'border-red-400 bg-red-50', tag: 'bg-red-700 text-white', label: 'No fix on the portal' },
  none: { box: 'border-brand-900/20 bg-cream', tag: 'bg-ink text-white', label: 'No change needed' },
};

const entries = <T extends string>(labels: Record<T, string>) => (Object.keys(labels) as T[]).map((value) => ({ value, label: labels[value] }));

/** Three questions, one answer: what to do about a wrong e-way bill. Nothing typed, nothing sent. */
export default function EwbFixChecker() {
  const [mistake, setMistake] = useState<Mistake>('vehicle');
  const [movement, setMovement] = useState<Movement>('not-left');
  const [age, setAge] = useState<BillAge>('under-24');
  const [verified, setVerified] = useState<'no' | 'yes'>('no');
  const askVerified = asksVerified(mistake, movement, age);
  const fix = findFix({ mistake, movement, age, verified: askVerified && verified === 'yes' });
  const style = STYLE[fix.kind];

  return (
    <ToolUsageTracker slug="eway-bill-mistake-checker">
      <section id="mistake-checker" aria-labelledby="fix-h" className="no-print my-10 scroll-mt-24 rounded-3xl border border-brand-900/10 bg-white p-5 shadow-card md:p-7">
        <h2 id="fix-h" className="font-display text-2xl font-bold text-ink">E-way bill mistake checker</h2>
        <p className="mt-1.5 text-ink-soft">Answer three questions to see your next step. Nothing is sent or saved.</p>
        <div className="mt-6 space-y-5">
          <div>
            <label htmlFor="fix-mistake" className="label">What is wrong?</label>
            <select id="fix-mistake" className="input" value={mistake} onChange={(e) => setMistake(e.target.value as Mistake)}>
              {entries(MISTAKE_LABEL).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
          <Segmented name="fix-movement" legend="Where are the goods?" value={movement} onChange={setMovement} options={entries(MOVEMENT_LABEL)} />
          <Segmented name="fix-age" legend="When was the e-way bill generated?" value={age} onChange={setAge} options={entries(AGE_LABEL)} />
          {askVerified && (
            <Segmented
              name="fix-verified"
              legend="Has an officer already checked this bill on the way?"
              value={verified}
              onChange={setVerified}
              options={[{ value: 'no', label: 'No' }, { value: 'yes', label: 'Yes' }]}
            />
          )}
        </div>
        <div aria-live="polite" className={`mt-6 rounded-2xl border-l-4 p-5 ${style.box}`}>
          <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-bold ${style.tag}`}>{style.label}</span>
          <p className="mt-3 font-display text-xl font-bold leading-snug text-ink">{fix.action}</p>
          <p className="mt-2 leading-7 text-ink-soft">{fix.why}</p>
          <ol className="mt-4 list-decimal space-y-1.5 pl-5 leading-7 text-ink">
            {fix.steps.map((step) => <li key={step}>{step}</li>)}
          </ol>
          <p className="mt-4 text-sm text-ink-soft"><strong className="text-ink">Who can do it:</strong> {fix.who}</p>
          <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm font-semibold">
            {fix.links.map((l) => <a key={l.href} href={l.href} className="text-brand-700 underline underline-offset-2">{l.label}</a>)}
          </p>
        </div>
        <p className="mt-4 text-xs leading-5 text-ink-faint">
          This checker is for guidance. It does not read your e-way bill, and only the official portal decides what it accepts.
        </p>
      </section>
    </ToolUsageTracker>
  );
}
