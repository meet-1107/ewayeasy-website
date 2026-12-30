// Checks every exported page for a unique <title>, a unique meta description, exactly one <h1>,
// a canonical URL, and flags titles/descriptions that are unusually short or long.
import fs from 'node:fs';
import path from 'node:path';

const OUT = path.resolve('out');
if (!fs.existsSync(OUT)) { console.error('Run `npm run build` first.'); process.exit(1); }
const pages = [];
(function walk(d) {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f);
    if (fs.statSync(p).isDirectory()) walk(p);
    else if (f.endsWith('.html') && !['404.html', '_not-found.html'].includes(f)) pages.push(p);
  }
})(OUT);

const LETTERS = new Intl.Segmenter('hi', { granularity: 'grapheme' });
// Owner-approved exceptions to the description length check (see docs/seo/2026-12-positioning-and-signin.md).
// The homepage description was supplied word for word in the 6 Dec 2026 positioning brief (183 characters).
const LONG_DESC_OK = new Set(['/']);
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const titles = new Map();
const descs = new Map();
const problems = [];
for (const file of pages) {
  const html = fs.readFileSync(file, 'utf8');
  const url = '/' + path.relative(OUT, file).split(path.sep).join('/').replace(/(index)?\.html$/, '');
  const title = decode(html.match(/<title>([^<]*)<\/title>/)?.[1] ?? '');
  const desc = decode(html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '');
  const h1 = (html.match(/<h1[\s>]/g) || []).length;
  const canonical = html.match(/<link rel="canonical" href="([^"]*)"/)?.[1];
  const noindex = /<meta name="robots" content="[^"]*noindex/.test(html);
  if (noindex) continue;
  if (!title) problems.push(`${url}: missing <title>`);
  if (!desc) problems.push(`${url}: missing meta description`);
  if (h1 !== 1) problems.push(`${url}: ${h1} <h1> elements`);
  if (!canonical) problems.push(`${url}: missing canonical`);
  // Hindi vowel signs are separate characters that take no room of their own, so Hindi is counted in whole letters.
  const hindi = url === '/hi' || url.startsWith('/hi/');
  const len = hindi ? [...LETTERS.segment(desc ?? '')].length : desc?.length;
  if (desc && (len < (hindi ? 40 : 70) || len > 175) && !LONG_DESC_OK.has(url)) problems.push(`${url}: description length ${len}`);
  (titles.get(title) ?? titles.set(title, []).get(title)).push(url);
  (descs.get(desc) ?? descs.set(desc, []).get(desc)).push(url);
}
// Language versions: every hreflang link must point to a built page that links back, and the Hindi pages
// under /hi/ must say lang="hi-IN" (set by scripts/postbuild.mjs).
const SITE = (fs.readFileSync('.env.production', 'utf8').match(/^NEXT_PUBLIC_SITE_URL=(.+)$/m)?.[1] ?? '').trim().replace(/\/$/, '');
const alternates = new Map();
for (const file of pages) {
  const html = fs.readFileSync(file, 'utf8');
  const url = '/' + path.relative(OUT, file).split(path.sep).join('/').replace(/(index)?\.html$/, '');
  const langs = [...html.matchAll(/<link rel="alternate" hrefLang="([^"]+)" href="([^"]+)"/g)].map((m) => [m[1], m[2].replace(SITE, '') || '/']);
  if (langs.length) alternates.set(url, new Map(langs));
  if (url.startsWith('/hi/') && !html.includes('<html lang="hi-IN"')) problems.push(`${url}: Hindi page without <html lang="hi-IN">`);
}
for (const [url, langs] of alternates) {
  if (![...langs.values()].includes(url)) problems.push(`${url}: hreflang set does not include the page itself`);
  for (const [code, target] of langs) {
    if (!alternates.has(target)) problems.push(`${url}: hreflang ${code} -> ${target}, which has no hreflang links back (or is not built)`);
    else if (alternates.get(target).get(code) !== target) problems.push(`${url}: hreflang ${code} -> ${target}, which does not list itself as ${code}`);
  }
}

for (const [t, urls] of titles) if (urls.length > 1) problems.push(`duplicate title "${t}": ${urls.join(', ')}`);
for (const [d, urls] of descs) if (urls.length > 1) problems.push(`duplicate description on: ${urls.join(', ')}`);
console.log(`Checked ${pages.length} pages.`);
if (problems.length) { problems.forEach((p) => console.log('•', p)); process.exit(1); }
console.log('All titles and descriptions unique; one H1 and a canonical on every indexable page.');
