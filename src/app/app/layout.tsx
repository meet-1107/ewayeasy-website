import type { Metadata } from 'next';
import { appFont } from '@/webapp/fonts';
import { AppProviders } from '@/webapp/Providers';
import AuthenticatedLayout from '@/webapp/layouts/AuthenticatedLayout';
import { AppTheme } from '@/webapp/theme';
import { THEME_SCRIPT } from '@/webapp/theme-script';

// Private: never indexed, links not followed (also Disallow: /app/ in robots.txt, and not in any sitemap).
export const metadata: Metadata = {
  title: { default: 'EwayEasy app', template: '%s | EwayEasy app' },
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};

// data-clarity-mask: session recordings never show what is typed here (e-mail, OTP, API password, invoice data).
export default function WebAppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${appFont.variable} web-app font-app text-ink`} data-clarity-mask="True">
      <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      <AppTheme />
      <AppProviders>
        <AuthenticatedLayout>{children}</AuthenticatedLayout>
      </AppProviders>
    </div>
  );
}
