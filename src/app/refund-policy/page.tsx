import Link from 'next/link';
import PageHeader from '@/components/PageHeader';
import ComplianceNote from '@/components/ComplianceNote';
import { pageMeta } from '@/lib/seo';
import { SITE, SUPPORT_EMAIL } from '@/lib/site';

export const metadata = pageMeta({
  title: 'Refund Policy: Plans and Cancellation',
  description:
    'How to cancel an E-Way Easy plan, when a payment is refunded, what happens if you paid but the plan is not active, and what becomes of credits bought earlier.',
  path: '/refund-policy',
});

const LAST_UPDATED = '27 December 2026';

function Contact() {
  return SUPPORT_EMAIL ? (
    <a href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent('Payment made but plan not active')}`}>{SUPPORT_EMAIL}</a>
  ) : (
    <Link href="/contact">our contact page</Link>
  );
}

export default function RefundPolicyPage() {
  return (
    <>
      <PageHeader
        eyebrow="Legal"
        title="Refund policy"
        description={`How payments, cancellations and refunds for ${SITE.name} plans are handled.`}
        crumbs={[{ name: 'Refund policy', href: '/refund-policy' }]}
      />

      <div className="container py-12 md:py-16">
        <div className="mx-auto max-w-3xl">
          <ComplianceNote title="In short">
            <p>
              <strong>You can cancel your plan any time in Google Play.</strong> It keeps working until the end of the period
              you paid for, and you are not charged again.
            </p>
            <p>
              <strong>If you paid but the plan is not active</strong>, we will either make it active or refund that payment.
            </p>
            <p>
              <strong>If the government portal refuses an e-way bill or e-invoice</strong>, it does not count in your plan.
            </p>
          </ComplianceNote>
          <p className="mt-6 text-sm text-ink-faint">Last updated: {LAST_UPDATED}</p>

          <div className="prose-content mt-4">
            <p>
              This policy covers {SITE.name} plans bought in the Android app through Google Play. Read it together with our{' '}
              <Link href="/terms-and-conditions">Terms and Conditions</Link> and the <Link href="/pricing">pricing page</Link>.
            </p>

            <h2>1. The free month and plans</h2>
            <ul>
              <li>A new account gets 1 free month. You do not enter payment details for it, and nothing is charged when it ends.</li>
              <li>A plan is a subscription for 1 month, 6 months or 1 year. Google Play takes the payment when you buy it.</li>
              <li>Google Play renews the plan at the end of each period and charges the same period again, until you cancel.</li>
            </ul>

            <h2>2. Cancelling a plan</h2>
            <ul>
              <li>
                Open Google Play on your phone, tap your profile picture, then <strong>Payments &amp; subscriptions →
                Subscriptions → {SITE.name} → Cancel subscription</strong>. You can also reach it from Subscription in the app.
              </li>
              <li>The plan works until the end of the period you paid for. After that it is not renewed.</li>
              <li>
                Removing the app from your phone, or deleting your {SITE.name} account, does not cancel the subscription in
                Google Play. Cancel it there first.
              </li>
              <li>Your invoices and other records are kept. You can still see, print and share them without a plan.</li>
            </ul>

            <h2>3. Refunds</h2>
            <p>
              Google Play takes the payment, so refunds are handled under{' '}
              <a href="https://support.google.com/googleplay/answer/2479637" target="_blank" rel="noopener noreferrer">Google Play&rsquo;s refund policy</a>,
              and you can ask for one there. We do not give money back for the unused part of a period when you cancel in the
              middle of it, except where Google Play or the law requires it.
            </p>
            <p>
              When you change to another plan, what is left of the old one is not lost: Google Play turns its value into extra
              days on the new plan.
            </p>

            <h2>4. Paid, but the plan is not active</h2>
            <ul>
              <li>Don&rsquo;t pay again straight away. Open Subscription in the app after a few minutes; it checks with Google Play.</li>
              <li>Sign in with the same {SITE.name} account you bought the plan from.</li>
              <li>
                If the plan still isn&rsquo;t active, contact us with the details in section 7. After we confirm the payment
                with Google Play, <strong>we will either make the plan active or refund the payment</strong>. The same applies
                if you were charged twice for one purchase.
              </li>
            </ul>

            <h2>5. E-way bills and e-invoices that fail</h2>
            <p>
              An e-way bill or e-invoice counts in your plan only when the government portal makes it. If the portal refuses it,
              it is given back to your plan automatically.
            </p>
            <p>
              Before you try again, check your e-way bill list in the app or the official portal so that you don&rsquo;t
              create a duplicate. If something was counted that did not go through, contact us with the invoice number and a
              screenshot and we will check it.
            </p>
            <p>
              An e-way bill that was made is counted even if the details in it were wrong. To fix mistakes, see the{' '}
              <Link href="/eway-bill-cancellation">cancellation</Link> and <Link href="/eway-bill-correction">correction</Link>{' '}
              guides.
            </p>

            <h2>6. Credits bought earlier</h2>
            <p>
              Before plans, {SITE.name} sold wallet credits. New credits are no longer sold. Credits you bought stay in your
              account and work for e-way bills and e-invoices, 5 credits each, until they are used up. They are not refundable.
              If you paid for credits that were never added, contact us and we will add them or refund that payment.
            </p>

            <h2>7. How to contact us about a payment</h2>
            <p>Email <Contact /> with:</p>
            <ul>
              <li>your business name and the GSTIN shown in the app;</li>
              <li>the date, amount and the Google Play order number (it starts with GPA.);</li>
              <li>a screenshot of the payment confirmation and of the Subscription page;</li>
              <li>the invoice number, if your question is about an e-way bill or e-invoice.</li>
            </ul>
            <p>Never send us your GST portal or e-way bill portal password, or any OTP. We will never ask for them.</p>

            <h2>8. Changes to this policy</h2>
            <p>
              We may update this policy. The &ldquo;Last updated&rdquo; date shows the latest version.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
