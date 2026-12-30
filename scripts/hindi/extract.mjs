// Lists the English text of the site by file. node scripts/hindi/extract.mjs [--missing] [--json out.json]
import fs from 'node:fs';
import path from 'node:path';
import { readFile } from './segments.mjs';
import { ENGLISH_ONLY_ROUTES, SKIP_FILES } from './pages.mjs';

export function sourceFiles(dir = 'src') {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const file = path.posix.join(dir, e.name);
    if (dir === 'src/app' && ENGLISH_ONLY_ROUTES.includes(e.name)) return [];
    if (e.isDirectory()) return sourceFiles(file);
    return /\.tsx?$/.test(file) && !SKIP_FILES.some((skip) => skip.test(file)) ? [file] : [];
  });
}
export function memory() {
  const dir = 'content/hi/strings';
  const all = new Map();
  if (fs.existsSync(dir)) for (const f of fs.readdirSync(dir).filter((n) => n.endsWith('.json')).sort()) for (const [en, hi] of Object.entries(JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')))) all.set(en, hi);
  return all;
}
if (process.argv[1]?.endsWith('extract.mjs')) {
  const known = memory();
  const onlyMissing = process.argv.includes('--missing');
  const seen = new Set();
  const names = new Set();
  const list = sourceFiles().map((file) => { const r = readFile(file, fs.readFileSync(file, 'utf8')); r.names.forEach((n) => names.add(n)); return { file, keys: [...new Set(r.segments.map((s) => s.key))] }; });
  const out = {};
  let words = 0;
  for (const { file, keys } of list) {
    const fresh = keys.filter((k) => !seen.has(k) && !(onlyMissing && known.has(k)));
    fresh.forEach((k) => seen.add(k));
    if (!fresh.length) continue;
    out[file] = fresh;
    const n = fresh.join(' ').split(/\s+/).length;
    words += n;
    console.log(String(n).padStart(6), String(fresh.length).padStart(5), file);
  }
  console.log(`${seen.size} texts, ${words} words in ${Object.keys(out).length} files`);
  console.log('Used as a name in code too:', [...seen].filter((k) => names.has(k)).join(' | '));
  const json = process.argv.indexOf('--json');
  if (json > 0) fs.writeFileSync(process.argv[json + 1], JSON.stringify(out, null, 1));
}
