'use client';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { PLAN_FEATURES } from '@/lib/plans';
import { formatDate } from '../shared/domain';
import { periodName, planGlance, planLimit, planLine, planUsed, type PlanCounts, type PlanInfo } from '../shared/plan';
import { useStore } from '../store';
import { Icon } from '../ui';

/** Golden yellow of the subscription, the same as in the app (constants/colors.ts: gold… and plan…). */
const GOLD_CARD = 'keep-light bg-gradient-to-br from-[#fff3c4] to-[#ffdd80] text-[#2f1f05]';
const credits = (value: number) => `${value.toLocaleString('en-IN')} credit${value === 1 ? '' : 's'}`;

function PlanDate({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <p className="text-xs text-[#4a330a]">{label}</p>
      <p className="text-sm font-semibold">{value}</p>
    </div>
  );
}

/** A ring that empties as the plan runs. */
function TimeRing({ share, danger }: { share: number; danger: boolean }) {
  const around = 2 * Math.PI * 20.5;
  return (
    <span className={`relative grid h-[46px] w-[46px] shrink-0 place-items-center ${danger ? 'text-[#8f1717]' : 'text-ew-primary'}`}>
      <svg viewBox="0 0 46 46" className="absolute inset-0 -rotate-90" aria-hidden>
        <circle cx="23" cy="23" r="20.5" fill="none" stroke="rgba(90,62,14,.16)" strokeWidth="5" />
        {share > 0 ? <circle cx="23" cy="23" r="20.5" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeDasharray={`${around * share} ${around}`} /> : null}
      </svg>
      <Icon name="award" className="h-[18px] w-[18px]" />
    </span>
  );
}

/** The subscription on the dashboard: the plan, the days left of it, when it was bought and ends, and the way to all plans. */
export function PlanBanner({ info }: { info: PlanInfo }) {
  const { state, left, share, startLabel, endLabel } = planGlance(info);
  const note = state === 'ended'
    ? info.oldCredits > 0 ? `Your ${credits(info.oldCredits)} still make e-way bills.` : 'Your data is safe. Choose a plan to go on.'
    : info.paymentProblem ? 'Google Play could not take your payment.' : null;
  return (
    <section className="keep-light flex flex-wrap items-center gap-x-8 gap-y-3 rounded-2xl border border-[#f7dc93] bg-gradient-to-br from-[#fff8df] to-[#ffe9a8] px-4 py-3 text-[#35240a] sm:px-5" aria-label={`Subscription: ${info.plan.name}. ${planLine(info)}`}>
      <Link href="/app/plan" className="flex min-w-0 items-center gap-3 hover:opacity-85">
        <TimeRing share={share} danger={state !== 'running'} />
        <span className="min-w-0">
          <span className="block truncate text-lg font-bold leading-tight">{info.plan.name}</span>
          <span className={`block text-sm font-bold ${state === 'running' ? 'text-ew-primary' : 'text-[#8f1717]'}`}>{state === 'ended' ? 'Plan ended' : `${left} day${left === 1 ? '' : 's'} left`}</span>
        </span>
      </Link>
      <div className="flex gap-6">
        <PlanDate label={startLabel} value={formatDate(info.startedAt)} />
        <PlanDate label={endLabel} value={formatDate(info.endsAt)} />
      </div>
      {note ? <p className="text-sm font-medium">{note}</p> : null}
      <Link href="/app/plan#plans" className="inline-flex items-center gap-1 rounded-xl bg-ew-primary px-4 py-2 text-sm font-bold text-white hover:bg-ew-secondary sm:ml-auto">See plans<Icon name="chevronRight" className="h-4 w-4" /></Link>
    </section>
  );
}

/** The plan at the foot of the sidebar. */
export function SidebarPlanCard() {
  const info = useStore().plan;
  const ended = info ? planGlance(info).state === 'ended' : false;
  return (
    <Link href="/app/plan" className={`block rounded-xl p-3.5 hover:opacity-95 ${GOLD_CARD}`}>
      <span className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[#4a330a]"><span>Your plan</span><Icon name="award" className="h-4 w-4" /></span>
      <span className="mt-0.5 block text-lg font-bold leading-tight">{info?.plan.name ?? '—'}</span>
      <span className={`block text-xs font-medium ${ended ? 'text-[#8f1717]' : 'text-[#4a330a]'}`}>{info ? planLine(info) : 'See your plan and what it has'}</span>
      <span className="mt-2.5 flex items-center justify-center gap-1 rounded-lg bg-ew-primary px-3 py-2 text-sm font-bold text-white">See plans</span>
    </Link>
  );
}

/** The plan now, until when, and how much of its limits is used. */
export function CurrentPlan({ info, counts }: { info: PlanInfo; counts: PlanCounts }) {
  const { state, left, startLabel, endLabel } = planGlance(info);
  const trial = info.plan.id === 'trial';
  const meters = PLAN_FEATURES.filter(({ need }) => need !== 'catalogue' && need !== 'stock').flatMap(({ need, label, monthly }) => {
    const limit = planLimit(info.plan.limits, need);
    return limit ? [{ need, label: monthly && !trial ? `${label} this month` : label, limit, used: planUsed(info, need, counts) }] : [];
  });
  return (
    <section className={`rounded-2xl p-5 sm:p-6 ${GOLD_CARD}`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-[#4a330a]">Your plan</p>
          <p className="text-2xl font-bold sm:text-3xl">{info.plan.name}</p>
          <p className={`font-bold ${state === 'ended' ? 'text-[#8f1717]' : ''}`}>{state === 'ended' ? 'Plan ended' : `${left} day${left === 1 ? '' : 's'} left`}</p>
        </div>
        {info.period && state !== 'ended' ? <span className="rounded-full bg-white/55 px-3 py-1 text-xs font-bold">{periodName(info.period)}</span> : null}
      </div>
      <div className="mt-3 flex gap-8">
        <PlanDate label={startLabel} value={formatDate(info.startedAt)} />
        <PlanDate label={endLabel} value={formatDate(info.endsAt)} />
      </div>
      {meters.length ? (
        <dl className="mt-4 grid gap-x-8 gap-y-3 sm:grid-cols-2">
          {meters.map((meter) => {
            const full = meter.used >= meter.limit;
            return (
              <div key={meter.need}>
                <div className="flex justify-between gap-3 text-xs">
                  <dt className="font-medium text-[#4a330a]">{meter.label}</dt>
                  <dd className={`font-bold ${full ? 'text-[#8f1717]' : ''}`}>{`${meter.used} of ${meter.limit}`}</dd>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[#4a330a]/20"><div className={`h-full rounded-full ${full ? 'bg-[#8f1717]' : 'bg-[#4a330a]'}`} style={{ width: `${Math.min(100, (meter.used / meter.limit) * 100)}%` }} /></div>
              </div>
            );
          })}
        </dl>
      ) : null}
      {/* With autopay on the card says nothing about it (the owner's wish): "Renews on" above is enough. */}
      {info.source === 'play' && info.period && !info.renews && state !== 'ended' ? <p className="mt-4 rounded-xl bg-white/55 px-3 py-2 text-sm font-medium">{`Autopay is off: the plan ends on ${formatDate(info.endsAt)}.`}</p> : null}
      {info.oldCredits > 0 ? <p className="mt-3 text-sm text-[#4a330a]">{`You also have ${credits(info.oldCredits)} bought earlier. Until they are used up they make the e-way bills and e-invoices your plan does not cover, 5 credits for each.`}</p> : null}
    </section>
  );
}

/** "Your plan now", "Save ₹98": a small coloured label. */
export function PlanPill({ tone, children }: { tone: 'gold' | 'save'; children: ReactNode }) {
  return <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-bold ${tone === 'gold' ? 'bg-[#ffdd80] text-[#2f1f05]' : 'bg-[#fde7da] text-[#a33a10]'}`}>{children}</span>;
}
