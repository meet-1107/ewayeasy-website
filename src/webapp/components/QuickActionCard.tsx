import Link from 'next/link';
import { Icon, type IconName } from '../ui';

/** One square tile in the Quick Actions grid. */
export default function QuickActionCard({ icon, label, href }: { icon: IconName; label: string; href: string }) {
  return (
    <Link href={href} className="flex flex-col items-center justify-center gap-2 rounded-xl border border-ew-line bg-white px-2 py-4 text-center text-sm font-medium leading-tight text-ink transition hover:-translate-y-0.5 hover:border-ew-secondary hover:shadow-sm">
      <Icon name={icon} className="h-7 w-7 text-ew-primary" strokeWidth={1.8} />
      {label}
    </Link>
  );
}
