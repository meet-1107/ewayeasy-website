'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Icon, type IconName } from '../ui';

type Tab = { href: string; label: string; icon: IconName };
/** Pages that share one entry in the menu (GST Invoice, E-Way Bills): the tabs under their title. */
const SECTIONS: Record<'invoice' | 'ewb', { label: string; tabs: Tab[] }> = {
  invoice: {
    label: 'GST Invoice',
    tabs: [
      { href: '/app/sales-invoice/history', label: 'My Invoices', icon: 'list' },
      { href: '/app/sales-invoice/create', label: 'New Invoice', icon: 'filePlus' },
    ],
  },
  ewb: {
    label: 'E-Way Bills',
    tabs: [
      { href: '/app/eway-bill/history', label: 'All E-Way Bills', icon: 'history' },
      { href: '/app/eway-bill/bulk', label: 'Bulk E-Way Bill', icon: 'listChecks' },
      { href: '/app/eway-bill/consolidate', label: 'Consolidated', icon: 'layers' },
    ],
  },
};

export default function SectionTabs({ section }: { section: keyof typeof SECTIONS }) {
  const pathname = usePathname();
  const { label, tabs } = SECTIONS[section];
  return (
    <nav aria-label={label} className="mb-5 flex gap-1 overflow-x-auto rounded-xl border border-ew-line bg-white p-1 shadow-sm sm:inline-flex">
      {tabs.map((tab) => {
        const active = pathname.replace(/\/$/, '') === tab.href;
        return (
          <Link key={tab.href} href={tab.href} aria-current={active ? 'page' : undefined} className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${active ? 'bg-ew-primary text-white shadow-sm' : 'text-ink-soft hover:bg-ew-mint hover:text-ew-primary'}`}>
            <Icon name={tab.icon} className="h-4 w-4" />{tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
