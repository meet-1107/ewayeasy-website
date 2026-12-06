# E-Way Easy app on the web

The website's **Sign in** button opens `/app`, which shows the E-Way Easy app in a frame. That app is
the **Android app's own code exported for the web** (Expo / React Native Web) — nothing is rewritten
and the app's source is not changed. Sign-in, business setup, the e-way bill API login, the dashboard,
invoices and e-way bills all work the same way and share the same account and data as the phone.

## Build

```bash
node scripts/build-webapp.mjs        # → webapp/dist
```

`APP_DIR` (default `D:/ewbb/artifacts/ewb-vendor-app`) is the app folder to export. The script passes
only build-time settings (API URL and the public Firebase web config of project `ewb---generator`).

## Host

The web app is hosted on its own Firebase Hosting site **`ewayeasy-app`** in the app's Firebase project
(`ewb---generator`), so it runs at the domain root (the app's router needs that):

```bash
cd webapp
npx firebase-tools hosting:sites:create ewayeasy-app --project ewb---generator   # once
npx firebase-tools deploy --only hosting:ewayeasy-app --project ewb---generator
```

Optional: connect the custom domain `app.ewayeasy.in` to that site (Firebase console → Hosting →
Add custom domain), then set `NEXT_PUBLIC_WEBAPP_URL=https://app.ewayeasy.in` in `.env.production`.

## Firebase sign-in domains

Google sign-in only works on domains listed in Firebase Authentication → Settings → **Authorized
domains** of project `ewb---generator`. Add `ewayeasy-app.web.app` (and `app.ewayeasy.in` if used).

## Website

`/app` (`src/app/app/page.tsx`, `src/components/WebAppFrame.tsx`) frames `NEXT_PUBLIC_WEBAPP_URL`.
`webapp/firebase.json` only allows the app to be framed by ewayeasy.in (and localhost for testing).
Deploy the website as before (`npm run deploy:firebase`).

## Not available on the web

Buying credits with Google Play works only in the Android app; push notifications are phone-only.
