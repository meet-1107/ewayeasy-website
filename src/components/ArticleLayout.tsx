import Link from 'next/link';
import type { ReactNode } from 'react';
import Breadcrumbs, { type Crumb } from './Breadcrumbs';
import JsonLd from './JsonLd';
import DispatchChecklist from './DispatchChecklist';
import SignInCTA, { SignInButton } from './SignInCTA';
import VideoEmbed from './VideoEmbed';
import { BlogCover } from './AppGraphics';
import type { Doc } from '@/lib/content';
import { formatDate } from '@/lib/content';
import { AUTHOR } from '@/lib/site';
import { ORG_ID, faqLd } from '@/lib/seo';
import { OFFER_TEXT, OFFER_TEXT_HI } from '@/lib/offer';
import { articleCta, splitForCta, type ArticleCta } from '@/lib/article-cta';
import PlayLink from './PlayLink';
import EwbFixChecker from './tools/EwbFixChecker';
import { HINDI, LOCALE, hasHindi, localePath } from '@/lib/locale';

/** The fixed words around an article, in English and in Hindi (for the /hi/ pages). */
// hindi:off
const LABELS = {
  en: {
    locale: 'en-IN' as const,
    other: 'इसे हिंदी में पढ़ें',
    otherLang: 'hi-IN',
    home: 'Home',
    updated: 'Updated',
    published: 'Published',
    minRead: (n: number) => `${n} min read`,
    verified: 'Last verified against official sources:',
    aiNote: 'Drafted with AI assistance, edited and fact-checked by a person.',
    howWeWrite: 'How we write and check our guides',
    tocMobile: 'Table of contents',
    tocAside: 'On this page',
    faq: 'Frequently asked questions',
    sources: 'Sources and references',
    disclaimer: 'This article is general information, not tax or legal advice. GST and e-way bill requirements depend on the transaction, applicable notifications and state-specific provisions. Check the official portals before you rely on it.',
    history: 'Editorial update history',
    writtenBy: 'Written by',
    firstPublished: 'First published',
    lastUpdated: 'Last updated',
    howWeCreate: 'How we create content',
    authorRole: AUTHOR.role,
    authorBio: AUTHOR.bio,
    bannerText: 'EwayEasy works on your desktop and your Android phone with one account. Create the GST invoice, review Part A and Part B, and generate on the official e-way bill system.',
    android: 'Android app',
    sideText: 'Sales invoice to e-way bill in one flow, on desktop or Android.',
    sideButton: 'Start free',
    sideNote: OFFER_TEXT.trial,
    sidePlay: 'Get the Android app',
    friction: OFFER_TEXT.friction,
  },
  hi: {
    locale: 'hi-IN' as const,
    other: 'Read this in English',
    otherLang: 'en-IN',
    home: 'होम',
    updated: 'अपडेट',
    published: 'प्रकाशित',
    minRead: (n: number) => `पढ़ने में ${n} मिनट`,
    verified: 'आधिकारिक स्रोतों से आख़िरी बार जाँचा गया:',
    aiNote: 'यह हिंदी पेज AI की मदद से अंग्रेज़ी गाइड से लिखा गया है। इसमें वही तथ्य हैं जो अंग्रेज़ी गाइड में हैं, जिसे एक व्यक्ति ने संपादित किया और जाँचा है।',
    howWeWrite: 'हम गाइड कैसे लिखते और जाँचते हैं (अंग्रेज़ी में)',
    tocMobile: 'इस पेज में',
    tocAside: 'इस पेज में',
    faq: 'अक्सर पूछे जाने वाले सवाल',
    sources: 'स्रोत और संदर्भ',
    disclaimer: 'यह लेख सामान्य जानकारी है, टैक्स या कानूनी सलाह नहीं। GST और ई-वे बिल की ज़रूरतें लेन-देन, लागू नोटिफ़िकेशन और राज्य के नियमों पर निर्भर करती हैं। इस पर भरोसा करने से पहले आधिकारिक पोर्टल देख लें।',
    history: 'संपादन का इतिहास',
    writtenBy: 'लेखक',
    firstPublished: 'पहली बार प्रकाशित',
    lastUpdated: 'आख़िरी अपडेट',
    howWeCreate: 'हम कंटेंट कैसे बनाते हैं (अंग्रेज़ी में)',
    authorRole: 'लेखक, EwayEasy',
    authorBio: `${AUTHOR.name} ई-वे बिल, GST इनवॉइस और रोज़ के कंप्लायंस काम पर EwayEasy की गाइड लिखते और संपादित करते हैं, भारत के मैन्युफ़ैक्चरर, होलसेलर और व्यापारियों के लिए। ड्राफ़्ट AI की मदद से बनते हैं। अंग्रेज़ी गाइड के तथ्य आधिकारिक GST और ई-वे बिल स्रोतों से जाँचे जाते हैं, और हर कंप्लायंस लेख पर "आख़िरी बार जाँचा गया" की तारीख होती है।`,
    bannerText: 'EwayEasy आपके डेस्कटॉप और Android फ़ोन पर एक ही अकाउंट से चलता है। GST इनवॉइस बनाएँ, Part A और Part B जाँचें, और आधिकारिक ई-वे बिल सिस्टम पर जनरेट करें।',
    android: 'Android ऐप',
    sideText: 'सेल्स इनवॉइस से ई-वे बिल तक, एक ही फ़्लो में, डेस्कटॉप या Android पर।',
    sideButton: 'मुफ़्त शुरू करें',
    sideNote: '1 महीना मुफ़्त',
    sidePlay: 'Android ऐप डाउनलोड करें',
    friction: OFFER_TEXT_HI.friction,
  },
};
// hindi:on
type Lang = keyof typeof LABELS;

/** Interactive parts a guide can place in its text with a line <!-- embed:name -->. */
const EMBEDS: Record<string, ReactNode> = {
  'mistake-checker': <EwbFixChecker />,
  'dispatch-checklist': <DispatchChecklist headingLevel="h3" className="my-10" />,
};

function Prose({ html }: { html: string }) {
  // Splitting on the marker leaves its name at every odd place.
  return html.split(/<!-- embed:([a-z-]+) -->/).map((part, i) => (i % 2 ? <div key={i}>{EMBEDS[part]}</div> : <div key={i} className="prose-content" dangerouslySetInnerHTML={{ __html: part }} />));
}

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
  const lang: Lang = LOCALE;
  const L = LABELS[lang];
  const hi = lang === 'hi';
  const mid = splitForCta(doc.html);
  const cta = doc.cta ?? articleCta(doc.slug, category);
  // The same article in the other language, under the byline: a plain link, the two are separate builds.
  const path = crumbs.at(-1)?.href ?? '/';
  const updated = Boolean(doc.updatedAt) && doc.updatedAt !== doc.publishedAt;
  const date = (iso: string) => formatDate(iso, L.locale);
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
            <Breadcrumbs crumbs={crumbs} homeLabel={L.home} />
            <div className="mt-6">{eyebrow}</div>
            <h1 className="mt-3 font-display text-3xl font-extrabold leading-tight text-ink md:text-[44px]">{doc.title}</h1>
            {doc.excerpt && <p className="mt-4 text-lg leading-8 text-ink-soft">{doc.excerpt}</p>}
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm text-ink-soft">
              <Link href={`/authors/${AUTHOR.slug}`} className="flex items-center gap-2.5">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-brand-700 font-display font-bold text-white" aria-hidden>BA</span>
                <span>
                  <span className="block font-semibold text-ink hover:underline">{AUTHOR.name}</span>
                  <span className="text-xs text-ink-faint">{L.authorRole}</span>
                </span>
              </Link>
              {/* One date in the byline: the last real content update (or the publication date if never updated).
                  The first-publication date is in the "Written by" box at the end and in the JSON-LD. */}
              {updated ? (
                <span>{L.updated} <time dateTime={doc.updatedAt}>{date(doc.updatedAt)}</time></span>
              ) : (
                <span>{L.published} <time dateTime={doc.publishedAt}>{date(doc.publishedAt)}</time></span>
              )}
              <span>{L.minRead(doc.readingMinutes)}</span>
              {hasHindi(path) && (
                <a href={HINDI ? path : localePath(path, 'hi')} hrefLang={L.otherLang} lang={L.otherLang} className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 font-semibold text-brand-700 ring-1 ring-amber-300 transition hover:bg-amber-100">
                  {L.other} <span aria-hidden>→</span>
                </a>
              )}
            </div>
            {doc.verifiedAt && (
              <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700">
                <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden><path d="m3.5 8.5 3 3 6-7" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" /></svg>
                {L.verified} {date(doc.verifiedAt)}
              </p>
            )}
            <p className="mt-3 text-xs text-ink-faint">
              {L.aiNote}{' '}
              <Link href="/how-we-create-content" className="underline hover:text-brand-700">{L.howWeWrite}</Link>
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
              <summary className="cursor-pointer font-semibold">{L.tocMobile}</summary>
              <Toc doc={doc} />
            </details>
          )}
          {doc.video && <VideoEmbed video={doc.video} />}
          {mid ? (
            <>
              <Prose html={mid[0]} />
              <MidArticleCta category={category} cta={cta} placement={`${placement}_mid`} lang={lang} />
              <Prose html={mid[1]} />
            </>
          ) : (
            <Prose html={doc.html} />
          )}

          {doc.faq.length > 0 && (
            <section className="mt-14" aria-labelledby="faq">
              <h2 id="faq" className="font-display text-2xl font-bold">{L.faq}</h2>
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
              <h2 id="sources" className="font-display text-lg font-bold">{L.sources}</h2>
              <ul className="mt-3 space-y-2 text-sm">
                {doc.sources.map((s) => (
                  <li key={s.url + s.title}>
                    <a href={s.url} target="_blank" rel="noopener noreferrer" className="font-medium text-brand-700 underline underline-offset-2">{s.title}</a>
                    <span className="ml-2 break-all text-ink-faint">{s.url.replace(/^https?:\/\//, '').replace(/\/$/, '')}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-xs leading-5 text-ink-faint">
                {L.disclaimer}
              </p>
            </section>
          )}

          {updateHistory && updateHistory.length > 0 && (
            <section className="mt-8 rounded-2xl border border-brand-900/10 bg-white p-6" aria-labelledby="history">
              <h2 id="history" className="font-display text-lg font-bold">{L.history}</h2>
              <ol className="mt-3 space-y-2 text-sm">
                {updateHistory.map((h) => (
                  <li key={h.date + h.note} className="flex gap-3">
                    <time dateTime={h.date} className="shrink-0 font-semibold text-ink">{date(h.date)}</time>
                    <span className="text-ink-soft">{h.note}</span>
                  </li>
                ))}
              </ol>
            </section>
          )}

          <div className="mt-12 flex items-start gap-4 rounded-2xl bg-brand-50 p-6">
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-brand-700 font-display text-lg font-bold text-white" aria-hidden>BA</span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">{L.writtenBy}</p>
              <Link href={`/authors/${AUTHOR.slug}`} className="font-display text-lg font-bold text-ink hover:underline">{AUTHOR.name}</Link>
              <p className="mt-1 text-sm leading-6 text-ink-soft">{L.authorBio}</p>
              <p className="mt-2 text-xs text-ink-faint">
                {L.firstPublished} <time dateTime={doc.publishedAt}>{date(doc.publishedAt)}</time>
                {updated && (
                  <>
                    {' · '}{L.lastUpdated} <time dateTime={doc.updatedAt}>{date(doc.updatedAt)}</time>
                  </>
                )}
              </p>
              <Link href="/how-we-create-content" className="mt-2 inline-block text-sm font-semibold text-brand-700 underline">{L.howWeCreate}</Link>
            </div>
          </div>

          <div className="mt-12">
            <SignInCTA
              variant="banner"
              placement={`${placement}_end`}
              title={cta.endTitle}
              label={cta.label}
              text={L.bannerText}
              secondary={{ href: '/download', label: L.android }}
            />
          </div>
        </div>

        <aside className="hidden lg:block">
          <div className="sticky top-24 space-y-6">
            {doc.toc.length > 0 && (
              <nav aria-label="Table of contents" className="rounded-2xl border border-brand-900/10 bg-white p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-ink-faint">{L.tocAside}</p>
                <Toc doc={doc} />
              </nav>
            )}
            <div className="rounded-2xl bg-brand-900 p-5 text-white">
              <p className="font-display font-bold">EwayEasy</p>
              <p className="mt-1 text-sm text-brand-100/80">{L.sideText}</p>
              <SignInButton placement={hi ? 'article_sidebar_hi' : 'article_sidebar'} label={L.sideButton} className="mt-4 w-full justify-center" />
              <p className="mt-2 text-xs text-brand-100/70">{L.sideNote}</p>
              <PlayLink placement={hi ? 'article_sidebar_hi' : 'article_sidebar'} className="mt-3 block text-center text-xs font-semibold text-amber-300 underline">{L.sidePlay}</PlayLink>
            </div>
          </div>
        </aside>
      </div>
      {after}
    </article>
  );
}

/** Mid-article card: a descriptive link to the matching product page plus the sign-in button. */
function MidArticleCta({ category, cta, placement, lang = 'en' }: { category: string; cta: ArticleCta; placement: string; lang?: Lang }) {
  const invoice = category === 'invoicing' || category === 'gst-compliance';
  if (lang === 'hi') return <MidArticleCtaHi invoice={invoice} cta={cta} placement={placement} />;
  // hindi:off
  return (
    <aside className="no-print my-10 rounded-3xl border border-amber-300 bg-amber-50/70 p-5 md:p-6" aria-label="EwayEasy">
      <p className="font-display text-lg font-bold text-ink">
        {cta.title}
      </p>
      <p className="mt-1 text-[15px] leading-7 text-ink-soft">
        {invoice ? (
          <>Make the bill with our <Link href="/invoice-generator" className="font-semibold text-brand-700 underline">free GST invoice generator</Link>, or sign in to keep invoices, buyers and products and turn any invoice into an e-way bill with the <Link href="/eway-bill-generator" className="font-semibold text-brand-700 underline">EwayEasy e-way bill generator</Link>.</>
        ) : (
          <>The <Link href="/eway-bill-generator" className="font-semibold text-brand-700 underline">EwayEasy e-way bill generator</Link> fills Part A from your <Link href="/invoice-generator" className="font-semibold text-brand-700 underline">GST sales invoice</Link> and the distance from the PIN codes, generates many at once with <Link href="/bulk-eway-bill-generation" className="font-semibold text-brand-700 underline">bulk generation</Link>, and lets you update Part B, extend or cancel later.</>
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

// hindi:on
/** The same card for the /hi/ pages. It states only what the English card states. */
function MidArticleCtaHi({ invoice, cta, placement }: { invoice: boolean; cta: ArticleCta; placement: string }) {
  const a = 'font-semibold text-brand-700 underline';
  return (
    <aside className="no-print my-10 rounded-3xl border border-amber-300 bg-amber-50/70 p-5 md:p-6" aria-label="EwayEasy">
      <p className="font-display text-lg font-bold text-ink">{cta.title}</p>
      <p className="mt-1 text-[15px] leading-7 text-ink-soft">
        {invoice ? (
          <>हमारे <Link href="/invoice-generator" className={a}>मुफ़्त GST इनवॉइस जनरेटर</Link> से बिल बनाएँ, या साइन इन करके इनवॉइस, खरीदार और प्रोडक्ट सेव रखें और किसी भी इनवॉइस से <Link href="/eway-bill-generator" className={a}>EwayEasy ई-वे बिल जनरेटर</Link> में ई-वे बिल बनाएँ।</>
        ) : (
          <><Link href="/eway-bill-generator" className={a}>EwayEasy का ई-वे बिल जनरेटर</Link> आपके <Link href="/invoice-generator" className={a}>GST सेल्स इनवॉइस</Link> से Part A भरता है और PIN कोड से दूरी निकालता है, <Link href="/bulk-eway-bill-generation" className={a}>बल्क जनरेशन</Link> से एक साथ कई ई-वे बिल बनाता है, और बाद में Part B अपडेट, एक्सटेंड या कैंसिल करने देता है।</>
        )}
      </p>
      {cta.feature && !['/eway-bill-generator', '/invoice-generator'].includes(cta.feature.href) ? (
        <p className="mt-2 text-sm"><Link href={cta.feature.href} className={a}>{cta.feature.label}</Link></p>
      ) : null}
      <div className="mt-4"><SignInButton placement={placement} label={cta.label} /></div>
      <p className="mt-2 text-xs text-ink-faint">{LABELS.hi.friction}</p>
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
