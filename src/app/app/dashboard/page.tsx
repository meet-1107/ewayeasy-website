'use client';
import Link from 'next/link';
import { useMemo } from 'react';
import { SUPPORT_EMAIL, SUPPORT_WHATSAPP } from '@/lib/site';
import { useStore, useScopedRecords } from '@/webapp/store';
import { financialYear, formatDate, formatInr, invoiceTotals, istDate, liveEwbStatus, relativeTime, today } from '@/webapp/shared/domain';
import { ledgerSign } from '@/webapp/shared/ledger';
import StatCard from '@/webapp/components/StatCard';
import QuickActionCard from '@/webapp/components/QuickActionCard';
import { EWayBillPreview, RecentActivity, type ActivityItem } from '@/webapp/components/Documents';
import { GoldButton, PrimaryButton, SecondaryButton } from '@/webapp/components/Buttons';
import { PlanBanner } from '@/webapp/components/PlanParts';
import { Icon, Notice, plural } from '@/webapp/ui';

export default function DashboardPage() {
  const store = useStore();
  const { invoices, ewbs } = useScopedRecords();
  const fy = financialYear(today());

  // Current financial year, selected GSTIN. Drafts are not sales yet (same rules as the app's dashboard).
  const stats = useMemo(() => {
    const inYear = (date: string) => date >= fy.from && date <= fy.to;
    const fyInvoices = invoices.filter((invoice) => inYear(invoice.invoiceDate));
    const issued = fyInvoices.filter((invoice) => invoice.status !== 'draft');
    const fyEwbs = ewbs.filter((ewb) => inYear(istDate(ewb.generatedAt)));
    return {
      invoiceCount: fyInvoices.length,
      issuedCount: issued.length,
      drafts: fyInvoices.length - issued.length,
      sales: issued.reduce((sum, invoice) => sum + ledgerSign(invoice) * invoiceTotals(invoice).total, 0),
      ewbCount: fyEwbs.filter((ewb) => liveEwbStatus(ewb) !== 'cancelled').length,
      cancelled: fyEwbs.filter((ewb) => liveEwbStatus(ewb) === 'cancelled').length,
    };
  }, [invoices, ewbs, fy.from, fy.to]);

  const activity = useMemo<ActivityItem[]>(() => {
    const items: ActivityItem[] = [
      ...invoices.map((invoice) => ({
        key: `i-${invoice.id}`,
        at: invoice.updatedAt,
        title: `${invoice.status === 'draft' ? 'Draft invoice' : 'Sales invoice'} ${invoice.invoiceNumber || ''}`.trim(),
        detail: `${invoice.buyerName || 'No buyer yet'} · ${formatInr(invoiceTotals(invoice).total)}`,
        href: `/app/sales-invoice/view?id=${encodeURIComponent(invoice.id)}`,
      })),
      ...ewbs.map((ewb) => {
        const last = ewb.history[ewb.history.length - 1];
        return {
          key: `e-${ewb.id}`,
          at: last?.at ?? ewb.generatedAt,
          title: `E-way bill ${ewb.ewbNumber} · ${last?.action ?? 'Generated'}`,
          detail: ewb.buyerName,
          href: `/app/eway-bill/view?id=${encodeURIComponent(ewb.id)}`,
        };
      }),
    ];
    return items.sort((a, b) => b.at.localeCompare(a.at)).slice(0, 5);
  }, [invoices, ewbs]);

  const lastActivity = activity[0]?.at;
  const latestEwb = ewbs[0];
  // Missing or refused login: the setup checklist (OnboardingBanner) on every page asks for it.
  // Here only a saved login that the portal has not checked yet.
  const credential = store.credentials?.find((item) => item.gstin.toUpperCase() === store.activeGstin.toUpperCase());
  const verified = credential?.status === 'verified';
  const showApiBanner = Boolean(store.activeGstin && credential && credential.status !== 'verified' && credential.status !== 'refused' && store.config?.ewbCredentialsRequired !== false);

  return (
    <div className="grid gap-4 lg:gap-5">
      {showApiBanner ? (
        <Notice tone="warning" title="API login saved, not verified yet" action={<PrimaryButton href={`/app/api-login?gstin=${store.activeGstin}`} icon="key">Check API login</PrimaryButton>}>
          Your login for {store.activeGstin} is saved and will be checked by the portal on your first e-way bill, or check it now.
        </Notice>
      ) : null}
      {store.online === false ? <Notice tone="info" title="You're offline">Showing the data saved in this browser. E-way bill generation needs a connection.</Notice> : null}
      {store.storageError ? <Notice tone="danger" title="Storage problem">{store.storageError}</Notice> : null}

      {store.plan ? <PlanBanner info={store.plan} /> : null}

      {/* Tiles: real values for the selected GSTIN and the current financial year. */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4 xl:gap-4">
        <StatCard icon="list" value={stats.invoiceCount.toLocaleString('en-IN')} label="Total Invoices" note={`${fy.label}${stats.drafts ? ` · ${plural(stats.drafts, 'draft')}` : ''}`} href="/app/sales-invoice/history" />
        <StatCard icon="truck" tone="gold" value={stats.ewbCount.toLocaleString('en-IN')} label="E-Way Bills Generated" note={`${fy.label}${stats.cancelled ? ` · ${stats.cancelled} cancelled` : ''}`} href="/app/eway-bill/history" />
        <StatCard icon="rupee" value={formatInr(stats.sales, true)} label="Business Value" note={`Sales · ${fy.label} · ${plural(stats.issuedCount, 'invoice')}`} />
        <StatCard icon="calendar" tone="gold" value={lastActivity ? formatDate(lastActivity) : '—'} label="Last Activity" note={lastActivity ? relativeTime(lastActivity) : 'Nothing yet'} />
      </div>

      <div className="grid items-start gap-4 lg:gap-5 xl:grid-cols-[1fr_380px]">
        <div className="grid min-w-0 gap-4 lg:gap-5">
          {/* Hero: the two main actions. */}
          <section className="overflow-hidden rounded-2xl border border-ew-line bg-white shadow-sm">
            <div className="relative overflow-hidden bg-gradient-to-r from-ew-primary via-ew-primary to-ew-secondary px-5 py-6 text-white sm:px-7 sm:py-7">
              <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[44%] bg-[url('/images/industries/eway-bill-truck.jpg')] bg-cover bg-center md:block" aria-hidden>
                <div className="absolute inset-0 bg-gradient-to-r from-ew-primary via-ew-primary/40 to-transparent" />
              </div>
              <div className="pointer-events-none absolute bottom-0 right-[30%] hidden h-16 w-0 origin-bottom -skew-x-[30deg] border-l-[8px] border-ew-gold md:block" aria-hidden />
              <div className="relative flex max-w-xl items-start gap-3">
                <Icon name="zap" className="mt-1 h-8 w-8 shrink-0 text-ew-gold" />
                <div>
                  <h2 className="text-2xl font-bold tracking-tight sm:text-[1.7rem]">Generate E-Way Bill in One Click</h2>
                  <p className="mt-1 text-white/85">Create the sales invoice and its e-way bill together, from the same details.</p>
                </div>
              </div>
            </div>
            <div className="grid gap-4 p-4 sm:p-6">
              <div className="flex flex-wrap gap-3">
                <PrimaryButton href="/app/eway-bill/generate" icon="truck" size="lg">Generate E-Way Bill</PrimaryButton>
                <SecondaryButton href="/app/sales-invoice/create" icon="file" size="lg">Create Sales Invoice</SecondaryButton>
              </div>
              <p className="flex items-center gap-2 rounded-xl bg-ew-mint px-4 py-3 text-sm text-ink">
                <Icon name="checkCircle" className="h-5 w-5 shrink-0 text-ew-secondary" />
                {verified ? `API login verified for ${store.activeGstin}: generate e-way bills straight from your invoices.` : 'Set up the e-way bill API login once per GSTIN, then generate bills straight from your invoices.'}
              </p>
            </div>
          </section>

          <section className="rounded-2xl border border-ew-line bg-white p-4 shadow-sm sm:p-5">
            <h2 className="mb-3 flex items-center gap-2 text-lg font-bold text-ink"><Icon name="zap" className="h-5 w-5 text-ew-primary" />Quick Actions</h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              <QuickActionCard icon="truck" label="Generate E-Way Bill" href="/app/eway-bill/generate" />
              <QuickActionCard icon="filePlus" label="Create Sales Invoice" href="/app/sales-invoice/create" />
              <QuickActionCard icon="history" label="E-Way Bill History" href="/app/eway-bill/history" />
              <QuickActionCard icon="fileCheck" label="E-Invoice" href="/app/einvoice" />
              <QuickActionCard icon="exchange" label="Sales & Purchase" href="/app/sales-purchase" />
              <QuickActionCard icon="bank" label="Cash & Bank" href="/app/cash-bank" />
              <QuickActionCard icon="ledger" label="Party Ledger" href="/app/ledger" />
              <QuickActionCard icon="wallet" label="Expenses" href="/app/expenses" />
              <QuickActionCard icon="users" label="Manage Parties" href="/app/parties" />
              <QuickActionCard icon="box" label="Manage Products" href="/app/products" />
              <QuickActionCard icon="boxes" label="Stock" href="/app/stock" />
              <QuickActionCard icon="bookOpen" label="Product Catalogue" href="/app/catalogue" />
              <QuickActionCard icon="shoppingBag" label="Customer Orders" href="/app/orders" />
              <QuickActionCard icon="chart" label="Reports" href="/app/reports" />
              <QuickActionCard icon="award" label="Subscription" href="/app/plan" />
            </div>
          </section>

          <section className="rounded-2xl border border-ew-line bg-white p-4 shadow-sm sm:p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-lg font-bold text-ink"><Icon name="history" className="h-5 w-5 text-ew-primary" />Recent Activity</h2>
              {activity.length ? <Link href="/app/sales-invoice/history" className="flex items-center gap-1 text-sm font-semibold text-ew-secondary hover:underline">View All <Icon name="arrowRight" className="h-4 w-4" /></Link> : null}
            </div>
            <RecentActivity items={activity} formatAt={(iso) => formatDate(iso, true)} />
          </section>
        </div>

        <div className="grid min-w-0 gap-4 lg:gap-5">
          {/* The latest e-way bill of this GSTIN. */}
          <section className="rounded-2xl border border-ew-line bg-white p-4 shadow-sm sm:p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-lg font-bold text-ink"><Icon name="file" className="h-5 w-5 text-ew-primary" />Your E-Way Bill</h2>
              {ewbs.length ? <Link href="/app/eway-bill/history" className="flex items-center gap-1 text-sm font-semibold text-ew-secondary hover:underline">View All <Icon name="arrowRight" className="h-4 w-4" /></Link> : null}
            </div>
            {latestEwb ? (
              <Link href={`/app/eway-bill/view?id=${encodeURIComponent(latestEwb.id)}`} className="block transition hover:opacity-90"><EWayBillPreview ewb={latestEwb} compact /></Link>
            ) : (
              <div className="grid justify-items-center gap-3 rounded-xl border border-dashed border-ew-line px-4 py-8 text-center">
                <Icon name="truck" className="h-8 w-8 text-ew-secondary" />
                <p className="text-sm text-ink-soft">No e-way bills yet for this GSTIN.</p>
                <GoldButton href="/app/eway-bill/generate" icon="zap">Generate your first</GoldButton>
              </div>
            )}
          </section>

          <section className="relative overflow-hidden rounded-2xl border border-ew-mint-strong bg-ew-mint p-5">
            <Icon name="help" className="h-8 w-8 text-ew-primary" />
            <h2 className="mt-2 text-lg font-bold text-ink">Need help?</h2>
            <p className="mt-1 text-sm text-ink-soft">Our support team can help with the API login, your plan or any e-way bill question.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {SUPPORT_WHATSAPP ? <PrimaryButton href={`https://wa.me/${SUPPORT_WHATSAPP}`} external icon="chat">Chat on WhatsApp</PrimaryButton> : null}
              {SUPPORT_EMAIL ? <SecondaryButton href={`mailto:${SUPPORT_EMAIL}`} external icon="mail">E-mail support</SecondaryButton> : null}
              <SecondaryButton href="/help" icon="help">Help centre</SecondaryButton>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
