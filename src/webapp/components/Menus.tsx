'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { api, type NoticeList } from '../api';
import { useAuth } from '../auth';
import { useStore } from '../store';
import { firmFor, relativeTime } from '../shared/domain';
import { Icon } from '../ui';
import { ThemeChoice } from './ThemeSwitch';

/** Closes a popup on an outside click or Escape. */
export function useDismiss(ref: RefObject<HTMLElement | null>, open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return;
    const onPointer = (event: MouseEvent) => { if (ref.current && !ref.current.contains(event.target as Node)) onClose(); };
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose(); };
    document.addEventListener('mousedown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [ref, open, onClose]);
}

/** Where a notification opens on the web (the app's NoticeRoute values). */
function noticeHref(route: string, targetId?: string) {
  if (route === 'wallet') return '/app/plan';
  if (route === 'ewb' && targetId) return `/app/eway-bill/view?id=${encodeURIComponent(targetId)}`;
  if (route === 'order') return `/app/orders${targetId ? `?id=${encodeURIComponent(targetId)}` : ''}`;
  if (route === 'setup') return '/app/api-login';
  if (route === 'invoice') return '/app/sales-invoice/create';
  if (route === 'support') return '/help';
  return '/app/dashboard';
}

/** The bell: GET /notifications, marked read when opened. */
export function NotificationMenu() {
  const store = useStore();
  const router = useRouter();
  const [list, setList] = useState<NoticeList | null>(null);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(ref, open, close);
  const load = useCallback(() => {
    if (store.workspaceId) api.notifications().then(setList, () => undefined);
  }, [store.workspaceId]);
  useEffect(() => {
    load();
    const timer = setInterval(load, 120_000);
    return () => clearInterval(timer);
  }, [load]);
  const toggle = () => {
    const next = !open;
    setOpen(next);
    if (next && list?.unread) api.markNoticesRead().then(setList, () => undefined);
  };
  const unread = list?.unread ?? 0;
  return (
    <div className="relative" ref={ref}>
      <button onClick={toggle} className="relative grid h-11 w-11 place-items-center rounded-full text-ink hover:bg-ew-bg" aria-label={unread ? `Notifications, ${unread} new` : 'Notifications'} aria-expanded={open}>
        <Icon name="bell" className="h-6 w-6" />
        {unread ? <span className="absolute right-1 top-1 grid h-5 min-w-5 place-items-center rounded-full border-2 border-white bg-red-600 px-1 text-[10px] font-bold text-white">{unread > 9 ? '9+' : unread}</span> : null}
      </button>
      {open ? (
        <div className="fixed inset-x-3 top-20 z-50 rounded-2xl border border-ew-line bg-white p-2 shadow-lift sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-[380px]">
          <p className="px-2 py-1.5 text-sm font-bold text-ink">Notifications</p>
          {list === null ? <p className="px-2 py-4 text-sm text-ink-faint">Loading…</p> : list.notices.length === 0 ? <p className="px-2 py-4 text-sm text-ink-faint">No notifications yet.</p> : (
            <ul className="max-h-[60vh] overflow-y-auto">
              {list.notices.map((notice) => (
                <li key={notice.id}>
                  <button onClick={() => { setOpen(false); router.push(noticeHref(notice.route, notice.targetId)); }} className="w-full rounded-xl px-2 py-2.5 text-left hover:bg-ew-bg">
                    <span className="flex items-center gap-2">
                      {!notice.read ? <span className="h-2 w-2 shrink-0 rounded-full bg-ew-secondary" aria-label="New" /> : null}
                      <span className="flex-1 truncate text-sm font-semibold text-ink">{notice.title}</span>
                      <span className="shrink-0 text-xs text-ink-faint">{relativeTime(notice.at)}</span>
                    </span>
                    <span className="mt-0.5 block text-xs text-ink-soft">{notice.body}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </div>
  );
}

/** Avatar, name and the account menu (settings, API login, sign out). */
export function UserProfileMenu() {
  const auth = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(ref, open, close);
  const email = auth.user?.email ?? '';
  const name = auth.user?.displayName || email.split('@')[0] || 'Account';
  const initials = name.split(/[\s._-]+/).filter(Boolean).slice(0, 2).map((part) => part[0]!.toUpperCase()).join('') || '?';
  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen(!open)} className="flex items-center gap-2 rounded-full py-1 pl-1 pr-2 hover:bg-ew-bg" aria-label="Account menu" aria-expanded={open}>
        <span className="grid h-10 w-10 place-items-center rounded-full bg-ew-primary text-sm font-bold text-white">{initials}</span>
        <span className="hidden max-w-[160px] truncate text-[15px] font-semibold text-ink md:block">{name}</span>
        <Icon name="chevronDown" className="hidden h-4 w-4 text-ink-soft md:block" />
      </button>
      {open ? (
        <div className="absolute right-0 top-full z-50 mt-2 w-64 rounded-2xl border border-ew-line bg-white p-1.5 shadow-lift">
          <div className="px-3 py-2">
            <p className="truncate text-sm font-semibold text-ink">{name}</p>
            <p className="truncate text-xs text-ink-faint">{email}</p>
          </div>
          <Link href="/app/settings" onClick={close} className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-ink hover:bg-ew-bg"><Icon name="settings" className="h-4 w-4" />Settings</Link>
          <Link href="/app/api-login" onClick={close} className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-ink hover:bg-ew-bg"><Icon name="key" className="h-4 w-4" />E-way bill API login</Link>
          <Link href="/app/plan" onClick={close} className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-ink hover:bg-ew-bg"><Icon name="award" className="h-4 w-4" />Subscription</Link>
          <div className="my-1.5 border-y border-ew-line px-1 py-2">
            <p className="mb-1.5 px-2 text-xs text-ink-faint">Theme</p>
            <ThemeChoice />
          </div>
          <button onClick={() => void auth.signOut()} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm text-red-700 hover:bg-red-50"><Icon name="logout" className="h-4 w-4" />Sign out</button>
        </div>
      ) : null}
    </div>
  );
}

/**
 * Business + GSTIN of the selected registration. Always opens a menu: switch between several
 * registrations, add the GSTIN when none is set yet, or edit the business details.
 */
export function GstinSwitcher({ className = '' }: { className?: string }) {
  const store = useStore();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(ref, open, close);
  const business = store.business;
  if (!business) return null;
  const registrations = business.gstRegistrations?.length ? business.gstRegistrations : business.gstin ? [{ gstin: business.gstin, displayName: business.name, state: business.state, isDefault: true }] : [];
  const firm = firmFor(business, store.activeGstin);
  const noGstin = registrations.length === 0;
  return (
    <div className={`relative min-w-0 ${className}`} ref={ref}>
      <button
        className="flex w-full min-w-0 items-center gap-2 rounded-xl border border-ew-line bg-white px-3 py-1.5 text-left hover:border-ew-secondary"
        onClick={() => setOpen(!open)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Business ${firm.name}, GSTIN ${store.activeGstin || 'not added'}. Open business menu`}
      >
        <Icon name="building" className="h-4 w-4 shrink-0 text-ew-primary" />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold text-ink">{firm.name || 'Your business'}</span>
          {noGstin ? (
            <span className="block truncate text-[11px] font-semibold tracking-wide text-ew-secondary">+ Add GSTIN</span>
          ) : (
            <span className="block truncate text-[11px] tracking-wide text-ink-faint">{store.activeGstin || 'Choose GSTIN'}</span>
          )}
        </span>
        <Icon name="chevronDown" className="h-4 w-4 shrink-0 text-ink-faint" />
      </button>
      {open ? (
        <div className="absolute left-0 top-full z-50 mt-1 w-[min(92vw,360px)] rounded-2xl border border-ew-line bg-white p-1.5 shadow-lift" role="menu">
          {noGstin ? (
            <div className="px-3 py-2.5">
              <p className="text-sm font-semibold text-ink">No GSTIN added</p>
              <p className="mt-0.5 text-xs text-ink-soft">Invoices work without it. E-way bills need your GSTIN and the portal API login.</p>
            </div>
          ) : (
            <ul role="listbox" aria-label="GST registrations">
              {registrations.map((registration) => {
                const selected = registration.gstin.toUpperCase() === store.activeGstin.toUpperCase();
                return (
                  <li key={registration.gstin}>
                    <button role="option" aria-selected={selected} onClick={() => { void store.setActiveGstin(registration.gstin); setOpen(false); }} className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-ew-bg ${selected ? 'bg-ew-mint' : ''}`}>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-ink">{firmFor(business, registration.gstin).name}</span>
                        <span className="block text-xs text-ink-faint">{registration.gstin} · {registration.state || 'State not set'}</span>
                      </span>
                      {selected ? <Icon name="check" className="h-4 w-4 text-ew-primary" /> : null}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          <div className="mt-1 border-t border-ew-line pt-1">
            {noGstin ? (
              <Link href="/app/setup?addGstin=1" onClick={close} role="menuitem" className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-ew-primary hover:bg-ew-bg"><Icon name="plus" className="h-4 w-4" />Add GSTIN</Link>
            ) : (
              <Link href="/app/api-login" onClick={close} role="menuitem" className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-ink hover:bg-ew-bg"><Icon name="key" className="h-4 w-4" />E-way bill API login</Link>
            )}
            <Link href="/app/setup" onClick={close} role="menuitem" className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-ink hover:bg-ew-bg"><Icon name="building" className="h-4 w-4" />Edit business details</Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}
