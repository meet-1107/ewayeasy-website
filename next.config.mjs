import { existsSync, readFileSync, readdirSync } from 'node:fs';

// Website version (package.json), sent by the web app as appVersion in POST /api/activity/open.
const { version } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));

// Guides and articles without a Hindi version yet: links and the language switch leave them in English (src/lib/locale.ts).
const dir = (path) => new URL(path, import.meta.url);
const hindi = process.env.NEXT_PUBLIC_LOCALE === 'hi';
const noHindi = process.env.NEXT_PUBLIC_NO_HINDI ?? [['guides', '/'], ['blog', '/blog/']]
  .flatMap(([kind, base]) => readdirSync(dir(`./content/${kind}`)).filter((f) => f.endsWith('.md') && !existsSync(dir(`./content/hi/${kind}/${f}`))).map((f) => base + f.slice(0, -3)))
  .join(',');

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  trailingSlash: false,
  images: { unoptimized: true },
  poweredByHeader: false,
  reactStrictMode: true,
  devIndicators: false,
  env: { NEXT_PUBLIC_WEBSITE_VERSION: version, NEXT_PUBLIC_NO_HINDI: noHindi },
  // The Hindi build is a translated copy of this source (scripts/build-hindi.mjs), checked here already.
  ...(hindi ? { basePath: '/hi', typescript: { ignoreBuildErrors: true }, eslint: { ignoreDuringBuilds: true } } : {}),
  // Production builds drop console.log/info/debug/warn calls; console.error stays for real failures.
  compiler: process.env.NODE_ENV === 'production' ? { removeConsole: { exclude: ['error'] } } : {},
  // Low-memory machines can set BUILD_CPUS=1 to build with a single worker.
  ...(process.env.BUILD_CPUS ? { experimental: { cpus: Number(process.env.BUILD_CPUS) } } : {}),
};
export default nextConfig;
