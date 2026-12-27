import { pageMeta } from '@/lib/seo';
import AuthScreen from '@/webapp/AuthScreen';

export const metadata = pageMeta({
  title: 'Reset your EwayEasy password',
  description: 'Get a link to set a new password for your EwayEasy account.',
  path: '/forgot-password',
  noindex: true,
  nofollow: true,
});

export default function Page() {
  return <AuthScreen mode="forgot" />;
}
