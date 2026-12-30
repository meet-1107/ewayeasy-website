import Link from 'next/link';
import type { StaticImageData } from 'next/image';
import type { ReactNode } from 'react';
import PageHeader from '@/components/PageHeader';
import PlayBadge from '@/components/PlayBadge';
import ComplianceNote from '@/components/ComplianceNote';
import DataTable from '@/components/DataTable';
import JsonLd from '@/components/JsonLd';
import LinkHub from '@/components/LinkHub';
import ProductShot from '@/components/ProductShot';
import { Ticks } from '@/components/ProductBits';
import { SectionIntro, ReadingList, FaqList, linkClass, type Faq } from '@/components/solutions/SolutionBlocks';
import { StepList, CheckList } from '@/components/feature-pages/FeatureBlocks';
import SignInCTA from '@/components/SignInCTA';
import { SignupButton, TrackedLink } from '@/components/Tracked';
import { absoluteUrl, pageMeta, faqLd } from '@/lib/seo';
import { OFFER_TEXT } from '@/lib/offer';
import VideoEmbed from '@/components/VideoEmbed';
import { API_LOGIN_VIDEO, videoLd } from '@/lib/videos';
// The portal screens from the app's own API login guide (public/app-assets/ewb-guide), cropped to the screen
// itself. Personal details are blurred. The portal's login screen is left out on purpose: this page must never
// look like the official portal.
import menuForGsp from './pictures/menu-for-gsp.webp';
import sendOtp from './pictures/send-otp.webp';
import chooseGsp from './pictures/choose-gsp.webp';
import usernamePassword from './pictures/username-password.webp';
import tapAdd from './pictures/tap-add.webp';

const PATH = '/eway-bill-api-setup';
const GSP_NAME = 'Chartered Information Systems Private Limited';

export const metadata = pageMeta({
  title: 'E-Way Bill API Setup for Businesses: Create the API Login',
  description:
    'Create your e-way bill API login step by step with pictures: 5 steps on the official portal, what the username looks like, and common errors with fixes.',
  path: PATH,
});

type Picture = { src: StaticImageData; alt: string; caption: string };

/** The steps on the official portal. The page and the HowTo markup both read this list, so they always say the same. */
const PORTAL_STEPS: { title: string; text: string; pictures: Picture[] }[] = [
  {
    title: 'Log in to the e-way bill portal',
    text: 'Open ewaybillgst.gov.in and log in with your normal e-way bill username and password.',
    pictures: [],
  },
  {
    title: 'Registration → For GSP',
    text: 'In the left menu, open Registration, then For GSP. Tap Send OTP and enter the OTP that comes to your registered mobile.',
    pictures: [
      {
        src: menuForGsp,
        alt: 'Left menu of the e-way bill portal with Registration marked 1 and For GSP marked 2',
        caption: '1 Registration, then 2 For GSP. Not “For API”, the line below it.',
      },
      {
        src: sendOtp,
        alt: 'Register your GST Suvidha Provider screen with the Send OTP button marked 1 next to the mobile number of the main user',
        caption: '1 Send OTP. It goes to the mobile number shown on this screen.',
      },
    ],
  },
  {
    title: 'Add a new GSP',
    text: `Choose Add/New, then GSP, and pick “${GSP_NAME}” from the list. This is the GSP EwayEasy files through.`,
    pictures: [
      {
        src: chooseGsp,
        alt: `Register screen with Add/New marked 1, GSP marked 2 and ${GSP_NAME} marked 3 in the GSP Name list`,
        caption: `1 Add/New, 2 GSP, then 3 ${GSP_NAME}.`,
      },
    ],
  },
  {
    title: 'Set the API username and password',
    text: 'The username box already shows a grey first part. Type 3 letters after it (for example XYZ), in both username boxes. Set a password of up to 15 characters and note it exactly as typed: capital and small letters count.',
    pictures: [
      {
        src: usernamePassword,
        alt: 'Register screen with the two username boxes marked 1, each with a place for 3 characters after the grey part, and the two password boxes marked 2',
        caption: '1 Your 3 letters, in both boxes. 2 The new password, in both boxes.',
      },
    ],
  },
  {
    title: 'Tap Add and keep both safe',
    text: 'The API login is ready. Your full username looks like ABC@2020_API_XYZ. You will type the username and password into EwayEasy once.',
    pictures: [
      {
        src: tapAdd,
        alt: 'Register screen filled in, with the Add button marked 1',
        caption: '1 Add. Write down the username and password before you leave this screen.',
      },
    ],
  },
];

/** Messages in quotes are the ones the EwayEasy web app shows (src/webapp/shared/ewb-credential.ts, src/app/app/api-login). */
const ERRORS: { label: ReactNode; cells: ReactNode[] }[] = [
  {
    label: '“API username format is not right”, or “This is your GSTIN”',
    cells: [
      <>The username has no <code>_API_</code> in it. You typed your GSTIN, e-mail, mobile number or normal portal username.</>,
      <>Type the username you made under Registration → For GSP. It looks like <code>ABC@2020_API_XYZ</code>. Not made yet? Do the <a href="#create">5 steps</a> first.</>,
    ],
  },
  {
    label: '“Add the grey part before _API_”, or “Add your letters after _API_”',
    cells: [
      'Only a part of the username was typed.',
      <>Type all three parts in one go: the grey part from the portal, then <code>_API_</code> in capital letters, then your own letters.</>,
    ],
  },
  {
    label: '“Login not accepted” (portal code 108), and the username is right',
    cells: [
      'The password is your normal e-way bill or GST portal password, or it is not typed exactly as you set it.',
      'Type the password you made for the API username in step 4. It has up to 15 characters, and capital and small letters count.',
    ],
  },
  {
    label: 'Wrong GSP, or no GSP chosen (portal code 111)',
    cells: [
      'The API login was made for another GSP or other software. An API login works only with the GSP it was made for.',
      <>Open Registration → For GSP → Add/New again and choose <strong>{GSP_NAME}</strong>. Then enter the new username and password.</>,
    ],
  },
  {
    label: 'The login is for another GSTIN',
    cells: [
      'Each GSTIN has its own API login. The GSTIN picked in EwayEasy is not the one you made the login for.',
      'Pick the GSTIN the login was made for, or log in to the portal for the right GSTIN and make a new one there.',
    ],
  },
  {
    label: 'The OTP does not come',
    cells: [
      'It goes to the registered mobile, which may be an old number or your accountant’s phone.',
      'Check whose phone it is, its network and its DND setting. Wait a few minutes and try again. If the number has changed, update it on the GST portal first.',
    ],
  },
  {
    label: 'You are told to wait or try again later, or see “Saved, not verified yet”',
    cells: [
      'There were too many tries in a short time, or the portal is slow.',
      'Stop, wait, then try once. If EwayEasy has saved the login, it checks it when you make your first e-way bill.',
    ],
  },
  {
    label: 'You forgot the API password',
    cells: [
      'EwayEasy never shows a saved password again, not even to you.',
      'On the portal, open Registration → For GSP and use Change Password. Then update it in EwayEasy too.',
    ],
  },
  {
    label: 'E-way bills work, but the e-invoice portal refuses the login',
    cells: [
      'On most accounts the same login works for both. Sometimes the e-invoice portal does not accept it.',
      <>EwayEasy tells you if this happens. Then make a <Link href="/einvoice-api-login">separate e-invoice API login</Link>.</>,
    ],
  },
];

const HOW_USED: { label: ReactNode; cells: ReactNode[] }[] = [
  {
    label: 'Your GSTIN',
    cells: [
      'An API login belongs to one GSTIN, and your bills are filed under it.',
      'Saved in your EwayEasy account and sent with each e-way bill or e-invoice.',
      'We never file anything you did not ask for.',
    ],
  },
  {
    label: 'API username',
    cells: [
      'It tells the official system whose API login is being used.',
      'Saved next to your GSTIN. You can see it under Saved logins.',
      'We never need your normal portal username in its place.',
    ],
  },
  {
    label: 'API password',
    cells: [
      'It proves to the official system that you allowed the request.',
      'To our server, where it is stored encrypted. It is sent through the authorised GSP only to check the login and to file what you ask for.',
      'We never show it again, and never ask for it by phone, WhatsApp, chat or email.',
    ],
  },
  {
    label: 'OTP from the e-way bill portal',
    cells: [
      'You need it only on the portal, in step 2.',
      'You type it on the official portal. It does not come to EwayEasy.',
      'We never ask you for it.',
    ],
  },
  {
    label: 'Normal e-way bill or GST portal password',
    cells: [
      'Not needed in EwayEasy.',
      'It stays with you.',
      'We never ask you for it.',
    ],
  },
];

const FAQ: Faq[] = [
  {
    q: 'How to generate an API ID for e-way bill?',
    a: 'Log in at ewaybillgst.gov.in with your normal e-way bill login, open Registration → For GSP, verify with the OTP sent to your registered mobile, choose Add/New, pick the GSP, and set a username and password. The portal shows a grey first part; you add 3 letters after it and tap Add. The finished username looks like ABC@2020_API_XYZ.',
  },
  {
    q: 'What does an e-way bill API username look like?',
    a: 'It has three parts: the grey part the portal shows, then _API_, then the letters you chose, for example ABC@2020_API_XYZ. Type all of it, exactly as created; it is case-sensitive. If what you have has no _API_ in it, it is not an API username.',
  },
  {
    q: 'Is my normal e-way bill portal or GST portal password needed?',
    a: 'Not in EwayEasy. You use your normal e-way bill login only on the official portal, to create the API login. We never ask for your portal password, and nobody from EwayEasy will ask for it, or for a portal OTP, over phone, chat or email.',
  },
  {
    q: 'Can my CA or accountant create the API login for me?',
    a: 'Yes, if they have the normal e-way bill login of your GSTIN and can get the OTP from the registered mobile. They then give you the API username and password, exactly as typed. The API login screen in the EwayEasy web app has a link that sends them these steps from your own WhatsApp or share menu.',
  },
  {
    q: 'How do I change or remove the API login later?',
    a: 'In the EwayEasy web app, open the API login screen. Each saved GSTIN has Update and Remove next to it. After you remove a login, e-way bills for that GSTIN cannot be made in EwayEasy until you add one again. The password itself is changed on the official portal, under Registration → For GSP; then update it in EwayEasy too.',
  },
  {
    q: 'Do I need a separate API login for e-invoices?',
    a: 'Usually not. If your e-way bill API login was made for our GSP, EwayEasy uses it for e-invoices (IRN) too: NIC lets an API user made for e-way bills through a GSP make e-invoices through the same GSP. The app checks it once with the e-invoice portal and asks for a separate e-invoice API login only if that portal does not accept it.',
  },
  {
    q: 'How are my API credentials stored?',
    a: 'Your e-way bill system API login is stored encrypted and is used only for the e-way bill and e-invoice actions you ask for in the app. You can export your data at any time.',
  },
  {
    q: 'Are e-way bills from EwayEasy valid?',
    a: 'E-way bills are filed on the official NIC e-way bill system through an authorised GSP, using your own API credentials. The e-way bill number you get is issued by that system, the same as any other e-way bill. You remain responsible for the details you file.',
  },
];

function PortalPicture({ picture }: { picture: Picture }) {
  return (
    <figure className="overflow-hidden rounded-2xl border border-brand-900/10 bg-cream">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={picture.src.src}
        width={picture.src.width}
        height={picture.src.height}
        alt={picture.alt}
        loading="lazy"
        decoding="async"
        className="block h-auto w-full"
      />
      <figcaption className="border-t border-brand-900/10 bg-white px-4 py-3 text-sm text-ink-soft">{picture.caption}</figcaption>
    </figure>
  );
}

export default function EwayBillApiSetupPage() {
  return (
    <>
      <JsonLd data={faqLd(FAQ)} />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'HowTo',
          name: 'How to create the e-way bill API login (5 steps)',
          step: PORTAL_STEPS.map((s, i) => ({
            '@type': 'HowToStep',
            position: i + 1,
            name: s.title,
            text: s.text,
            url: absoluteUrl(`${PATH}#step-${i + 1}`),
            ...(s.pictures.length ? { image: s.pictures.map((p) => absoluteUrl(p.src.src)) } : {}),
          })),
        }}
      />
      <JsonLd data={videoLd(API_LOGIN_VIDEO)} />
      <PageHeader
        eyebrow="Setup & security"
        title="E-way bill API setup for businesses: create the API login"
        description="An API login is a second username and password that lets your billing software make e-way bills for you. You create it once on the official portal, under Registration → For GSP. Here are the 5 steps with pictures, the common errors, and what EwayEasy does with it."
        crumbs={[
          { name: 'Features', href: '/features' },
          { name: 'E-way bill API setup', href: PATH },
        ]}
      >
        <div className="flex flex-wrap items-center gap-4">
          <a href="#create" className="btn-sand">See the 5 steps</a>
          <a href="#errors" className="btn-ghost-dark">Login refused? See the fixes</a>
          <PlayBadge placement="api-setup-hero" />
        </div>
      </PageHeader>

      <section className="section" aria-labelledby="before">
        <div className="container">
          <SectionIntro id="before" eyebrow="Before you start" title="Do you need this, and what should you keep ready?">
            <p>
              You need an API login only if billing software makes your e-way bills. You do not need it to use the official
              portal by hand, or to make GST invoices in EwayEasy.
            </p>
          </SectionIntro>
          <div className="mt-8 grid gap-5 lg:grid-cols-3">
            <div className="card p-6">
              <h3 className="font-display text-lg font-semibold text-ink">Who needs it</h3>
              <Ticks
                className="mt-4 text-[15px] leading-6"
                items={[
                  'Businesses that make e-way bills from their invoices in software such as EwayEasy.',
                  'Each GSTIN needs its own API login.',
                  'If you type every e-way bill on the portal yourself, you can skip this.',
                ]}
              />
            </div>
            <div className="card p-6">
              <h3 className="font-display text-lg font-semibold text-ink">How long it is</h3>
              <Ticks
                className="mt-4 text-[15px] leading-6"
                items={[
                  '5 steps on the official portal.',
                  '1 step in EwayEasy: type the username and password, then tap Save and verify.',
                  'You do it once for a GSTIN, not for every bill.',
                ]}
              />
            </div>
            <div className="card p-6">
              <h3 className="font-display text-lg font-semibold text-ink">Keep ready</h3>
              <Ticks
                className="mt-4 text-[15px] leading-6"
                items={[
                  <>
                    Your normal e-way bill username and password. None yet, or forgotten? See{' '}
                    <Link href="/eway-bill-login" className={linkClass}>e-way bill portal login</Link>.
                  </>,
                  'The phone with the registered mobile number, for the OTP.',
                  <>The GSP name to choose: <strong>{GSP_NAME}</strong>.</>,
                  'Pen and paper, to note the new username and password.',
                ]}
              />
            </div>
          </div>
        </div>
      </section>

      <section className="section bg-white" aria-labelledby="what">
        <div className="container grid grid-cols-1 items-start gap-12 lg:grid-cols-2">
          <SectionIntro id="what" eyebrow="The basics" title="What is an e-way bill API login?">
            <p>
              An e-way bill API login is a separate username and password for software. A registered business creates it on
              the official e-way bill portal. With it, approved software can file e-way bills for that GSTIN, so nobody has
              to type them on the portal.
            </p>
            <p>
              The software reaches the portal through a GST Suvidha Provider (GSP), a company authorised for the e-way bill
              system. That is why you choose a GSP name while creating the login.
            </p>
            <p>
              Think of it as a second key. Your normal portal login stays with you. The API login is meant only for filing
              through the GSP, and you manage it on the portal yourself.
            </p>
          </SectionIntro>
          <div className="card p-6 md:p-8">
            <h3 className="font-display text-lg font-semibold text-ink">How an e-way bill is filed from the app</h3>
            <ol className="mt-5 space-y-4">
              {[
                ['You', 'review the details and tap Generate (or update, extend, cancel, consolidate).'],
                ['EwayEasy', 'sends that one request, with your own API login, through an authorised GSP.'],
                ['Official NIC e-way bill system', 'checks it and issues the e-way bill number, or rejects it with a reason.'],
                ['The app', 'shows the result. A bill the system refuses does not count in your plan.'],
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

      <section id="create" className="section scroll-mt-20" aria-labelledby="create-heading">
        <div className="container">
          <SectionIntro id="create-heading" eyebrow="On the official portal" title="How to create the e-way bill API login (5 steps)">
            <p>
              You make the API login yourself on the government’s e-way bill portal, once per GSTIN. You need your normal
              e-way bill login and the OTP sent to the registered mobile. Your CA or accountant can make it for you if they
              have both.
            </p>
            <p>
              EwayEasy is independent software. These steps are done on{' '}
              <a href="https://ewaybillgst.gov.in/" target="_blank" rel="noopener noreferrer" className={linkClass}>
                ewaybillgst.gov.in
              </a>
              , not on our site.
            </p>
          </SectionIntro>
          <ol className="mt-8 space-y-5">
            {PORTAL_STEPS.map((s, i) => (
              <li key={s.title} id={`step-${i + 1}`} className="card grid scroll-mt-24 items-start gap-6 p-5 md:p-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
                <div className="flex gap-4">
                  <span aria-hidden className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-700 font-bold text-white">
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-semibold text-ink">{s.title}</h3>
                    <p className="mt-2 leading-7 text-ink-soft">{s.text}</p>
                  </div>
                </div>
                {s.pictures.length ? (
                  <div className={`grid items-start gap-4 ${s.pictures.length > 1 ? 'sm:grid-cols-2' : ''}`}>
                    {s.pictures.map((p) => <PortalPicture key={p.alt} picture={p} />)}
                  </div>
                ) : (
                  <div className="rounded-2xl bg-brand-50 p-5 text-[15px] leading-7 text-ink-soft">
                    <p>
                      <a href="https://ewaybillgst.gov.in/" target="_blank" rel="noopener noreferrer" className={linkClass}>
                        Open the official portal, ewaybillgst.gov.in
                      </a>
                    </p>
                    <p className="mt-1">
                      Check that the address ends in <strong className="text-ink">gov.in</strong> before you type your password.
                      Cannot get in? See{' '}
                      <Link href="/eway-bill-login#common-login-problems-and-fixes" className={linkClass}>login problems and fixes</Link>.
                    </p>
                  </div>
                )}
              </li>
            ))}
          </ol>
          <p className="mt-6 text-sm text-ink-soft">
            The pictures show the official portal’s own screens, with personal details blurred. Menu names can change on the
            portal. If a screen looks different, check the{' '}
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
              <h3 className="font-display text-xl font-semibold text-ink">If your CA or accountant makes it</h3>
              <p className="mt-3 text-ink-soft">
                The API login screen in the EwayEasy web app has a link for this,{' '}
                <strong className="text-ink">My CA will make it</strong>. It shares these steps, with your GSTIN, from your
                own WhatsApp or share menu.
              </p>
              <p className="mt-3 text-ink-soft">
                Agree on a time first. The OTP comes to the registered mobile, so the person with that phone has to be
                there.
              </p>
              <p className="mt-3 text-ink-soft">
                Ask for the username and password exactly as they were typed. One capital letter in the wrong place is
                enough for the portal to refuse it.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section bg-white" aria-labelledby="video">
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

      <section id="setup" className="section scroll-mt-20" aria-labelledby="setup-heading">
        <div className="container">
          <div className="grid items-start gap-12 lg:grid-cols-[1fr_auto]">
            <div>
              <SectionIntro id="setup-heading" eyebrow="Setup" title="Four steps from install to your first e-way bill">
                <p>
                  The API login is ready. Now enter it in EwayEasy once. After that, filing is part of the normal flow, on
                  the web and on Android.
                </p>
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
                        Pick the GSTIN, enter the API username and password you made in the{' '}
                        <a href="#create" className={linkClass}>5 portal steps above</a>, and tap Save and verify. EwayEasy
                        checks it with the portal straight away.
                      </>
                    ),
                  },
                  {
                    title: 'Create an invoice',
                    text: (
                      <>
                        Make the sales invoice in the app or on the web, or pick one you saved. Its details fill the e-way bill.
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
                <Link href="/how-it-works" className={linkClass}>how EwayEasy works</Link>.
              </p>
            </div>
            <div className="mx-auto w-full max-w-sm lg:sticky lg:top-28 lg:w-[380px]">
              <ProductShot
                name="api-login"
                alt="EwayEasy API login screen: pick the GSTIN, enter the e-way bill API username and password, then Save and verify (sample data)"
              />
            </div>
          </div>

          <div id="next" className="mt-14 scroll-mt-24">
            <h3 className="font-display text-2xl font-bold text-ink">API login made? What to do next</h3>
            <div className="mt-6 grid gap-5 md:grid-cols-3">
              <div className="card flex flex-col p-6">
                <h4 className="font-display text-lg font-semibold text-ink">1. Create your account</h4>
                <p className="mb-5 mt-2 text-[15px] leading-6 text-ink-soft">
                  Add your GSTIN and enter the API login. {OFFER_TEXT.trial}. {OFFER_TEXT.noCard}.
                </p>
                <SignupButton placement="api_setup_next" next="/app/api-login" label="Create an account" className="btn-green mt-auto" />
              </div>
              <div className="card flex flex-col p-6">
                <h4 className="font-display text-lg font-semibold text-ink">2. Get the app</h4>
                <p className="mb-5 mt-2 text-[15px] leading-6 text-ink-soft">
                  Use the same account on your Android phone. What you save on the web is there too.
                </p>
                <TrackedLink href="/download" event="app_download_click" placement="api_setup_next" className="btn-ghost mt-auto">Download the app</TrackedLink>
              </div>
              <div className="card flex flex-col p-6">
                <h4 className="font-display text-lg font-semibold text-ink">3. Make your first e-way bill</h4>
                <p className="mb-5 mt-2 text-[15px] leading-6 text-ink-soft">
                  See how your invoice fills the e-way bill, and what to check before you tap Generate.
                </p>
                <Link href="/eway-bill-generator" className="btn-ghost mt-auto">See the e-way bill generator</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="errors" className="section scroll-mt-20 bg-white" aria-labelledby="errors-heading">
        <div className="container">
          <SectionIntro id="errors-heading" eyebrow="Login refused?" title="Common errors and fixes">
            <p>
              When the portal refuses an API login, it does not say which part is wrong. Check in this order: the username,
              the password, then the GSP. Do not keep trying the same login; fix one thing first.
            </p>
          </SectionIntro>
          <div className="mt-8">
            <DataTable
              caption="Common e-way bill API login errors, why they happen and how to fix them"
              columns={['What you see', 'Why it happens', 'What to do']}
              rows={ERRORS}
              width="wide"
            />
          </div>
          <p className="mt-6 text-ink-soft">
            Login accepted, but a bill is refused? That is about the bill, not the login. See{' '}
            <Link href="/eway-bill-common-errors" className={linkClass}>common e-way bill errors</Link>. Still stuck? Use Help
            inside the app or our <Link href="/help" className={linkClass}>help page</Link>.
          </p>
        </div>
      </section>

      <section className="section" aria-labelledby="security">
        <div className="container">
          <SectionIntro id="security" eyebrow="Your data" title="How EwayEasy uses your API login">
            <p>
              EwayEasy uses your API login only to check that it works and to file the e-way bills and e-invoices you ask
              for. The password is stored encrypted. You can change or remove the login when you want.
            </p>
          </SectionIntro>
          <div className="mt-8">
            <DataTable
              caption="What EwayEasy asks for, why, where it goes and what we never do"
              columns={['What you enter', 'Why it is needed', 'Where it goes', 'What we never do']}
              rows={HOW_USED}
              width="wide"
            />
          </div>
          <CheckList
            items={[
              {
                label: 'Used only when you ask',
                text: 'Generate, update Part B, extend, cancel or consolidate an e-way bill, and generate or cancel an e-invoice (IRN).',
              },
              {
                label: 'Change or remove it',
                text: 'The API login screen in the web app has Update and Remove next to each GSTIN. After Remove, e-way bills for that GSTIN stop until you add a login again.',
              },
              {
                label: 'Sign in with email or Google',
                text: 'Your EwayEasy account uses your email or Google sign-in, separate from any government login.',
              },
              {
                label: 'Your own credentials, your own filings',
                text: 'Every e-way bill is filed under your GSTIN with your API login, so it appears on the official portal like any other.',
              },
              {
                label: 'Export your data any time',
                text: (
                  <>
                    Your data is yours. You can export it from the app whenever you want. See also our{' '}
                    <Link href="/privacy-policy" className={linkClass}>privacy policy</Link>.
                  </>
                ),
              },
              {
                label: 'Payments through Google Play',
                text: (
                  <>
                    Plans are bought in the Android app through Google Play’s official billing, with payment details
                    entered on Google Play’s own screens. The website takes no payments. See{' '}
                    <Link href="/pricing" className={linkClass}>pricing</Link>.
                  </>
                ),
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
              'Portal OTPs sent to your registered mobile or email.',
              'Your normal e-way bill portal password. The app needs only the API login you create for GSP filing, entered by you inside the app.',
              'Card numbers, UPI PINs or bank passwords. Payments go through Google Play.',
            ].map((t) => (
              <li key={t} className="flex gap-3">
                <span aria-hidden className="mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-red-600 text-[11px] font-bold text-white">✕</span>
                <span>{t}</span>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-sm text-ink-soft">
            If anyone claiming to be from EwayEasy asks for these, do not share them, and tell us through the{' '}
            <Link href="/contact" className={linkClass}>contact page</Link>.
          </p>
        </div>
      </section>

      <section className="container py-12" aria-labelledby="independence">
        <div className="mx-auto max-w-3xl">
          <h2 id="independence" className="sr-only">Independence disclaimer</h2>
          <ComplianceNote title="EwayEasy is independent">
            <p>
              EwayEasy is a private app. It is not a government portal and is not affiliated with, endorsed by or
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
                href: '/eway-bill-login',
                label: 'E-way bill portal login',
                text: 'Log in to the official site, or get back a forgotten username or password.',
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
                href: '/eway-bill-generation',
                label: 'How to generate an e-way bill',
                text: 'Every field explained, in EwayEasy and on the official portal.',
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
          title="Already have the API username? Add it in EwayEasy"
          text="Sign in with Google or email, add your GSTIN, then enter the API username and password once. After that, e-way bills are filed from your invoices."
          secondary={{ href: '/pricing', label: 'See pricing' }}
        />
      </div>

      <div className="container py-16 md:py-24">
        <LinkHub current={PATH} />
      </div>
    </>
  );
}
