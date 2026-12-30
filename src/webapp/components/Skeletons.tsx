import type { ReactNode } from 'react';
import { Icon } from '../ui';

/*
 * What stands where the page will be while it loads: grey shapes of the same sizes, so nothing jumps when it comes.
 * Nothing here reads the account: these show before it is known who is signed in.
 */

const Block = ({ className }: { className: string }) => <span className={`block bg-ew-line ${className.includes('rounded') ? '' : 'rounded-lg'} ${className}`} />;
const CARD = 'rounded-2xl border border-ew-line bg-white';

function Loading({ className = '', children }: { className?: string; children: ReactNode }) {
  return (
    <div role="status" className={className}>
      <span className="sr-only">Loading…</span>
      <div aria-hidden className="contents motion-safe:[&>*]:animate-pulse">{children}</div>
    </div>
  );
}

/** The header (AppHeader) with only the menu button working. */
export function HeaderSkeleton({ onMenu }: { onMenu: () => void }) {
  const search = (
    <div className="flex h-11 w-full items-center gap-3 rounded-xl border border-ew-line bg-ew-bg px-3.5 text-[15px] text-ink-faint">
      <Icon name="search" className="h-5 w-5 shrink-0" /><span className="truncate">Search invoices, parties or GSTIN…</span>
    </div>
  );
  return (
    <header className="sticky top-0 z-30 border-b border-ew-line bg-white">
      <div className="flex h-16 items-center gap-2 px-3 sm:gap-3 sm:px-5 lg:h-20 lg:px-6">
        <button className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-ink hover:bg-ew-bg" onClick={onMenu} aria-label="Toggle menu"><Icon name="menu" className="h-6 w-6" /></button>
        <div className="hidden min-w-0 max-w-[560px] flex-1 md:block" aria-hidden>{search}</div>
        <div className="flex-1 md:hidden" />
        <Block className="hidden h-12 w-[240px] rounded-xl xl:block" />
        <Block className="h-8 w-24 shrink-0 rounded-full" />
        <span className="hidden h-11 w-11 shrink-0 sm:block" />
        <span className="grid h-11 w-11 shrink-0 place-items-center text-ink" aria-hidden><Icon name="bell" className="h-6 w-6" /></span>
        <Block className="ml-1 h-10 w-10 shrink-0 rounded-full" />
      </div>
      <div className="grid gap-2 border-t border-ew-line px-3 py-2 sm:px-5 xl:hidden" aria-hidden>
        <div className="md:hidden">{search}</div>
        <Block className="h-[50px] w-full rounded-xl" />
      </div>
    </header>
  );
}

/** A page of the web app: four tiles, a wide card and a list. */
export function PageSkeleton() {
  return (
    <Loading className="grid gap-4 lg:gap-5">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4 xl:gap-4">
        {[0, 1, 2, 3].map((item) => (
          <div key={item} className={`flex items-center gap-4 p-4 sm:p-5 ${CARD}`}>
            <Block className="h-12 w-12 shrink-0 rounded-full sm:h-14 sm:w-14" />
            <span className="grid flex-1 gap-2"><Block className="h-6 w-24" /><Block className="h-4 w-32 max-w-full" /></span>
          </div>
        ))}
      </div>
      <div className={`grid gap-4 p-5 sm:p-7 ${CARD}`}>
        <Block className="h-7 w-72 max-w-full" />
        <Block className="h-4 w-full max-w-xl" />
        <span className="flex flex-wrap gap-3"><Block className="h-12 w-52 rounded-xl" /><Block className="h-12 w-52 rounded-xl" /></span>
      </div>
      <div className={`grid gap-4 p-5 ${CARD}`}>
        {[0, 1, 2, 3].map((item) => <span key={item} className="flex items-center gap-3"><Block className="h-9 w-9 shrink-0 rounded-full" /><Block className="h-4 w-full max-w-md" /></span>)}
      </div>
    </Loading>
  );
}

/** One of the app's screens: its title bar and a list. */
export function AppScreenSkeleton({ title }: { title: string }) {
  return (
    <div className="flex h-full w-full flex-col bg-ew-bg text-left">
      <p className="flex h-[62px] shrink-0 items-center border-b border-ew-line bg-white px-[18px] text-xl font-bold text-ink">{title}</p>
      <Loading className="grid min-h-0 w-full max-w-[1100px] flex-1 content-start gap-3 overflow-hidden p-4 sm:p-5">
        <Block className="h-12 w-full rounded-xl" />
        <span className="flex gap-2"><Block className="h-9 w-24 rounded-full" /><Block className="h-9 w-24 rounded-full" /><Block className="h-9 w-24 rounded-full" /></span>
        {[0, 1, 2, 3, 4].map((item) => (
          <div key={item} className={`flex items-center gap-4 p-4 ${CARD}`}>
            <Block className="h-12 w-12 shrink-0 rounded-xl" />
            <span className="grid flex-1 gap-2"><Block className="h-4 w-48 max-w-full" /><Block className="h-3.5 w-32 max-w-full" /></span>
            <Block className="h-5 w-16 shrink-0" />
          </div>
        ))}
      </Loading>
    </div>
  );
}
