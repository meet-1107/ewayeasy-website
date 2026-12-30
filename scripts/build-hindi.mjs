// Builds the Hindi website into out/hi: copies the source, puts the Hindi in place of every English text
// (content/hi/strings, content/hi/guides, content/hi/blog), builds the copy with basePath /hi and adds the pages to ./out.
//
//   node scripts/build-hindi.mjs             after `next build` (npm run build does it, see scripts/postbuild.mjs)
//   node scripts/build-hindi.mjs --prepare   only writes the translated copy and checks that it is valid code
//
// Pages that stay in English are listed in scripts/hindi/pages.mjs and src/lib/locale.ts.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import nextEnv from '@next/env';
import ts from 'typescript';
import { memory } from './hindi/extract.mjs';
import { ENGLISH_ONLY_ROUTES, SKIP_FILES } from './hindi/pages.mjs';
import { translate } from './hindi/segments.mjs';

const ROOT = process.cwd();
const WORK = path.join(ROOT, '.cache', 'hindi-site');
const PUBLIC = path.join(WORK, 'public');
const OUT = path.join(ROOT, 'out');
const prepareOnly = process.argv.includes('--prepare');
if (!fs.existsSync(path.join(ROOT, 'content', 'hi'))) throw new Error('Run this from the website folder.');

// A clean copy. public/ is only linked: take the link away first, so that clearing the copy can never reach the real folder.
if (fs.lstatSync(PUBLIC, { throwIfNoEntry: false })?.isSymbolicLink()) fs.unlinkSync(PUBLIC);
if (fs.existsSync(PUBLIC)) throw new Error(`${PUBLIC} is not a link; remove it by hand`);
fs.rmSync(WORK, { recursive: true, force: true });
fs.mkdirSync(WORK, { recursive: true });
for (const f of ['package.json', 'tsconfig.json', 'next-env.d.ts', 'next.config.mjs', 'postcss.config.mjs', 'tailwind.config.ts']) fs.copyFileSync(path.join(ROOT, f), path.join(WORK, f));
fs.symlinkSync(path.join(ROOT, 'public'), PUBLIC, 'junction');
for (const kind of ['guides', 'blog']) fs.cpSync(path.join(ROOT, 'content', 'hi', kind), path.join(WORK, 'content', kind), { recursive: true });

const strings = memory();
const missing = new Map();
const bad = [];
let texts = 0;
(function copy(dir) {
  for (const e of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
    const file = `${dir}/${e.name}`;
    if (dir === 'src/app' && (ENGLISH_ONLY_ROUTES.includes(e.name) || /^sitemap/.test(e.name))) continue;
    if (e.isDirectory()) { copy(file); continue; }
    if (/\.test\.tsx?$/.test(e.name)) continue;
    const to = path.join(WORK, file);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    if (!/\.tsx?$/.test(e.name)) { fs.copyFileSync(path.join(ROOT, file), to); continue; }
    let source = fs.readFileSync(path.join(ROOT, file), 'utf8');
    if (!SKIP_FILES.some((skip) => skip.test(file))) {
      const done = translate(file, source, (key) => { texts++; return strings.get(key); });
      for (const key of done.missing) (missing.get(file) ?? missing.set(file, []).get(file)).push(key);
      source = done.source;
    }
    if (file !== 'src/components/LocaleLink.tsx') source = source.replace(/from 'next\/link'/g, "from '@/components/LocaleLink'");
    const { diagnostics } = ts.transpileModule(source, { fileName: file, reportDiagnostics: true, compilerOptions: { jsx: ts.JsxEmit.Preserve, target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } });
    if (diagnostics?.length) bad.push(`${file}: ${ts.flattenDiagnosticMessageText(diagnostics[0].messageText, ' ')}`);
    fs.writeFileSync(to, source);
  }
})('src');

const count = [...missing.values()].flat().length;
console.log(`hindi: ${texts} texts, ${count} without a Hindi version${count ? ' (shown in English)' : ''}`);
for (const [file, keys] of missing) console.log(`  ${String(keys.length).padStart(4)}  ${file}`);
if (bad.length) { console.error(bad.join('\n')); throw new Error('hindi: the translated source is not valid code'); }

if (!prepareOnly) {
  // The same settings as the English build; next.config.mjs sees NEXT_PUBLIC_LOCALE and sets the base path.
  nextEnv.loadEnvConfig(ROOT, false, { info() {}, error: console.error });
  const without = [['guides', '/'], ['blog', '/blog/']].flatMap(([kind, base]) =>
    fs.readdirSync(path.join(ROOT, 'content', kind)).filter((f) => f.endsWith('.md') && !fs.existsSync(path.join(ROOT, 'content', 'hi', kind, f))).map((f) => base + f.slice(0, -3)));
  const run = spawnSync(process.execPath, [path.join(ROOT, 'node_modules', 'next', 'dist', 'bin', 'next'), 'build'], {
    cwd: WORK, stdio: 'inherit',
    env: { ...process.env, NODE_ENV: 'production', NEXT_PUBLIC_LOCALE: 'hi', NEXT_PUBLIC_NO_HINDI: without.join(',') },
  });
  if (run.status !== 0) throw new Error('hindi: next build failed');

  // Pages and their scripts go to out/hi; everything from public/ is already in out/.
  const built = path.join(WORK, 'out');
  const target = path.join(OUT, 'hi');
  fs.rmSync(target, { recursive: true, force: true });
  let pages = 0;
  (function add(rel) {
    for (const e of fs.readdirSync(path.join(built, rel), { withFileTypes: true })) {
      const file = path.join(rel, e.name);
      if (fs.existsSync(path.join(ROOT, 'public', file)) && !e.isDirectory()) continue;
      if (e.isDirectory()) { if (rel || !fs.existsSync(path.join(ROOT, 'public', file))) add(file); continue; }
      if (/^(404|_not-found)\b/.test(file)) continue;
      const to = path.join(target, file);
      fs.mkdirSync(path.dirname(to), { recursive: true });
      fs.copyFileSync(path.join(built, file), to);
      if (/^index\.(html|txt)$/.test(file)) fs.copyFileSync(path.join(built, file), path.join(OUT, file.replace('index', 'hi')));
      if (file.endsWith('.html')) pages++;
    }
  })('');
  fs.rmSync(path.join(target, 'index.html'), { force: true });
  fs.unlinkSync(PUBLIC);
  fs.rmSync(WORK, { recursive: true, force: true });
  console.log(`hindi: ${pages} pages added to out/hi`);
}
