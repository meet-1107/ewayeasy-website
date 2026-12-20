import Link from 'next/link';
import PageHeader from '@/components/PageHeader';
import DownloadCTA from '@/components/DownloadCTA';
import PlayBadge from '@/components/PlayBadge';
import ComplianceNote from '@/components/ComplianceNote';
import JsonLd from '@/components/JsonLd';
import ProductShot from '@/components/ProductShot';
import { SectionIntro, ReadingList, FaqList, linkClass, type Faq } from '@/components/solutions/SolutionBlocks';
import { StepList, CheckList } from '@/components/feature-pages/FeatureBlocks';
import SignInCTA from '@/components/SignInCTA';
import { pageMeta, faqLd } from '@/lib/seo';
import VideoEmbed from '@/components/VideoEmbed';
import { API_LOGIN_VIDEO, videoLd } from '@/lib/videos';

const PATH = '/eway-bill-api-setup';

export const metadata = pageMeta({
  title: 'E-Way Bill API Login: Create API Username and Password',
  description:
    'Create the e-way bill API login on the official portal in 5 steps (Registration → For GSP), see what the username looks like, then connect E-Way Easy.',
  path: PATH,
});

const FAQ: Faq[] = [
  {
    q: 'How to generate an API ID for e-way bill?',
    a: 'Log in at ewaybillgst.gov.in with your normal e-way bill login, open Registration → For GSP, verify with the OTP sent to your registered mobile, choose Add/New, pick the GSP, and set a username and password. The portal shows a grey first part; you add a few letters after it. The finished username looks like ABC@2020_API_XYZ.',
  },
  {
    q: 'What does an e-way bill API username look like?',
    a: 'It has three parts: the grey part the portal shows, then _API_, then the letters you chose, for example ABC@2020_API_XYZ. Type all of it, exactly as created; it is case-sensitive. If what you have has no _API_ in it, it is not an API username.',
  },
  {
    q: 'What is an e-way bill API login?',
    a: 'It is a separate username and password, created by a registered taxpayer on the official e-way bill portal, for filing e-way bills through a GST Suvidha Provider (GSP) instead of the portal’s own screens. It is different from your normal portal login.',
  },
  {
    q: 'Is my normal e-way bill portal or GST portal password needed?',
    a: 'No. E-Way Easy uses only the API login you create for this purpose. We never ask for your GST portal password, and nobody from E-Way Easy will ask for it, or for an OTP, over phone, chat or email.',
  },
  {
    q: 'Are e-way bills from E-Way Easy valid?',
    a: 'E-way bills are filed on the official NIC e-way bill system through an authorised GSP, using your own API credentials. The e-way bill number you get is issued by that system, the same as any other e-way bill. You remain responsible for the details you file.',
  },
  {
    q: 'How are my API credentials stored?',
    a: 'Your e-way bill system API login is stored encrypted and is used only to file the e-way bill actions you ask for in the app. You can export your data at any time.',
  },
  {
    q: 'Do I need a separate API login for e-invoices?',
    a: 'Usually not. If your e-way bill API login was made for our GSP, E-Way Easy uses it for e-invoices (IRN) too: NIC lets an API user made for e-way bills through a GSP make e-invoices through the same GSP. The app checks it once with the e-invoice portal and asks for a separate e-invoice API login only if that portal does not accept it.',
  },
  {
    q: 'Something went wrong during setup. Where can I get help?',
    a: 'Follow the guided setup in the app step by step, and use Help inside the app if a step fails. Our help page covers common problems, and the official portal’s user documentation explains API registration from its side.',
  },
];

export default function EwayBillApiSetupPage() {
  return (
    <>
      <JsonLd data={faqLd(FAQ)} />
      <JsonLd data={videoLd(API_LOGIN_VIDEO)} />
      <PageHeader
        eyebrow="Setup & security"
        title="E-way bill API login: create the API username and password"
        description="To file e-way bills from your phone, E-Way Easy uses an e-way bill API login that you create once on the official portal, under Registration → For GSP. Here are the 5 portal steps, what the username looks like, and how your credentials are handled."
        crumbs={[
          { name: 'Features', href: '/features' },
          { name: 'E-way bill API setup', href: PATH },
        ]}
      >
        <div className="flex flex-wrap items-center gap-4">
          <PlayBadge placement="api-setup-hero" />
          <a href="#create" className="btn-ghost-dark">Create the API login: 5 steps</a>
        </div>
      </PageHeader>

      <section className="section" aria-labelledby="what">
        <div className="container grid items-start gap-12 lg:grid-cols-2">
          <SectionIntro id="what" eyebrow="The basics" title="What is an e-way bill API login?">
            <p>
              The official e-way bill system can be used in two ways: through its website screens, or through an API, where
              approved software files e-way bills on your behalf. Software reaches the API through a GST Suvidha Provider
              (GSP) authorised for the e-way bill system.
            </p>
            <p>
              For API filing, a registered taxpayer creates a separate API username and password on the official e-way bill
              portal. This is not your normal portal login and not your GST portal password. It is meant only for filing
              through a GSP, and you can manage it on the portal yourself.
            </p>
            <p>
              The exact screens on the portal can change, so follow the guided setup in the E-Way Easy app together with the{' '}
              <a href="https://docs.ewaybillgst.gov.in/" target="_blank" rel="noopener noreferrer" className={linkClass}>
                official e-way bill user documentation
              </a>
              .
            </p>
          </SectionIntro>
          <div className="card p-6 md:p-8">
            <h3 className="font-display text-lg font-semibold text-ink">How an e-way bill is filed from the app</h3>
            <ol className="mt-5 space-y-4">
              {[
                ['You', 'review the details and tap Generate (or update, extend, cancel, consolidate).'],
                ['E-Way Easy', 'sends that one request, with your own API login, through an authorised GSP.'],
                ['Official NIC e-way bill system', 'checks it and issues the e-way bill number, or rejects it with a reason.'],
                ['The app', 'shows the result. Credits are taken only if the action succeeded.'],
              ].map(([who, what], i) => (
                <li key={who} className="flex gap-3 text-sm leading-6 text-ink-soft">
                  <span aria-hidden className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand-700 text-xs font-bold text-white">
                    {i + 1}
                  </span>
                  <span>
                    <strong className="text-ink">{who}</strong> {what}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section id="create" className="section scroll-mt-20 bg-white" aria-labelledby="create-heading">
        <div className="container">
          <SectionIntro id="create-heading" eyebrow="On the official portal" title="How to create the e-way bill API login (5 steps)">
            <p>
              You make the API login yourself on the official e-way bill portal, once per GSTIN. It takes a few minutes and
              needs the OTP sent to the mobile number registered on the portal. Your CA or accountant can make it for you if
              they have the normal e-way bill login.
            </p>
          </SectionIntro>
          <StepList
            steps={[
              {
                title: 'Log in to the e-way bill portal',
                text: (
                  <>
                    Open{' '}
                    <a href="https://ewaybillgst.gov.in/" target="_blank" rel="noopener noreferrer" className={linkClass}>
                      ewaybillgst.gov.in
                    </a>{' '}
                    and log in with your normal e-way bill username and password.
                  </>
                ),
              },
              {
                title: 'Registration → For GSP',
                text: 'In the menu, open Registration, then For GSP. Tap Send OTP and enter the OTP that comes to your registered mobile.',
              },
              {
                title: 'Add a new GSP',
                text: 'Choose Add/New, then GSP, and pick “Chartered Information Systems Private Limited” from the list. This is the GSP E-Way Easy files through.',
              },
              {
                title: 'Set the API username and password',
                text: 'The username box already shows a grey first part. Type a few letters after it (for example XYZ). Set a password of up to 15 characters and note it exactly as typed: capital and small letters count.',
              },
              {
                title: 'Tap Add and keep both safe',
                text: 'The API login is ready. Your full username looks like ABC@2020_API_XYZ. You will type the username and password into E-Way Easy once.',
              },
            ]}
          />
          <p className="mt-6 text-sm text-ink-soft">
            Menu names can change on the portal. If a screen looks different, check the{' '}
            <a href="https://docs.ewaybillgst.gov.in/" target="_blank" rel="noopener noreferrer" className={linkClass}>
              official user documentation
            </a>{' '}
            or watch the Short below.
          </p>

          <div className="mt-12 grid gap-8 lg:grid-cols-2">
            <div>
              <h3 className="font-display text-xl font-semibold text-ink">What the API username looks like</h3>
              <p className="mt-3 text-ink-soft">
                An e-way bill API username always has <strong className="text-ink">_API_</strong> in the middle. It is the
                grey part the portal shows, then <code>_API_</code>, then your own letters:
              </p>
              <p className="mt-4 rounded-2xl border border-brand-900/10 bg-brand-50 p-4 text-center font-mono text-lg text-ink">
                ABC@2020<strong>_API_</strong>XYZ
              </p>
              <p className="mt-3 text-sm text-ink-soft">
                This is only an example; yours has your own grey part and letters. Type the whole username, exactly as
                created. It is case-sensitive.
              </p>
            </div>
            <div>
              <h3 className="font-display text-xl font-semibold text-ink">Common mistakes when entering it</h3>
              <ul className="mt-4 space-y-3 text-ink-soft">
                {[
                  'Typing the GSTIN instead of the API username.',
                  'Typing an e-mail address or mobile number.',
                  'Typing the normal e-way bill or GST portal login. Those do not work for GSP filing.',
                  'Leaving out the grey part, or the letters after _API_.',
                ].map((t) => (
                  <li key={t} className="flex gap-3">
                    <span aria-hidden className="mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-red-600 text-[11px] font-bold text-white">✕</span>
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-sm text-ink-soft">
                If your CA makes the login, the API login screen in the E-Way Easy web app has a{' '}
                <strong className="text-ink">My CA will make it — send the steps</strong> link that shares these steps,
                with your GSTIN, from your own WhatsApp or share menu.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="setup" className="section scroll-mt-20" aria-labelledby="setup-heading">
        <div className="container grid items-start gap-12 lg:grid-cols-[1fr_auto]">
          <div>
            <SectionIntro id="setup-heading" eyebrow="Setup" title="Four steps from install to your first e-way bill">
              <p>The API connection is a one-time step. After that, filing is part of the normal app flow.</p>
            </SectionIntro>
            <StepList
              steps={[
                {
                  title: 'Sign up and add your GSTIN',
                  text: 'Sign in with email or Google and add your business GSTIN and details.',
                },
                {
                  title: 'Connect your e-way bill API login',
                  text: (
                    <>
                      Enter the API username and password you made in the{' '}
                      <a href="#create" className={linkClass}>5 portal steps above</a>, and pick the GSTIN it was made for.
                    </>
                  ),
                },
                {
                  title: 'Create or import an invoice',
                  text: (
                    <>
                      Make the sales invoice in the app, or{' '}
                      <Link href="/invoice-pdf-to-eway-bill" className={linkClass}>import an invoice PDF</Link> and review
                      the details it reads.
                    </>
                  ),
                },
                {
                  title: 'Tap Generate',
                  text: 'The e-way bill is filed on the official system and the e-way bill number is shown in the app.',
                },
              ]}
            />
            <p className="mt-6 text-sm text-ink-soft">
              What happens on the invoice and review screens is covered in{' '}
              <Link href="/how-it-works" className={linkClass}>how E-Way Easy works</Link>.
            </p>
          </div>
          <div className="mx-auto w-full max-w-sm lg:sticky lg:top-28 lg:w-[380px]">
            <ProductShot
              name="api-login"
              alt="E-Way Easy API login screen: pick the GSTIN, enter the e-way bill API username and password, then Save and verify (sample data)"
            />
          </div>
        </div>
      </section>

      <section className="section bg-white pb-0" aria-labelledby="video">
        <div className="container max-w-4xl">
          <SectionIntro id="video" eyebrow="Watch" title="See the API login being made, step by step">
            <p>
              This 2-minute Short walks through the official e-way bill portal screens, with each tap marked in red: Registration,
              For GSP, the OTP, choosing our GSP, and the API username and password. The voice is in Hindi.
            </p>
          </SectionIntro>
          <div className="mt-8">
            <VideoEmbed video={API_LOGIN_VIDEO} />
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="security">
        <div className="container">
          <SectionIntro id="security" eyebrow="Your data" title="How your credentials and data are handled">
            <p>
              Read the full <Link href="/privacy-policy" className={linkClass}>privacy policy</Link> for details. In short:
            </p>
          </SectionIntro>
          <CheckList
            items={[
              {
                label: 'API login stored encrypted',
                text: 'Your e-way bill system API login is stored encrypted, not in plain text.',
              },
              {
                label: 'Used only when you ask',
                text: 'It is used only for the actions you request in the app: generate, update Part B, extend, cancel or consolidate an e-way bill, and generate or cancel an e-invoice (IRN).',
              },
              {
                label: 'Sign in with email or Google',
                text: 'Your E-Way Easy account uses your email or Google sign-in, separate from any government login.',
              },
              {
                label: 'Export your data any time',
                text: 'Your data is yours. You can export it from the app whenever you want.',
              },
              {
                label: 'Payments through Google Play or UPI',
                text: (
                  <>
                    In the Android app, credits are bought through Google Play’s official billing, with payment details
                    entered on Google Play’s own screens. In the web app, you pay by UPI from the wallet. See{' '}
                    <Link href="/pricing" className={linkClass}>pricing</Link>.
                  </>
                ),
              },
              {
                label: 'Your own credentials, your own filings',
                text: 'Every e-way bill is filed under your GSTIN with your API login, so it appears on the official portal like any other.',
              },
            ]}
          />
        </div>
      </section>

      <section className="section bg-white" aria-labelledby="never">
        <div className="container max-w-3xl">
          <h2 id="never" className="h2">What we will never ask for</h2>
          <ul className="mt-6 space-y-3 text-ink-soft">
            {[
              'Your GST portal password, over phone, WhatsApp, chat or email.',
              'OTPs sent to your registered mobile or email.',
              'Your normal e-way bill portal password. The app needs only the API login you create for GSP filing, entered by you inside the app.',
              'Card numbers, UPI PINs or bank passwords. Payments go through Google Play or your own UPI app.',
            ].map((t) => (
              <li key={t} className="flex gap-3">
                <span aria-hidden className="mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-red-600 text-[11px] font-bold text-white">✕</span>
                <span>{t}</span>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-sm text-ink-soft">
            If anyone claiming to be from E-Way Easy asks for these, do not share them, and tell us through the{' '}
            <Link href="/contact" className={linkClass}>contact page</Link>.
          </p>
        </div>
      </section>

      <section className="container py-12" aria-labelledby="independence">
        <div className="mx-auto max-w-3xl">
          <h2 id="independence" className="sr-only">Independence disclaimer</h2>
          <ComplianceNote title="E-Way Easy is independent">
            <p>
              E-Way Easy is a private app. It is not a government portal and is not affiliated with, endorsed by or
              operated by the Government of India, GSTN or NIC. E-way bills are filed on the official NIC e-way bill
              system, and e-invoices on the official e-invoice system (IRP), through an authorised GSP using your own API
              credentials.
            </p>
            <p>
              You can always use the{' '}
              <a href="https://ewaybillgst.gov.in/" target="_blank" rel="noopener noreferrer" className={linkClass}>
                official e-way bill portal
              </a>{' '}
              directly. You are responsible for the accuracy of what you file. Also read our{' '}
              <Link href="/disclaimer" className={linkClass}>disclaimer</Link>.
            </p>
          </ComplianceNote>
        </div>
      </section>

      <section className="section pt-0" aria-labelledby="read-next">
        <div className="container">
          <SectionIntro id="read-next" eyebrow="Read next" title="After setup" />
          <ReadingList
            items={[
              {
                href: '/eway-bill-management-app',
                label: 'Manage e-way bills in the app',
                text: 'Update Part B, extend, cancel, consolidate and share the PDF.',
              },
              {
                href: '/help',
                label: 'Help and troubleshooting',
                text: 'Answers to common setup and filing problems.',
              },
              {
                href: '/eway-bill-common-errors',
                label: 'Common e-way bill errors',
                text: 'Why the portal rejects an e-way bill, and how to fix the data.',
              },
              {
                href: '/pricing',
                label: 'Pricing and credits',
                text: 'Pay-as-you-go credits, 5 per action, charged only on success.',
              },
            ]}
          />
        </div>
      </section>

      <FaqList id="faq" faq={FAQ} />

      <div className="container pt-16 md:pt-24">
        <SignInCTA
          variant="banner"
          placement="api_setup_footer"
          next="/app/api-login"
          title="Already have the API username? Add it in E-Way Easy"
          text="Sign in with Google or email, add your GSTIN, then enter the API username and password once. After that, e-way bills are filed from your invoices."
          secondary={{ href: '/pricing', label: 'See pricing' }}
        />
      </div>

      <div className="container py-16 md:py-24">
        <DownloadCTA
          placement="api-setup-footer"
          title="Set up once, file from your phone"
          text="Add your GSTIN, connect your e-way bill API login with the guided setup, and generate your first e-way bill."
        />
      </div>
    </>
  );
}
