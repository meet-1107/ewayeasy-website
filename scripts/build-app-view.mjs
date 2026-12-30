// Builds the phone app's own screens for the web (Expo / React Native Web) into public/app-view. The website shows
// them inside its signed-in pages (src/webapp/components/AppScreens.tsx): products with CSV upload, stock,
// e-invoice, product catalogue, customer orders, sales and purchase, cash and bank, party ledger and expenses. So the app and the website run the same code for them.
//
//   node scripts/build-app-view.mjs         after a change in the app; then build, check and deploy the website as usual
//   node scripts/build-app-view.mjs --tune  only the last step ("Faster to open", below) on the screens already built
//
// The result is committed, so the website can be built without the app's folder. The app's code is not changed: only
// build-time settings are passed (APP_DIR: its folder, default D:/github-push/ewb-generator-app/artifacts/ewb-vendor-app).
import { execSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const BASE = '/app-view';
const site = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const appDir = process.env.APP_DIR || 'D:/github-push/ewb-generator-app/artifacts/ewb-vendor-app';
const out = path.join(site, 'public', BASE);
const temp = path.join(site, '.next', 'app-view');

// The public Firebase web settings of the app's project, as in src/webapp/firebase.ts: with the same key the sign-in
// made on the website is the one the app's screens find.
const env = {
  NODE_ENV: 'production',
  WEB_BASE_URL: BASE,
  EXPO_PUBLIC_API_URL: 'https://ewb---generator.web.app',
  EXPO_PUBLIC_FIREBASE_API_KEY: 'AIzaSyCqgwExXJC5mw0hGLv9EfIlQzVcz_nVqIA',
  EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN: 'ewb---generator.firebaseapp.com',
  EXPO_PUBLIC_FIREBASE_PROJECT_ID: 'ewb---generator',
  EXPO_PUBLIC_FIREBASE_APP_ID: '1:396238368123:web:d69a230c32e41c0ffbe1de',
  EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET: 'ewb---generator.firebasestorage.app',
  EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: '396238368123',
};

const files = (dir) => readdirSync(dir).flatMap((name) => {
  const file = path.join(dir, name);
  return statSync(file).isDirectory() ? files(file) : [file];
});

if (!process.argv.includes('--tune')) exportApp();
tune();
const size = files(out).reduce((sum, file) => sum + statSync(file).size, 0);
console.log(`App screens built into public${BASE}: ${files(out).length} files, ${(size / 1e6).toFixed(1)} MB.`);

function exportApp() {
  if (!existsSync(path.join(appDir, 'app.json'))) throw new Error(`No app at ${appDir} (set APP_DIR).`);
  rmSync(temp, { recursive: true, force: true });
  execSync(`npx expo export --platform web --output-dir "${temp}"`, { cwd: appDir, stdio: 'inherit', env: { ...process.env, ...env } });

  // Firebase Hosting does not upload paths with node_modules or a folder starting with a dot: the packages' fonts and
  // pictures move to assets/vendor. Fonts the app never uses stay out (it has Feather icons and four weights of Inter).
  const vendor = path.join(temp, 'assets', 'vendor');
  renameSync(path.join(temp, 'assets', '__node_modules'), vendor);
  const KEPT_FONTS = /[\\/](Feather|Inter_400Regular|Inter_500Medium|Inter_600SemiBold|Inter_700Bold)\.[^\\/]+\.ttf$/;
  for (const file of files(vendor)) if (file.endsWith('.ttf') && !KEPT_FONTS.test(file)) rmSync(file);
  const plain = (text) => text.replaceAll('node_modules', 'npm').replaceAll('/.pnpm/', '/pnpm/');
  const moveAll = (dir) => {
    for (const name of readdirSync(dir)) {
      const from = path.join(dir, name);
      const to = path.join(dir, name === 'node_modules' ? 'npm' : name === '.pnpm' ? 'pnpm' : name);
      if (from !== to) renameSync(from, to);
      if (statSync(to).isDirectory()) moveAll(to);
    }
  };
  moveAll(vendor);
  const scripts = files(path.join(temp, '_expo')).filter((file) => file.endsWith('.js'));
  for (const file of scripts) {
    const text = readFileSync(file, 'utf8');
    writeFileSync(file, text.replace(/assets\/__node_modules[^"'`]*/g, (match) => plain(match.replace('assets/__node_modules', 'assets/vendor'))));
  }

  const index = path.join(temp, 'index.html');
  writeFileSync(index, readFileSync(index, 'utf8').replace('<head>', '<head>\n    <meta name="robots" content="noindex" />'));
  rmSync(path.join(temp, 'metadata.json'), { force: true });

  rmSync(out, { recursive: true, force: true });
  cpSync(temp, out, { recursive: true });
  rmSync(temp, { recursive: true, force: true });
}

/*
 * Faster to open. The app's source and Expo's export stay as they are; what the browser would load for nothing goes:
 *  - fonts: one Latin file of Inter for its four weights (48 KB, instead of four files of 130 KB), declared in the page as
 *    Expo's own static pages do it, so the screens do not wait for it;
 *  - script: the icon sets the app never names, and the Hindi dictionary, which comes when Hindi is chosen.
 * Every change to the script is checked against the script itself: if the app or Expo's output no longer looks as
 * expected, that change is left out with a warning, and the screens work as exported.
 */
function tune() {
  const index = path.join(out, 'index.html');
  let page = readFileSync(index, 'utf8');
  const [, entry] = /<script src="([^"]+\/entry-[0-9a-f]+\.js)"/.exec(page) ?? [];
  if (!entry) throw new Error('No entry script in index.html.');
  const local = (url) => path.join(site, 'public', url);
  const before = readFileSync(local(entry), 'utf8');

  // The script's name is its content's: browsers keep it for a year.
  const after = trimScript(before, path.dirname(local(entry)));
  const url = `${path.posix.dirname(entry)}/entry-${createHash('md5').update(after).digest('hex')}.js`;
  rmSync(local(entry));
  writeFileSync(local(url), after);

  page = page.replace(/\n?\s*<!-- fast -->[\s\S]*<!-- \/fast -->/, '').replace(entry, url);
  writeFileSync(index, page.replace(/<title>/, () => `${fontTags(url)}\n    <title>`));
  for (const file of files(path.join(out, 'assets'))) if (/[\\/]Inter_[^\\/]+\.ttf$/.test(file)) rmSync(file);
  console.log(`Script ${(before.length / 1e6).toFixed(2)} MB → ${(after.length / 1e6).toFixed(2)} MB (${path.basename(url)}).`);
}

/** The page's fonts and what to fetch first. expo-font finds its style element by this id and then loads nothing itself. */
function fontTags(script) {
  const fonts = path.join(site, 'public', 'fonts');
  const named = (start) => `/fonts/${readdirSync(fonts).find((name) => name.startsWith(`${start}.`))}`;
  const latin = named('inter-latin');
  const feather = files(path.join(out, 'assets')).find((file) => /[\\/]Feather\.[^\\/]+\.ttf$/.test(file));
  const icons = feather && `${BASE}/${path.relative(out, feather).split(path.sep).join('/')}`;
  const face = (family, src, more) => `@font-face{font-family:${family};src:${src};${more}}`;
  const faces = [['Inter_400Regular', 400], ['Inter_500Medium', 500], ['Inter_600SemiBold', 600], ['Inter_700Bold', 700]].flatMap(([family, weight]) => [
    // The same ranges as on the website (Google Fonts); the second file is fetched only when such a letter is shown.
    face(family, `url("${latin}") format("woff2")`, `font-weight:${weight};font-display:swap;unicode-range:U+0-FF,U+131,U+152-153,U+2BB-2BC,U+2C6,U+2DA,U+2DC,U+304,U+308,U+329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD`),
    face(family, `url("${named('inter-latin-ext')}") format("woff2")`, `font-weight:${weight};font-display:swap;unicode-range:U+100-2BA,U+2BD-2C5,U+2C7-2CC,U+2CE-2D7,U+2DD-2FF,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+20A0-20AB,U+20AD-20B8,U+20BA-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF`),
    // ₹ → ① ② ③ and the short hyphens of Inter in this weight (1 KB): the Latin file lacks them. Hindi, Gujarati and the rest come from the system's fonts, as before.
    face(family, `url("data:font/woff2;base64,${readFileSync(path.join(site, 'scripts', 'fonts', `inter-signs-${weight}.woff2`)).toString('base64')}") format("woff2")`, `font-weight:${weight};unicode-range:U+2010-2011,U+20B9,U+2192,U+2460-2462`),
  ]);
  if (icons) faces.push(face('feather', `url("${icons}")`, 'font-display:block'));
  return `<!-- fast --><link rel="preload" href="${latin}" as="font" type="font/woff2" crossorigin />${icons ? `<link rel="preload" href="${icons}" as="font" type="font/ttf" crossorigin />` : ''}<link rel="preload" href="${script}" as="script" />
    <style id="expo-generated-fonts">${faces.join('')}</style><!-- /fast -->`;
}

/** The script without what the web screens never use. */
function trimScript(text, folder) {
  // Metro writes the runtime, one `__d(function(…){…},id,[ids it needs]);` per module, then `__r(id)` for those that start.
  const [runtime, ...rest] = text.split(/\n(?=__d\()/);
  const starts = /(?:\n__r\(\d+\);)+\s*$/.exec(rest.at(-1) ?? '')?.[0] ?? '';
  const modules = new Map(rest.map((part, i) => {
    const code = i === rest.length - 1 ? part.slice(0, part.length - starts.length) : part;
    const [tail, id, needs] = /,(\d+),(\[[\d,null]*\]|\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\})\);\s*$/.exec(code) ?? [];
    const [, names] = /^__d\(function\s*\(([^)]*)\)/.exec(code) ?? [];
    return [Number(id), tail && names ? { body: code.slice(0, code.length - tail.length), needs: JSON.parse(needs), names: names.split(',').map((name) => name.trim()) } : null];
  }));
  const ids = (module) => (Array.isArray(module.needs) ? module.needs : Object.entries(module.needs).flatMap(([key, value]) => (/^\d+$/.test(key) ? [value] : [])));
  const reachable = () => {
    const seen = new Set();
    const next = [...starts.matchAll(/\d+/g)].map(([id]) => Number(id));
    while (next.length) {
      const id = next.pop();
      if (id === null || seen.has(id)) continue;
      seen.add(id);
      next.push(...ids(modules.get(id)));
    }
    return seen;
  };
  // Read right: every module understood, each found once, and all of them needed by something.
  if (!starts || modules.size !== rest.length || [...modules.values()].includes(null) || reachable().size !== modules.size) {
    console.warn('! The script does not look as expected: left as exported.');
    return text;
  }
  /** How a module asks for another: into a variable (`x=r(d[3])`, `x=(r(d[2]),r(d[3]))`), alone (`;r(d[3]);`) or in some other way. */
  const asks = (module, id) => ids(module).flatMap((need, at) => {
    if (need !== id) return [];
    const call = `${module.names[1]}(${module.names[6]}[${at}])`;
    const where = module.body.split(call);
    if (where.length !== 2) return [{ at, call, kind: 'other' }];
    if (/[;}]$/.test(where[0]) && where[1].startsWith(';')) return [{ at, call, kind: 'alone' }];
    const variable = /[\w$]=(?:\((?:\w+\(\w+\[\d+\]\),)+)?$/.test(where[0]) && /^[,;)]/.test(where[1]);
    return [{ at, call, kind: variable ? 'variable' : 'other' }];
  });
  const importers = (id) => [...modules.values()].filter((module) => ids(module).includes(id));
  const drop = (module, { at, call }, instead) => {
    module.body = module.body.replace(call, () => instead);
    module.needs[at] = null;
  };

  icons: {
    const [id, set] = [...modules].find(([, { body }]) => body.includes('"createIconSetFromIcoMoon"') && body.includes('"Zocial"')) ?? [];
    if (!id) break icons;
    const users = importers(id);
    // Each set is a getter of its own variable: `"Entypo",{enumerable:!0,get:function(){return n.default}}` … `n=e(r(d[1]))`.
    const sets = [...set.body.matchAll(/"(\w+)",\{enumerable:!0,get:function\(\)\{return ([\w$]+)\.default\}\}/g)].map(([, name, variable]) => ({ name, variable }));
    const unused = sets.filter(({ name }) => !users.some(({ body }) => new RegExp(`\\.${name}\\b`).test(body)));
    const plain = users.every((module) => asks(module, id).every(({ kind }) => kind !== 'other'));
    if (!plain || !unused.length || sets.length - unused.length < 1 || !Array.isArray(set.needs)) { console.warn('! Icon sets: left as exported.'); break icons; }
    for (const { variable } of unused) {
      const [whole, at] = new RegExp(`[ ,]${variable.replace('$', '\\$')}=[\\w$]+\\(${set.names[1]}\\(${set.names[6]}\\[(\\d+)\\]\\)\\)`).exec(set.body) ?? [];
      const call = `${set.names[1]}(${set.names[6]}[${at}])`;
      if (whole && set.body.split(call).length === 2) drop(set, { at: Number(at), call }, 'void 0');
    }
  }

  symbols: {
    // Google's symbols: asked for only for its iPhone half, which the web build leaves out.
    const [id, symbols] = [...modules].find(([, { body }]) => body.includes('"unstable_getMaterialSymbolSourceAsync"') && body.includes('"SymbolView"')) ?? [];
    if (!id) break symbols;
    const found = importers(id).flatMap((module) => asks(module, id).map((ask) => ({ module, ask })));
    if (!symbols || !found.every(({ module, ask }) => ask.kind === 'alone' && Array.isArray(module.needs))) { console.warn('! Symbols: left as exported.'); break symbols; }
    for (const { module, ask } of found) drop(module, ask, '');
  }

  hindi: {
    // lib/i18n.ts reads the dictionary (lib/i18n-hi.ts) at once; here it comes from a file of its own when Hindi is on.
    const [id, dictionary] = [...modules].find(([, { body, needs }]) => /"HI",\{enumerable:!0,get:function\(\)\{return (\w+)\}\}\);const \1=\{/.test(body) && !needs.length) ?? [];
    if (!id) break hindi;
    const [i18n, ...others] = importers(id);
    const table = /;const \w+=(\{[\s\S]*\})\}$/.exec(dictionary.body)?.[1];
    const [, at] = others.length ? [] : new RegExp(`([\\w$]+)=${i18n.names[1]}\\(${i18n.names[6]}\\[${i18n.needs.indexOf(id)}\\]\\)[;,]`).exec(i18n.body) ?? [];
    let body = i18n.body;
    let changes = 0;
    const change = (pattern, by) => {
      if ([...body.matchAll(new RegExp(pattern, 'g'))].length !== 1) return;
      body = body.replace(pattern, by);
      changes += 1;
    };
    if (at) {
      const load = `await ${at}.load()`;
      change(/('en'!==(\w+)&&'hi'!==\2\|\|\w+\(\2\))/, (match, all, name) => `'hi'===${name}&&${load},${all}`);
      change(/(\.setLanguage=async function\((\w+)\)\{)/, (match, all, name) => `${all}'hi'===${name}&&${load};`);
      change(new RegExp(`const (\\w+)=(Object\\.keys\\(${at.replace('$', '\\$')}\\.HI\\)\\.filter\\(.*?\\.sort\\(\\((\\w+),(\\w+)\\)=>\\4\\.weight-\\3\\.weight\\));`), (match, name, made) => `let ${name}=[];${at}.made=()=>{${name}=${made}};`);
    }
    if (changes !== 3 || !table) { console.warn('! Hindi dictionary: left in the script.'); break hindi; }
    const file = `globalThis.__ewHindi=${table};\n`;
    const name = `hindi-${createHash('md5').update(file).digest('hex')}.js`;
    for (const old of readdirSync(folder)) if (old.startsWith('hindi-')) rmSync(path.join(folder, old));
    writeFileSync(path.join(folder, name), file);
    i18n.body = body;
    // Without it (no internet) the words stay English; the next start asks again.
    dictionary.body = `__d(function(g,r,i,a,m,e,d){"use strict";let t={},p;Object.defineProperty(e,'__esModule',{value:!0}),Object.defineProperty(e,"HI",{enumerable:!0,get:()=>t}),e.load=()=>p??=new Promise(o=>{const s=document.createElement('script');s.src="${BASE}/_expo/static/js/web/${name}";s.onload=()=>{t=g.__ewHindi??{};e.made?.();o()};s.onerror=()=>{p=void 0;o()};document.head.appendChild(s)})}`;
  }

  const kept = reachable();
  const result = [runtime, ...[...modules].filter(([id]) => kept.has(id)).map(([id, { body, needs }]) => `${body},${id},${JSON.stringify(needs)});`)].join('\n') + starts;
  console.log(`Modules: ${modules.size} → ${kept.size}.`);
  return result;
}
