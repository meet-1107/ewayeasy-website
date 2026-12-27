import { PLANS, PLAN_FEATURES, planRupees, planValue } from '@/lib/plans';
import { planLimit } from '@/webapp/shared/plan';

const Phone = () => <svg viewBox="0 0 20 20" className="ml-1.5 inline h-3.5 w-3.5 align-[-2px] text-ink-faint" aria-label="In the Android app" role="img"><rect x="5.5" y="2" width="9" height="16" rx="2" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M9 15.2h2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>;
const Tick = () => <svg viewBox="0 0 20 20" className="h-[18px] w-[18px] shrink-0" aria-hidden><circle cx="10" cy="10" r="9" fill="#DDF1E6" /><path d="m6 10.3 2.7 2.7L14 7.4" stroke="#0E7655" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>;
const Cross = () => <svg viewBox="0 0 20 20" className="h-[18px] w-[18px] shrink-0 text-ink-faint" aria-hidden><path d="m7 7 6 6M13 7l-6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>;

/** The plans on sale: price for a month, 6 months and a year, and what each one has. */
export default function PlanCards() {
  return (
    <ul className="grid gap-5 md:grid-cols-2 xl:grid-cols-5 xl:gap-4">
      {PLANS.map((plan) => {
        const yearSaving = plan.prices.month * 12 - plan.prices.year;
        return (
          <li key={plan.id} className="flex flex-col rounded-[1.5rem] border border-brand-900/10 bg-white p-5 shadow-card">
            <h3 className="font-display text-lg font-bold text-ink">{plan.name}</h3>
            <p className="mt-1 font-display text-3xl font-extrabold text-brand-700">{planRupees(plan.prices.month)}<span className="text-sm font-semibold text-ink-soft"> / month</span></p>
            <p className="mt-2 text-sm text-ink-soft">{planRupees(plan.prices.half)} for 6 months<br />{planRupees(plan.prices.year)} for a year</p>
            <p className="mt-2 w-fit rounded-full bg-amber-300/30 px-2.5 py-0.5 text-xs font-semibold text-amber-700">Save {planRupees(yearSaving)} on a year</p>
            <ul className="mt-4 grid gap-2.5 border-t border-brand-900/10 pt-4 text-sm">
              {PLAN_FEATURES.map((feature) => {
                const limit = planLimit(plan.limits, feature.need);
                return (
                  <li key={feature.need} className={`flex items-start gap-2 ${limit === 0 ? 'text-ink-faint' : 'text-ink'}`}>
                    {limit === 0 ? <Cross /> : <Tick />}
                    <span className="flex-1">{feature.label}{feature.app ? <Phone /> : null}<span className="block text-xs font-semibold text-ink-soft">{planValue(limit, feature)}</span></span>
                  </li>
                );
              })}
            </ul>
          </li>
        );
      })}
    </ul>
  );
}
