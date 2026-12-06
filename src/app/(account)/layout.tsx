import { appFont } from '@/webapp/fonts';
import { AuthProviders } from '@/webapp/Providers';
import PublicAuthLayout from '@/webapp/layouts/PublicAuthLayout';

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${appFont.variable} font-app`}>
      <AuthProviders>
        <PublicAuthLayout>{children}</PublicAuthLayout>
      </AuthProviders>
    </div>
  );
}
