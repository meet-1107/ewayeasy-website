import { pageMeta } from '@/lib/seo';
import WebAppFrame from '@/components/WebAppFrame';

export const metadata = pageMeta({
  title: 'Sign in to E-Way Easy',
  description:
    'Sign in to E-Way Easy on the web: add your business, set up the e-way bill API login once, and generate GST invoices and e-way bills from your desktop.',
  path: '/app',
  noindex: true,
});

export default function AppPage() {
  return <WebAppFrame />;
}
