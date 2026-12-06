import { readFileSync } from 'node:fs';

// Website version (package.json), sent by the web app as appVersion in POST /api/activity/open.
const { version } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  trailingSlash: false,
  images: { unoptimized: true },
  poweredByHeader: false,
  reactStrictMode: true,
  devIndicators: false,
  env: { NEXT_PUBLIC_WEBSITE_VERSION: version },
  // Production builds drop console.log/info/debug/warn calls; console.error stays for real failures.
  compiler: process.env.NODE_ENV === 'production' ? { removeConsole: { exclude: ['error'] } } : {},
  // Low-memory machines can set BUILD_CPUS=1 to build with a single worker.
  ...(process.env.BUILD_CPUS ? { experimental: { cpus: Number(process.env.BUILD_CPUS) } } : {}),
};
export default nextConfig;
