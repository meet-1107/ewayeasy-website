import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { describe, expect, it } from 'vitest';

// The Hindi articles (content/hi/guides and content/hi/blog) are hand-written versions of the English ones, and the
// texts of the pages are in content/hi/strings. These checks keep each article tied to its English one, stop it
// falling behind, and find page texts that have no Hindi yet.
const read = (dir: string, f: string) => matter(fs.readFileSync(path.join(dir, f), 'utf8'));
const date = (v: unknown) => (v instanceof Date ? v.toISOString().slice(0, 10) : String(v ?? ''));

it('every text of the Hindi pages has a translation', () => {
  const out = execFileSync(process.execPath, ['scripts/hindi/extract.mjs', '--missing'], { encoding: 'utf8' });
  expect(out).toMatch(/^0 texts/m);
}, 90_000);

for (const kind of ['guides', 'blog']) {
const HI = path.join(process.cwd(), 'content', 'hi', kind);
const EN = path.join(process.cwd(), 'content', kind);
/** A guide names its English one; a post has the same file name. */
const englishOf = (f: string) => `${read(HI, f).data.englishSlug ?? f.slice(0, -3)}.md`;
const files = fs.existsSync(HI) ? fs.readdirSync(HI).filter((f) => f.endsWith('.md')) : [];

describe(`Hindi ${kind}`, () => {
  it('exist for every English one', () => {
    const english = fs.readdirSync(EN).filter((f) => f.endsWith('.md'));
    expect(files.map(englishOf).sort()).toEqual(english.sort());
  });

  for (const f of files) {
    const { data, content } = read(HI, f);
    describe(f, () => {
      const enFile = englishOf(f);

      it('has a matching English article', () => {
        expect(fs.existsSync(path.join(EN, enFile))).toBe(true);
      });

      it('is updated no earlier than its English article', () => {
        const en = read(EN, enFile).data;
        expect(date(data.updatedAt) >= date(en.updatedAt)).toBe(true);
        expect(date(data.verifiedAt) >= date(en.verifiedAt)).toBe(true);
      });

      it('has a Hindi title, SEO title, description and FAQ', () => {
        const en = read(EN, enFile).data;
        for (const k of ['title', 'seoTitle', 'metaDescription', 'description', 'excerpt']) if (en[k]) expect(String(data[k] ?? '')).toMatch(/[\u0900-\u097F]/);
        expect((data.faq as unknown[] | undefined)?.length).toBe((en.faq as unknown[] | undefined)?.length);
      });

      it('gives every section an ASCII anchor of its own', () => {
        const headings = content.split('\n').filter((l) => /^#{2,3} /.test(l));
        const ids = headings.map((h) => h.match(/\{#([a-z0-9-]+)\}\s*$/)?.[1]);
        expect(ids.every(Boolean)).toBe(true);
        expect(new Set(ids).size).toBe(ids.length);
      });

      it('links only to anchors that exist on the page', () => {
        const ids = new Set([...content.matchAll(/\{#([a-z0-9-]+)\}/g)].map((m) => m[1]));
        for (const m of content.matchAll(/\]\(#([^)]+)\)/g)) expect(ids.has(m[1])).toBe(true);
      });

      it('lists related articles that exist', () => {
        for (const s of (data.related as string[]) ?? []) expect(['guides', 'blog'].some((k) => fs.existsSync(path.join('content', k, `${s}.md`)))).toBe(true);
      });
    });
  }
});
}
