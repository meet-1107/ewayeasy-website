import Link from 'next/link';
import { notFound } from 'next/navigation';
import ArticleLayout from '@/components/ArticleLayout';
import JsonLd from '@/components/JsonLd';
import { getAllGuides, getHindiGuide, getHindiGuides, languageAlternates } from '@/lib/content';
import { absoluteUrl, articleLd, pageMeta } from '@/lib/seo';
import { AUTHOR } from '@/lib/site';

// Hindi versions of the e-way bill guides, e.g. /hi/eway-bill-cancellation (content/hi/guides).
// Each page is written by hand from its English guide; hreflang links the two both ways.
export const dynamicParams = false;
export function generateStaticParams() {
  return getHindiGuides().map((g) => ({ guide: g.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ guide: string }> }) {
  const { guide } = await params;
  const g = getHindiGuide(guide);
  if (!g) return {};
  return pageMeta({
    title: g.seoTitle ?? g.title,
    description: g.metaDescription ?? g.excerpt,
    path: `/hi/${g.slug}`,
    type: 'article',
    publishedTime: g.publishedAt,
    modifiedTime: g.updatedAt,
    image: g.image,
    authors: [AUTHOR.name],
    languages: languageAlternates(`/${g.englishSlug}`, `/hi/${g.slug}`),
    locale: 'hi_IN',
  });
}

export default async function HindiGuidePage({ params }: { params: Promise<{ guide: string }> }) {
  const { guide } = await params;
  const g = getHindiGuide(guide);
  if (!g) notFound();
  const hindi = getHindiGuides();
  const english = getAllGuides();
  // Related guides: the Hindi version where one exists, otherwise the English guide (marked as English).
  const related = g.related
    .map((s) => {
      const h = hindi.find((x) => x.englishSlug === s && x.slug !== g.slug);
      if (h) return { href: `/hi/${h.slug}`, title: h.title, excerpt: h.excerpt, lang: 'hi-IN' };
      const e = english.find((x) => x.slug === s);
      return e ? { href: `/${e.slug}`, title: e.title, excerpt: e.excerpt, lang: 'en-IN' } : null;
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  return (
    <>
      <JsonLd
        data={articleLd({
          type: 'Article',
          path: `/hi/${g.slug}`,
          headline: g.title,
          description: g.metaDescription ?? g.excerpt,
          published: g.publishedAt,
          modified: g.updatedAt,
          image: g.image,
          imageAlt: g.imageAlt,
          section: 'ई-वे बिल',
          author: { name: AUTHOR.name, url: absoluteUrl(`/authors/${AUTHOR.slug}`) },
          inLanguage: 'hi-IN',
        })}
      />
      <ArticleLayout
        doc={g}
        lang="hi"
        cta={g.cta}
        category="eway-bill"
        placement={`guide-hi-${g.slug}`}
        crumbs={[{ name: g.title, href: `/hi/${g.slug}` }]}
        updateHistory={g.updateHistory}
        altLang={{ href: `/${g.englishSlug}`, label: 'Read this guide in English', hrefLang: 'en-IN', lang: 'en-IN' }}
        eyebrow={<span className="chip">ई-वे बिल गाइड · हिंदी</span>}
        after={
          related.length ? (
            <section className="container pb-8">
              <h2 className="h2">और गाइड</h2>
              <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {related.map((r) => (
                  <Link key={r.href} href={r.href} hrefLang={r.lang} lang={r.lang} className="rounded-2xl border border-brand-900/10 bg-white p-5 transition hover:border-brand-500">
                    <p className="font-display font-semibold text-ink">{r.title}</p>
                    <p className="mt-1 line-clamp-2 text-sm text-ink-soft">{r.excerpt}</p>
                    {r.lang === 'en-IN' && <p className="mt-2 text-xs font-semibold text-ink-faint" lang="hi-IN">अंग्रेज़ी में</p>}
                  </Link>
                ))}
              </div>
            </section>
          ) : null
        }
      />
    </>
  );
}
