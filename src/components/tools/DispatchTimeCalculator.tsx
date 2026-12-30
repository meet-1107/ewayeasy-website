'use client';
import { useState } from 'react';
import { PLANS, planRupees } from '@/lib/plans';
import ToolUsageTracker from './ToolUsageTracker';
import { TextField } from './ui';

const COUNTS = ['1', '10', '50', '100'];
const number = (text: string) => (/^\d+(\.\d+)?$/.test(text.trim()) ? Number(text) : null);

function duration(minutes: number) {
  const total = Math.round(minutes);
  const hours = Math.floor(total / 60);
  const rest = total % 60;
  return [hours ? `${hours} h` : '', rest || !hours ? `${rest} min` : ''].filter(Boolean).join(' ');
}

/** Time on e-way bills in a month, from the visitor's own timings: we give no saving of our own. */
export default function DispatchTimeCalculator() {
  const [bills, setBills] = useState('50');
  const [portal, setPortal] = useState('');
  const [app, setApp] = useState('');
  const count = number(bills);
  const onPortal = number(portal);
  const inApp = number(app);
  const plan = count ? PLANS.find((p) => p.limits.ewb !== null && p.limits.ewb >= count) : undefined;
  const largest = PLANS[PLANS.length - 1]!;

  return (
    <ToolUsageTracker slug="eway-bill-time-calculator">
      <div className="rounded-4xl border border-brand-900/10 bg-white p-6 shadow-card md:p-8">
        <h3 className="font-display text-xl font-bold text-ink">Compare with your own numbers</h3>
        <p className="mt-2 text-sm leading-6 text-ink-soft">Time one bill on the portal and one in the app during the free month, then enter both.</p>
        <TextField id="time-bills" className="mt-5" label="E-way bills in a month" inputMode="numeric" value={bills} onChange={(e) => setBills(e.target.value)} error={bills.trim() && count === null ? 'Enter a number.' : null} />
        <div className="mt-2 flex flex-wrap gap-2">
          {COUNTS.map((n) => (
            <button key={n} type="button" onClick={() => setBills(n)} aria-pressed={bills === n} className="rounded-full border border-brand-900/15 bg-cream px-3.5 py-1.5 text-sm font-semibold text-ink hover:border-brand-600 aria-pressed:border-brand-700 aria-pressed:bg-brand-700 aria-pressed:text-white">{n}</button>
          ))}
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <TextField id="time-portal" label="Minutes for one on the portal" inputMode="decimal" value={portal} onChange={(e) => setPortal(e.target.value)} error={portal.trim() && onPortal === null ? 'Enter a number.' : null} />
          <TextField id="time-app" label="Minutes for one in the app" inputMode="decimal" value={app} onChange={(e) => setApp(e.target.value)} error={app.trim() && inApp === null ? 'Enter a number.' : null} />
        </div>
        <dl aria-live="polite" className="mt-6 space-y-2 rounded-2xl bg-brand-50 p-5 text-ink-soft">
          <div className="flex justify-between gap-4"><dt>On the portal</dt><dd className="font-semibold tabular-nums text-ink">{count !== null && onPortal !== null ? duration(count * onPortal) : '–'}</dd></div>
          <div className="flex justify-between gap-4"><dt>In the app</dt><dd className="font-semibold tabular-nums text-ink">{count !== null && inApp !== null ? duration(count * inApp) : '–'}</dd></div>
          <div className="flex justify-between gap-4 border-t border-brand-900/10 pt-2">
            <dt>Plan for this many bills</dt>
            <dd className="text-right font-semibold text-ink">
              {count === null ? '–' : plan ? `${plan.name}, ${planRupees(plan.prices.month)} a month` : `More than ${largest.name} (${largest.limits.ewb} a month)`}
            </dd>
          </div>
        </dl>
        <p className="mt-3 text-xs leading-5 text-ink-faint">The portal itself is free. For a few bills a month, it may be all you need.</p>
      </div>
    </ToolUsageTracker>
  );
}
