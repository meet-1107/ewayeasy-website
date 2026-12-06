import Link from 'next/link';
import type { ReactNode } from 'react';
import { Icon, type IconName } from '../ui';

/** A dashboard tile: round icon, big value, label, and an optional footnote (real data only). */
export default function StatCard({ icon, value, label, note, tone = 'green', href }: { icon: IconName; value: ReactNode; label: string; note?: ReactNode; tone?: 'green' | 'gold'; href?: string }) {
  const body = (
    <>
      <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-full sm:h-14 sm:w-14 ${tone === 'gold' ? 'bg-ew-gold text-white' : 'bg-ew-primary text-white'}`}>
        <Icon name={icon} className="h-6 w-6" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-xl font-bold tracking-tight text-ink sm:text-2xl">{value}</span>
        <span className="block text-sm text-ink-soft">{label}</span>
        {note ? <span className="mt-0.5 block truncate text-xs text-ink-faint">{note}</span> : null}
      </span>
    </>
  );
  const cls = 'flex items-center gap-4 rounded-2xl border border-ew-line bg-white p-4 shadow-[0_1px_2px_rgba(7,83,63,.05),0_6px_18px_-12px_rgba(7,83,63,.25)] sm:p-5';
  return href ? <Link href={href} className={`${cls} transition hover:border-ew-secondary`}>{body}</Link> : <div className={cls}>{body}</div>;
}
