// Removes internal cover-render pages and cover source crops from the production export.
// Set KEEP_COVERS=1 to keep them (needed only while running scripts/capture-covers.mjs).
import fs from 'node:fs';
import path from 'node:path';

if (process.env.KEEP_COVERS !== '1') {
  for (const p of ['out/cover', 'out/images/covers/src']) fs.rmSync(p, { recursive: true, force: true });
  for (const f of fs.existsSync('out') ? fs.readdirSync('out') : []) {
    if (/^cover(\.html|\.txt)?$/.test(f)) fs.rmSync(`out/${f}`, { recursive: true, force: true });
  }
  console.log('postbuild: removed internal cover pages from ./out');
}

// The root layout renders <html lang="en-IN"> on every page. The Hindi pages under /hi/ get lang="hi-IN"
// in the exported HTML, so browsers, screen readers and search engines see the right language before any
// JavaScript runs (src/components/HtmlLang.tsx keeps it right after client-side navigation).
let hindi = 0;
(function walk(dir) {
  if (!fs.existsSync(dir)) return;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith('.html')) {
      const html = fs.readFileSync(p, 'utf8');
      const next = html.replace('<html lang="en-IN"', '<html lang="hi-IN"');
      if (next !== html) { fs.writeFileSync(p, next); hindi++; }
    }
  }
})('out/hi');
console.log(`postbuild: set lang="hi-IN" on ${hindi} Hindi page(s)`);
