import { pageMeta } from '@/lib/seo';
import AuthScreen from '@/webapp/AuthScreen';

export const metadata = pageMeta({
  title: 'Sign in to EwayEasy',
  description: 'Sign in to EwayEasy with Google or e-mail. The same account and data as the EwayEasy Android app.',
  path: '/login',
  noindex: true,
  nofollow: true,
});

export default function Page() {
  return <AuthScreen mode="sign-in" />;
}
