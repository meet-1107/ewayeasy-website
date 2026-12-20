import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { describe, expect, it } from 'vitest';

// Hindi guides (content/hi/guides) are hand-written versions of verified English guides.
// These checks keep each one tied to its English guide and stop it falling behind.
const HI = path.join(process.cwd(), 'content', 'hi', 'guides');
const EN = path.join(process.cwd(), 'content', 'guides');
const read = (dir: string, f: string) => matter(fs.readFileSync(path.join(dir, f), 'utf8'));
const files = fs.existsSync(HI) ? fs.readdirSync(HI).filter((f) => f.endsWith('.md')) : [];
const date = (v: unknown) => (v instanceof Date ? v.toISOString().slice(0, 10) : String(v ?? ''));

describe('Hindi guides', () => {
  it('exist', () => {
    expect(files.length).toBeGreaterThan(0);
  });

  for (const f of files) {
    const { data, content } = read(HI, f);
    describe(f, () => {
      const enFile = `${data.englishSlug}.md`;

      it('has a matching English guide', () => {
        expect(fs.existsSync(path.join(EN, enFile))).toBe(true);
      });

      it('is verified no earlier than its English guide', () => {
        const en = read(EN, enFile).data;
        expect(date(data.verifiedAt) >= date(en.verifiedAt)).toBe(true);
      });

      it('has a Hindi title, SEO title, description and FAQ', () => {
        for (const k of ['title', 'seoTitle', 'metaDescription', 'description']) expect(String(data[k] ?? '')).toMatch(/[\u0900-\u097F]/);
        expect((data.faq as unknown[]).length).toBeGreaterThan(0);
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

      it('lists related guides that exist', () => {
        for (const s of (data.related as string[]) ?? []) expect(fs.existsSync(path.join(EN, `${s}.md`))).toBe(true);
      });
    });
  }
});
