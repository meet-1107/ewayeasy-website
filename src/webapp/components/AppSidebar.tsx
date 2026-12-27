'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LogoMark } from '@/components/Logo';
import { playStoreHref } from '@/lib/site';
import { Icon, type IconName } from '../ui';
import { useStore } from '../store';
import { openAppScreenHome } from './AppScreens';
import { SidebarPlanCard } from './PlanParts';

export const APP_NAV: { href: string; label: string; icon: IconName; also?: string[] }[] = [
  { href: '/app/dashboard', label: 'Dashboard', icon: 'home' },
  { href: '/app/eway-bill/generate', label: 'Generate E-Way Bill', icon: 'truck' },
  // My Invoices is a tab inside GST Invoice, and Bulk and Consolidated inside E-Way Bills (SectionTabs).
  { href: '/app/sales-invoice/history', label: 'GST Invoice', icon: 'file', also: ['/app/sales-invoice/'] },
  { href: '/app/eway-bill/history', label: 'E-Way Bills', icon: 'history', also: ['/app/eway-bill/view', '/app/eway-bill/bulk', '/app/eway-bill/consolidate'] },
  { href: '/app/einvoice', label: 'E-Invoice', icon: 'fileCheck' },
  { href: '/app/catalogue', label: 'Product Catalogue', icon: 'bookOpen' },
  { href: '/app/orders', label: 'Customer Orders', icon: 'shoppingBag' },
  { href: '/app/parties', label: 'Saved Parties', icon: 'users' },
  { href: '/app/products', label: 'Products', icon: 'box' },
  { href: '/app/reports', label: 'Reports', icon: 'chart' },
  { href: '/app/plan', label: 'Subscription', icon: 'award', also: ['/app/wallet'] },
  { href: '/app/settings', label: 'Settings', icon: 'settings', also: ['/app/api-login', '/app/setup'] },
];

/** The dark green left navigation (240 px), with the plan and the mobile-app card at the bottom. */
export default function AppSidebar({ onClose }: { onClose: () => void }) {
  const pathname = usePathname();
  const play = playStoreHref('webapp_sidebar');
  const newOrders = useStore().orders.filter((order) => order.status === 'new').length;
  const isActive = (item: (typeof APP_NAV)[number]) => pathname === item.href || pathname.startsWith(`${item.href}/`) || Boolean(item.also?.some((path) => pathname.startsWith(path)));
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-20 shrink-0 items-center justify-between px-4">
        <Link href="/app/dashboard" className="flex items-center gap-2.5" aria-label="EwayEasy dashboard">
          <LogoMark className="h-10 w-10" />
          <span className="text-xl font-extrabold tracking-tight text-white">Eway<span className="text-ew-gold">Easy</span></span>
        </Link>
        <button className="rounded-lg p-2 text-white/80 hover:bg-white/10 lg:hidden" onClick={onClose} aria-label="Close menu"><Icon name="x" /></button>
      </div>
      <nav className="flex-1 overflow-y-auto px-3 pb-4" aria-label="App">
        <ul className="grid gap-1">
          {APP_NAV.map((item) => {
            const active = isActive(item);
            return (
              <li key={item.href}>
                <Link href={item.href} onClick={() => { if (pathname === item.href) openAppScreenHome(item.href); }} aria-current={active ? 'page' : undefined} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${active ? 'bg-ew-gold font-semibold text-ink shadow-sm' : 'text-white/90 hover:bg-white/10 hover:text-white'}`}>
                  <Icon name={item.icon} className="h-5 w-5" />
                  <span className="flex-1">{item.label}</span>
                  {item.href === '/app/orders' && newOrders ? <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${active ? 'bg-ew-primary text-white' : 'bg-ew-gold text-ink'}`} aria-label={`${newOrders} new`}>{newOrders}</span> : null}
                </Link>
              </li>
            );
          })}
          <li>
            <Link href="/help" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-white/90 hover:bg-white/10 hover:text-white">
              <Icon name="help" className="h-5 w-5" />Help &amp; Support
            </Link>
          </li>
        </ul>
        <div className="mt-5 grid gap-3">
          <SidebarPlanCard />
          <div className="flex gap-3 rounded-xl bg-gradient-to-br from-white/15 to-white/5 p-3.5 ring-1 ring-white/10">
            <span className="grid h-14 w-9 shrink-0 place-items-center rounded-lg border-2 border-white/70 bg-ew-secondary text-white" aria-hidden><Icon name="phone" className="h-4 w-4" /></span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white">Go Mobile</p>
              <p className="text-xs text-white/75">Use the EwayEasy app: same account and data.</p>
              <a href={play ?? '/download'} {...(play ? { target: '_blank', rel: 'noopener' } : {})} className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-black px-2.5 py-1.5 text-[11px] font-semibold text-white ring-1 ring-white/30 hover:bg-black/80">
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" aria-hidden><path fill="#34A853" d="M3.6 1.8 13.4 12l-9.8 10.2c-.4-.2-.6-.7-.6-1.2V3c0-.5.2-.9.6-1.2z" /><path fill="#FBBC04" d="m16.9 15.5-3.5-3.5 3.5-3.5 4 2.3c1.1.6 1.1 1.8 0 2.4z" /><path fill="#EA4335" d="M16.9 15.5 13.4 12l-9.8 10.2c.4.3 1 .3 1.6 0z" /><path fill="#4285F4" d="M16.9 8.5 5.2 1.8c-.6-.3-1.2-.3-1.6 0L13.4 12z" /></svg>
                Get it on Google Play
              </a>
            </div>
          </div>
        </div>
      </nav>
    </div>
  );
}
