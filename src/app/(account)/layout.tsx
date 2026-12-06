import { appFont } from '@/webapp/fonts';
import { AuthProviders } from '@/webapp/Providers';
import PublicAuthLayout from '@/webapp/layouts/PublicAuthLayout';

// data-clarity-mask: session recordings never show what is typed here (e-mail, OTP, API password, invoice data).
export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${appFont.variable} font-app`} data-clarity-mask="True">
      <AuthProviders>
        <PublicAuthLayout>{children}</PublicAuthLayout>
      </AuthProviders>
    </div>
  );
}
