import { pageMeta } from '@/lib/seo';
import AuthScreen from '@/webapp/AuthScreen';

export const metadata = pageMeta({
  title: 'Create your EwayEasy account',
  description: 'Create an EwayEasy account to make GST sales invoices and e-way bills from your desktop or phone.',
  path: '/register',
  noindex: true,
  nofollow: true,
});

export default function Page() {
  return <AuthScreen mode="register" />;
}
