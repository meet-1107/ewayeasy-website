import Link from 'next/link';
import type { ReactNode } from 'react';
import Breadcrumbs, { type Crumb } from './Breadcrumbs';
import JsonLd from './JsonLd';
import SignInCTA, { SignInButton } from './SignInCTA';
import VideoEmbed from './VideoEmbed';
import { BlogCover } from './AppGraphics';
import type { Doc } from '@/lib/content';
import { formatDate } from '@/lib/content';
import { AUTHOR } from '@/lib/site';
import { ORG_ID, faqLd } from '@/lib/seo';
import { OFFER_TEXT } from '@/lib/offer';
import { articleCta, splitForCta, type ArticleCta } from '@/lib/article-cta';
import PlayLink from './PlayLink';

export default function ArticleLayout({
  doc, crumbs, category, eyebrow, placement, updateHistory, after,
}: {
  doc: Doc;
  crumbs: Crumb[];
  category: string;
  eyebrow: ReactNode;
  placement: string;
  updateHistory?: { date: string; note: string }[];
  after?: ReactNode;
}) {
  const mid = splitForCta(doc.html);
  const cta = articleCta(doc.slug, category);
  const updated = Boolean(doc.updatedAt) && doc.updatedAt !== doc.publishedAt;
  return (
    <article>
      {doc.faq.length > 0 && <JsonLd data={faqLd(doc.faq)} />}
      {doc.video && (
        <JsonLd
          data={{
            '@context': 'https://schema.org',
            '@type': 'VideoObject',
            name: doc.video.title,
            description: doc.video.description,
            thumbnailUrl: [`https://i.ytimg.com/vi/${doc.video.id}/hqdefault.jpg`],
            uploadDate: doc.video.uploadDate,
            duration: doc.video.duration,
            embedUrl: `https://www.youtube.com/embed/${doc.video.id}`,
            publisher: { '@id': ORG_ID },
          }}
        />
      )}
      <header className="bg-white">
        <div className="container grid grid-cols-1 items-center gap-10 py-10 md:py-14 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <div>
            <Breadcrumbs crumbs={crumbs} />
            <div className="mt-6">{eyebrow}</div>
            <h1 className="mt-3 font-display text-3xl font-extrabold leading-tight text-ink md:text-[44px]">{doc.title}</h1>
            {doc.excerpt && <p className="mt-4 text-lg leading-8 text-ink-soft">{doc.excerpt}</p>}
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm text-ink-soft">
              <Link href={`/authors/${AUTHOR.slug}`} className="flex items-center gap-2.5">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-brand-700 font-display font-bold text-white" aria-hidden>BA</span>
                <span>
                  <span className="block font-semibold text-ink hover:underline">{AUTHOR.name}</span>
                  <span className="text-xs text-ink-faint">{AUTHOR.role}</span>
                </span>
              </Link>
              {/* One date in the byline: the last real content update (or the publication date if never updated).
                  The first-publication date is in the "Written by" box at the end and in the JSON-LD. */}
              {updated ? (
                <span>Updated <time dateTime={doc.updatedAt}>{formatDate(doc.updatedAt)}</time></span>
              ) : (
                <span>Published <time dateTime={doc.publishedAt}>{formatDate(doc.publishedAt)}</time></span>
              )}
              <span>{doc.readingMinutes} min read</span>
            </div>
            {doc.verifiedAt && (
              <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700">
                <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden><path d="m3.5 8.5 3 3 6-7" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" /></svg>
                Last verified against official sources: {formatDate(doc.verifiedAt)}
              </p>
            )}
            <p className="mt-3 text-xs text-ink-faint">
              Drafted with AI assistance, edited and fact-checked by a person.{' '}
              <Link href="/how-we-create-content" className="underline hover:text-brand-700">How we write and check our guides</Link>
            </p>
          </div>
          <div className="overflow-hidden rounded-3xl shadow-lift">
            {doc.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={doc.image} alt={doc.imageAlt ?? doc.title} width={1280} height={720} fetchPriority="high" className="aspect-video h-auto w-full object-cover" />
            ) : (
              <BlogCover category={category} title={doc.imageAlt ?? doc.title} className="h-full w-full" />
            )}
          </div>
        </div>
      </header>

      <div className="container grid grid-cols-1 gap-12 py-12 lg:grid-cols-[minmax(0,1fr)_260px]">
        <div className="min-w-0 max-w-3xl">
          {doc.toc.length > 2 && (
            <details className="mb-8 rounded-2xl border border-brand-900/10 bg-white p-4 lg:hidden">
              <summary className="cursor-pointer font-semibold">Table of contents</summary>
              <Toc doc={doc} />
            </details>
          )}
          {doc.video && <VideoEmbed video={doc.video} />}
          {mid ? (
            <>
              <div className="prose-content" dangerouslySetInnerHTML={{ __html: mid[0] }} />
              <MidArticleCta category={category} cta={cta} placement={`${placement}_mid`} />
              <div className="prose-content" dangerouslySetInnerHTML={{ __html: mid[1] }} />
            </>
          ) : (
            <div className="prose-content" dangerouslySetInnerHTML={{ __html: doc.html }} />
          )}

          {doc.faq.length > 0 && (
            <section className="mt-14" aria-labelledby="faq">
              <h2 id="faq" className="font-display text-2xl font-bold">Frequently asked questions</h2>
              <div className="mt-5 divide-y divide-brand-900/10 rounded-2xl border border-brand-900/10 bg-white">
                {doc.faq.map((f) => (
                  <details key={f.q} className="group p-5">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-ink">
                      {f.q}
                      <span className="text-brand-500 transition group-open:rotate-45" aria-hidden>+</span>
                    </summary>
                    <p className="mt-3 leading-7 text-ink-soft">{f.a}</p>
                  </details>
                ))}
              </div>
            </section>
          )}

          {doc.sources.length > 0 && (
            <section className="mt-12 rounded-2xl border border-brand-900/10 bg-white p-6" aria-labelledby="sources">
              <h2 id="sources" className="font-display text-lg font-bold">Sources and references</h2>
              <ul className="mt-3 space-y-2 text-sm">
                {doc.sources.map((s) => (
                  <li key={s.url + s.title}>
                    <a href={s.url} target="_blank" rel="noopener noreferrer" className="font-medium text-brand-700 underline underline-offset-2">{s.title}</a>
                    <span className="ml-2 break-all text-ink-faint">{s.url.replace(/^https?:\/\//, '').replace(/\/$/, '')}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-xs leading-5 text-ink-faint">
                This article is general information, not tax or legal advice. GST and e-way bill requirements depend on the transaction,
                applicable notifications and state-specific provisions. Check the official portals before you rely on it.
              </p>
            </section>
          )}

          {updateHistory && updateHistory.length > 0 && (
            <section className="mt-8 rounded-2xl border border-brand-900/10 bg-white p-6" aria-labelledby="history">
              <h2 id="history" className="font-display text-lg font-bold">Editorial update history</h2>
              <ol className="mt-3 space-y-2 text-sm">
                {updateHistory.map((h) => (
                  <li key={h.date + h.note} className="flex gap-3">
                    <time dateTime={h.date} className="shrink-0 font-semibold text-ink">{formatDate(h.date)}</time>
                    <span className="text-ink-soft">{h.note}</span>
                  </li>
                ))}
              </ol>
            </section>
          )}

          <div className="mt-12 flex items-start gap-4 rounded-2xl bg-brand-50 p-6">
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-brand-700 font-display text-lg font-bold text-white" aria-hidden>BA</span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">Written by</p>
              <Link href={`/authors/${AUTHOR.slug}`} className="font-display text-lg font-bold text-ink hover:underline">{AUTHOR.name}</Link>
              <p className="mt-1 text-sm leading-6 text-ink-soft">{AUTHOR.bio}</p>
              <p className="mt-2 text-xs text-ink-faint">
                First published <time dateTime={doc.publishedAt}>{formatDate(doc.publishedAt)}</time>
                {updated && (
                  <>
                    {' · '}Last updated <time dateTime={doc.updatedAt}>{formatDate(doc.updatedAt)}</time>
                  </>
                )}
              </p>
              <Link href="/how-we-create-content" className="mt-2 inline-block text-sm font-semibold text-brand-700 underline">How we create content</Link>
            </div>
          </div>

          <div className="mt-12">
            <SignInCTA
              variant="banner"
              placement={`${placement}_end`}
              title={cta.endTitle}
              label={cta.label}
              text="E-Way Easy works on your desktop and your Android phone with one account. Create the GST invoice, review Part A and Part B, and generate on the official e-way bill system."
              secondary={{ href: '/download', label: 'Android app' }}
            />
          </div>
        </div>

        <aside className="hidden lg:block">
          <div className="sticky top-24 space-y-6">
            {doc.toc.length > 0 && (
              <nav aria-label="Table of contents" className="rounded-2xl border border-brand-900/10 bg-white p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-ink-faint">On this page</p>
                <Toc doc={doc} />
              </nav>
            )}
            <div className="rounded-2xl bg-brand-900 p-5 text-white">
              <p className="font-display font-bold">E-Way Easy</p>
              <p className="mt-1 text-sm text-brand-100/80">Sales invoice to e-way bill in one flow, on desktop or Android.</p>
              <SignInButton placement="article_sidebar" label="Start free" className="mt-4 w-full justify-center" />
              <p className="mt-2 text-xs text-brand-100/70">Invoices free · No mobile number needed</p>
              <PlayLink placement="article_sidebar" className="mt-3 block text-center text-xs font-semibold text-amber-300 underline">Get the Android app</PlayLink>
            </div>
          </div>
        </aside>
      </div>
      {after}
    </article>
  );
}

/** Mid-article card: a descriptive link to the matching product page plus the sign-in button. */
function MidArticleCta({ category, cta, placement }: { category: string; cta: ArticleCta; placement: string }) {
  const invoice = category === 'invoicing' || category === 'gst-compliance';
  return (
    <aside className="no-print my-10 rounded-3xl border border-amber-300 bg-amber-50/70 p-5 md:p-6" aria-label="E-Way Easy">
      <p className="font-display text-lg font-bold text-ink">
        {cta.title}
      </p>
      <p className="mt-1 text-[15px] leading-7 text-ink-soft">
        {invoice ? (
          <>Make the bill with our <Link href="/invoice-generator" className="font-semibold text-brand-700 underline">free GST invoice generator</Link>, or sign in to keep invoices, buyers and products and turn any invoice into an e-way bill with the <Link href="/eway-bill-generator" className="font-semibold text-brand-700 underline">E-Way Easy e-way bill generator</Link>.</>
        ) : (
          <>The <Link href="/eway-bill-generator" className="font-semibold text-brand-700 underline">E-Way Easy e-way bill generator</Link> fills Part A from your <Link href="/invoice-generator" className="font-semibold text-brand-700 underline">GST sales invoice</Link> and the distance from the PIN codes, generates many at once with <Link href="/bulk-eway-bill-generation" className="font-semibold text-brand-700 underline">bulk generation</Link>, and lets you update Part B, extend or cancel later.</>
        )}
      </p>
      {cta.feature && !['/eway-bill-generator', '/invoice-generator'].includes(cta.feature.href) ? (
        <p className="mt-2 text-sm"><Link href={cta.feature.href} className="font-semibold text-brand-700 underline">{cta.feature.label}</Link></p>
      ) : null}
      <div className="mt-4"><SignInButton placement={placement} label={cta.label} /></div>
      <p className="mt-2 text-xs text-ink-faint">{OFFER_TEXT.friction}</p>
    </aside>
  );
}

function Toc({ doc }: { doc: Doc }) {
  return (
    <ol className="mt-3 space-y-1.5 text-sm">
      {doc.toc.map((t) => (
        <li key={t.id} className={t.depth === 3 ? 'pl-3' : ''}>
          <a href={`#${t.id}`} className={`block leading-5 hover:text-brand-700 ${t.depth === 3 ? 'text-ink-faint' : 'text-ink-soft'}`}>{t.text}</a>
        </li>
      ))}
    </ol>
  );
}
