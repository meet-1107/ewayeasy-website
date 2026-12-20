import Link from 'next/link';
import ToolPageLayout, { type Faq } from '@/components/tools/ToolPageLayout';
import EligibilityChecker from '@/components/tools/EligibilityChecker';
import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta({
  title: 'Is an E-Way Bill Required? ₹50,000 Limit Checker (With GST)',
  description:
    'Check if your goods need an e-way bill: the ₹50,000 limit with GST, sales returns, job work, unregistered suppliers and when Part B can be left out. Free.',
  path: '/tools/eway-bill-eligibility-checker',
});

const faq: Faq[] = [
  {
    q: 'Is the ₹50,000 limit with or without GST?',
    a: 'With GST. Consignment value includes the taxable value and the tax charged, but excludes the value of exempt supplies billed on the same document.',
  },
  {
    q: 'When is an e-way bill required even below ₹50,000?',
    a: 'For inter-state movement of goods by a principal to a job worker, and for inter-state transport of specified handicraft goods by a person exempt from registration, an e-way bill is required irrespective of value.',
  },
  {
    q: 'Do all states use ₹50,000 for movement within the state?',
    a: 'No. Some states have notified a different (higher) threshold for intra-state movement. Check your state’s latest notification instead of assuming.',
  },
  {
    q: 'Is an e-way bill required for a sales return?',
    a: 'Yes, if the goods coming back are worth more than ₹50,000 with GST. A return is a new movement, so the outward e-way bill cannot be reused. Whoever causes the return generates the new one, commonly the registered buyer or the transporter.',
  },
  {
    q: 'Is Part B mandatory in an e-way bill?',
    a: 'Yes, for almost every movement: an e-way bill is valid for moving goods only once Part B is filled. The exception is a leg of up to 50 km within the same state between your place and the transporter’s, or the transporter’s and the buyer’s.',
  },
  {
    q: 'Is the limit per invoice or per vehicle?',
    a: 'Generally per consignment, on its own invoice or challan, so several invoices in one truck are tested one by one. Splitting one real supply into small invoices to stay under the limit is a different matter, and officers look through it.',
  },
  {
    q: 'Who generates the e-way bill when I buy from an unregistered supplier?',
    a: 'You do, as the registered buyer. Rule 138 covers inward supply from an unregistered person, and the registered recipient generates the e-way bill when the value test is met.',
  },
  {
    q: 'Is a stock transfer to my own branch covered?',
    a: 'Yes, it can be. Rule 138 covers movement for reasons other than supply too, so the value threshold applies to branch transfers, exhibitions and job work.',
  },
  {
    q: 'Can I rely on this result?',
    a: 'Treat it as a first check. Exemptions have conditions and the rules change. Verify on the official portal, CBIC GST or with your tax adviser.',
  },
];

export default function Page() {
  return (
    <ToolPageLayout
      slug="eway-bill-eligibility-checker"
      title="Is an E-Way Bill Required? Eligibility Checker"
      description="Answer a few questions to see whether your goods need an e-way bill, whether Part B can be left out, and which exceptions to check. Enter the amount with or without GST."
      tool={<EligibilityChecker />}
      faq={faq}
      related={['distance-calculator', 'igst-or-cgst-sgst-checker', 'gst-calculator']}
      disclaimer={
        <p>
          This checker gives a preliminary indication based on the general position under Section 68 of the CGST Act and
          Rule 138 of the CGST Rules, 2017. It does not determine the legally correct treatment for your transaction and does
          not cover every exemption or state notification. Verify on the{' '}
          <a className="underline" href="https://ewaybillgst.gov.in/" target="_blank" rel="noopener noreferrer">e-way bill portal</a> and{' '}
          <a className="underline" href="https://cbic-gst.gov.in/" target="_blank" rel="noopener noreferrer">CBIC GST</a>. E-Way Easy is not affiliated with GSTN or NIC.
        </p>
      }
    >
      <h2>How much value needs an e-way bill?</h2>
      <p>
        An e-way bill is generally needed when the consignment value is more than ₹50,000. Exactly ₹50,000 does not cross the
        limit. Below it, you still need one for inter-state movement to a job worker, and for inter-state handicraft goods
        moved by a person exempt from registration. Some states set a higher limit for movement within the state.
      </p>
      <h3>Is the ₹50,000 limit including GST?</h3>
      <p>
        Yes. The consignment value is the invoice value with GST and any cess, minus exempt items billed on the same invoice.
        So a price that is under ₹50,000 before tax can still need an e-way bill. Choose “Before GST” in the checker and it
        adds the tax for you.
      </p>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Example (illustrative)</th><th>Amount</th></tr></thead>
          <tbody>
            <tr><td>Taxable value of the goods</td><td>₹45,000</td></tr>
            <tr><td>GST at 18%</td><td>₹8,100</td></tr>
            <tr><td>Consignment value</td><td>₹53,100: above ₹50,000, so an e-way bill is needed</td></tr>
          </tbody>
        </table>
      </div>
      <p>
        More worked cases, including exempt lines on the same invoice, are in{' '}
        <Link href="/blog/eway-bill-limit-50000-threshold-exceptions#is-the-50000-limit-with-or-without-gst">is the ₹50,000 limit with or without GST</Link>.
      </p>

      <h2>How the checker decides</h2>
      <ol>
        <li><strong>Exemptions first.</strong> Goods carried by non-motorised conveyance, or goods you confirm are in the Annexure to Rule 138(14), are shown as likely not required.</li>
        <li><strong>Required irrespective of value.</strong> Inter-state movement to a job worker, and inter-state transport of specified handicrafts by a person exempt from registration.</li>
        <li><strong>Value test.</strong> Otherwise, the consignment value (with GST) is compared with ₹50,000. Above it, an e-way bill is likely required. The same test applies to sales returns, stock transfers, exhibitions and purchases from an unregistered supplier.</li>
        <li><strong>Unsure about exemption?</strong> If the result would otherwise be “required” and you are not sure the goods are exempt, it shows “Review needed”.</li>
      </ol>
      <h3>Example (illustrative)</h3>
      <p>
        A Ludhiana hosiery unit sends fabric worth ₹30,000 to a job worker in Himachal Pradesh. The value is below
        ₹50,000, but because this is inter-state movement to a job worker, an e-way bill is likely required. The same
        fabric sent to a job worker within Punjab would follow the value test (and any state threshold).
      </p>
      <h2>Sales returns and purchases from unregistered suppliers</h2>
      <p>
        A sales return is a fresh movement back to the supplier, so the ₹50,000 test applies to the goods coming back and the
        outward e-way bill cannot be reused. Whoever causes the return generates the new one, commonly the registered buyer
        or the transporter. When you buy from an unregistered supplier, you generate the e-way bill as the registered buyer.
      </p>
      <p>
        Returns, supply on approval, exhibitions and goods sent in lots are covered in{' '}
        <Link href="/blog/eway-bill-returns-and-special-transactions">e-way bills for returns and special transactions</Link>.
      </p>

      <h2>Is Part B mandatory?</h2>
      <p>
        Yes, for almost every movement. An e-way bill is valid for moving goods only once Part B is filled: the vehicle
        number for road, or the transport document number for rail, air or ship. The one exception is a short leg within the
        same state, covered below.
      </p>
      <h3>Part B and the 50 km rule</h3>
      <p>
        If goods move within the same state up to 50 km from the consignor&apos;s place to the transporter&apos;s place for further
        transport (or from the transporter to the consignee), Part B (vehicle details) is not required — Part A still is.
        More in <Link href="/eway-bill-distance-rules">e-way bill distance rules</Link>,{' '}
        <Link href="/blog/eway-bill-part-a-and-part-b-explained#is-part-b-compulsory">is Part B compulsory?</Link> and{' '}
        <Link href="/eway-bill-rules">Rule 138 explained</Link>.
      </p>

      <h2>Several invoices in one truck</h2>
      <p>
        The limit is generally tested per consignment, on its own invoice or challan, so several invoices in one truck are
        each assessed separately. Carry every invoice, including those without an e-way bill. Splitting one real order into
        small invoices to stay under ₹50,000 is different, and officers look through it. Details are in{' '}
        <Link href="/blog/eway-bill-limit-50000-threshold-exceptions#per-invoice-or-per-vehicle">per invoice or per vehicle?</Link>
      </p>
    </ToolPageLayout>
  );
}
