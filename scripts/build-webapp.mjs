// Builds the E-Way Easy app's own web version (Expo / React Native Web) into webapp/dist.
// It is hosted on its own address (WEBAPP_URL, e.g. https://app.ewayeasy.in) and shown inside
// the website's /app page. The app's code is never changed: the export runs on the app as it is
// (APP_DIR, default the build copy D:/ewbb/artifacts/ewb-vendor-app) with only build-time settings.
//
//   node scripts/build-webapp.mjs   →  webapp/dist   (deploy: see webapp/README.md)
//
// Environment (optional): APP_DIR, WEBAPP_API_URL, and the EXPO_PUBLIC_FIREBASE_* values below.
import { execSync } from 'node:child_process';
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const site = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const appDir = process.env.APP_DIR || 'D:/ewbb/artifacts/ewb-vendor-app';
const out = path.join(site, 'webapp', 'dist');

// Public Firebase web settings of the app's project (served at ewb---generator.web.app/__/firebase/init.json).
const env = {
  EXPO_PUBLIC_API_URL: process.env.WEBAPP_API_URL || 'https://ewb---generator.web.app',
  EXPO_PUBLIC_FIREBASE_API_KEY: process.env.EXPO_PUBLIC_FIREBASE_API_KEY || 'AIzaSyCqgwExXJC5mw0hGLv9EfIlQzVcz_nVqIA',
  EXPO_PUBLIC_FIREBASE_PROJECT_ID: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || 'ewb---generator',
  EXPO_PUBLIC_FIREBASE_APP_ID: process.env.EXPO_PUBLIC_FIREBASE_APP_ID || '1:396238368123:web:d69a230c32e41c0ffbe1de',
  EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || 'ewb---generator.firebaseapp.com',
  EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || 'ewb---generator.firebasestorage.app',
  EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '396238368123',
  NODE_ENV: 'production',
};

if (!existsSync(path.join(appDir, 'app.json'))) throw new Error(`No app at ${appDir} (set APP_DIR).`);
rmSync(out, { recursive: true, force: true });
execSync(`npx expo export --platform web --output-dir "${out}"`, { cwd: appDir, stdio: 'inherit', env: { ...process.env, ...env } });

// Website-only touches, added to the exported page (the app's code stays as it is):
// - full height, so the app fills the /app frame (and the window when opened on its own);
// - lines of app text the website does not show (exact text of a single text element).
const HIDDEN_TEXT = ['Welcome back', 'Sign in to continue to your account'];
const shell = `<style data-webapp-shell>html,body,#root{height:100%;margin:0}</style>
<script data-webapp-shell>(function(){var hide=${JSON.stringify(HIDDEN_TEXT)};function run(root){var all=(root||document).querySelectorAll('div[dir="auto"],span');for(var i=0;i<all.length;i++){var el=all[i];if(el.childElementCount===0&&hide.indexOf((el.textContent||'').trim())!==-1)el.style.display='none';}}new MutationObserver(function(){run();}).observe(document.documentElement,{childList:true,subtree:true,characterData:true});document.addEventListener('DOMContentLoaded',function(){run();});})();</script>`;
const indexFile = path.join(out, 'index.html');
const html = readFileSync(indexFile, 'utf8');
if (!html.includes('data-webapp-shell')) writeFileSync(indexFile, html.replace('</head>', `${shell}</head>`));
console.log(`Web app exported to ${out}.`);
