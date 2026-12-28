// Builds the phone app's own screens for the web (Expo / React Native Web) into public/app-view. The website shows
// them inside its signed-in pages (src/webapp/components/AppScreens.tsx): products with CSV upload, stock,
// e-invoice, product catalogue, customer orders, sales and purchase, cash and bank, party ledger and expenses. So the app and the website run the same code for them.
//
//   node scripts/build-app-view.mjs      after a change in the app; then build, check and deploy the website as usual
//
// The result is committed, so the website can be built without the app's folder. The app's code is not changed: only
// build-time settings are passed (APP_DIR: its folder, default D:/github-push/ewb-generator-app/artifacts/ewb-vendor-app).
import { execSync } from 'node:child_process';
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

if (!existsSync(path.join(appDir, 'app.json'))) throw new Error(`No app at ${appDir} (set APP_DIR).`);
rmSync(temp, { recursive: true, force: true });
execSync(`npx expo export --platform web --output-dir "${temp}"`, { cwd: appDir, stdio: 'inherit', env: { ...process.env, ...env } });

const files = (dir) => readdirSync(dir).flatMap((name) => {
  const file = path.join(dir, name);
  return statSync(file).isDirectory() ? files(file) : [file];
});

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
const size = files(out).reduce((sum, file) => sum + statSync(file).size, 0);
console.log(`App screens built into public${BASE}: ${files(out).length} files, ${(size / 1e6).toFixed(1)} MB.`);
