import type { ReactNode } from 'react';
import { Icon, type IconName } from '../ui';

/** The mint-green title banner at the top of every app page. */
export default function PageHeader({ icon, title, subtitle, actions }: { icon: IconName; title: string; subtitle?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-center gap-4 rounded-2xl border border-ew-mint-strong bg-ew-mint px-4 py-4 sm:px-6 sm:py-5">
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-ew-primary text-white shadow-sm sm:h-14 sm:w-14">
        <Icon name={icon} className="h-6 w-6 sm:h-7 sm:w-7" />
      </span>
      <div className="min-w-0 flex-1">
        <h1 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">{title}</h1>
        {subtitle ? <p className="mt-0.5 text-sm text-ink-soft sm:text-[15px]">{subtitle}</p> : null}
      </div>
      {actions ? <div className="flex w-full flex-wrap gap-2 sm:w-auto">{actions}</div> : null}
    </div>
  );
}
