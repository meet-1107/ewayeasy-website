import Link from 'next/link';
import ToolPageLayout, { type Faq } from '@/components/tools/ToolPageLayout';
import TaxTypeChecker from '@/components/tools/TaxTypeChecker';
import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta({
  title: 'IGST or CGST + SGST Checker: Which GST to Charge on Goods',
  description:
    'Pick your state, the buyer and where the goods are delivered to see IGST or CGST + SGST/UTGST, with the place of supply and the IGST Act rule. Free.',
  path: '/tools/igst-or-cgst-sgst-checker',
});

const faq: Faq[] = [
  {
    q: 'When do I charge IGST instead of CGST and SGST?',
    a: 'Charge IGST when the place of supply is in a different state or UT from the registration that issues the invoice. Supplies to an SEZ unit or developer and exports are IGST too, even within your state. When the place of supply is in your own state, charge CGST + SGST, or CGST + UTGST in a UT without a legislature.',
  },
  {
    q: 'Is it decided by the buyer’s GSTIN state or the delivery address?',
    a: 'For goods that move to a registered buyer, the place of supply is where the movement ends for delivery to the buyer (section 10(1)(a) of the IGST Act). The exception is bill-to-ship-to: when you deliver to someone else on the buyer’s instructions, the place of supply is the buyer’s principal place of business (section 10(1)(b)). So the GSTIN state is often, but not always, the answer.',
  },
  {
    q: 'What if the buyer is not registered under GST?',
    a: 'Since 1 October 2023, the place of supply is the buyer’s address recorded on the invoice, or your own location if no address is recorded (section 10(1)(ca) of the IGST Act). Writing only the state’s name counts as recording the address. If the billing and delivery addresses differ, record the delivery address and use it.',
  },
  {
    q: 'Is a supply to an SEZ unit in my own state IGST?',
    a: 'Yes. Section 7(5)(b) treats supplies to an SEZ unit or developer as inter-state, and the proviso to section 8(1) says they are not intra-state. Supplies for authorised operations are zero-rated, usually made under a Letter of Undertaking (LUT) without charging IGST.',
  },
  {
    q: 'Which Union territories charge UTGST instead of SGST?',
    a: 'Andaman and Nicobar Islands, Lakshadweep, Dadra and Nagar Haveli and Daman and Diu, Ladakh, Chandigarh and “other territory”, as listed in section 2(8) of the UTGST Act. Delhi, Puducherry and Jammu and Kashmir have their own legislatures, so they charge SGST.',
  },
  {
    q: 'What if the buyer collects the goods from my godown?',
    a: 'For a registered buyer, section 10(1)(a) covers movement by the recipient too, so the place where the movement ends for delivery still decides. Where that is can be unclear for ex-works sales, so record the delivery terms on the invoice and take advice if the buyer is in another state. For an unregistered buyer, the address on the invoice decides.',
  },
  {
    q: 'What happens if I charge the wrong one?',
    a: 'Tax paid under the wrong head does not count as paid under the right one. Generally you pay the correct tax and claim a refund of the tax wrongly paid (section 77 of the CGST Act, section 19 of the IGST Act), so cash is stuck until the refund comes.',
  },
  {
    q: 'Does this checker work for services?',
    a: 'No. Services follow sections 12 and 13 of the IGST Act, which have many special rules (for example for transport, events and immovable property). This tool covers goods only.',
  },
];

export default function Page() {
  return (
    <ToolPageLayout
      slug="igst-or-cgst-sgst-checker"
      title="IGST or CGST + SGST Checker"
      description="Find which GST to charge on a sale of goods: choose your state, the buyer and how the goods are delivered. You get the place of supply, the tax head and the IGST Act rule behind it."
      tool={<TaxTypeChecker />}
      faq={faq}
      related={['gst-calculator', 'gst-state-code-list', 'eway-bill-eligibility-checker']}
      disclaimer={
        <p>
          This checker applies the general rules in sections 7, 8 and 10 of the IGST Act, 2017 to supplies of goods. It does
          not cover services, imports, supplies to tourists or every special case, and it is not advice for your transaction.
          Check the Act on <a className="underline" href="https://taxinformation.cbic.gov.in/" target="_blank" rel="noopener noreferrer">CBIC</a>{' '}
          or with your tax adviser. EwayEasy is not affiliated with GSTN, CBIC or NIC.
        </p>
      }
    >
      <h2>How the checker decides</h2>
      <p>
        The tax head follows the place of supply. If the place of supply is in the same state or UT as your registration,
        the supply is intra-state and you charge CGST + SGST (or UTGST). If it is anywhere else, or the buyer is an SEZ unit
        or outside India, it is inter-state and you charge IGST. The total rate is the same either way.
      </p>
      <ol>
        <li><strong>Export or SEZ first.</strong> Both are inter-state by law, whatever the states (section 7(5)).</li>
        <li><strong>Bill-to-ship-to.</strong> If you deliver to another party on the buyer’s instructions, the place of supply is the buyer’s principal place of business (section 10(1)(b)).</li>
        <li><strong>Buyer not registered.</strong> The place of supply is the buyer’s address recorded on the invoice, or your own location if none is recorded (section 10(1)(ca)). Goods installed at site follow the installation rule below.</li>
        <li><strong>Goods that move.</strong> Otherwise, the place of supply is where the movement ends for delivery to the buyer (section 10(1)(a)), whoever moves the goods.</li>
        <li><strong>No movement or installation.</strong> Where the goods are when handed over (section 10(1)(c)), or the site where they are installed or assembled (section 10(1)(d)).</li>
        <li><strong>Compare with your state.</strong> Same state or UT: CGST + SGST, or CGST + UTGST in a UT without a legislature. Different: IGST (sections 7(1) and 8(1)).</li>
      </ol>

      <h2>Examples (illustrative)</h2>
      <p>
        A Vadodara switchgear maker sells goods with a taxable value of ₹2,00,000 at 18%. The total GST is ₹36,000 in every
        case below; only the head changes.
      </p>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Order</th><th>Place of supply</th><th>Charge</th></tr></thead>
          <tbody>
            <tr><td>Surat distributor, delivered to Surat</td><td>Gujarat</td><td>CGST ₹18,000 + SGST ₹18,000</td></tr>
            <tr><td>Jaipur contractor, delivered to Jaipur</td><td>Rajasthan</td><td>IGST ₹36,000</td></tr>
            <tr><td>Homeowner in Jaipur without a GSTIN, Jaipur address on the invoice</td><td>Rajasthan (address on the invoice)</td><td>IGST ₹36,000</td></tr>
            <tr><td>Mumbai trader orders, goods go to its customer in Surat</td><td>Maharashtra (bill-to)</td><td>IGST ₹36,000, though the truck stays in Gujarat</td></tr>
            <tr><td>Ahmedabad trader orders, goods go to its customer in Indore</td><td>Gujarat (bill-to)</td><td>CGST ₹18,000 + SGST ₹18,000, though the truck leaves Gujarat</td></tr>
            <tr><td>SEZ unit near Ahmedabad, for authorised operations</td><td>Treated as inter-state</td><td>IGST, zero-rated: nil under LUT</td></tr>
          </tbody>
        </table>
      </div>
      <p>
        A Chandigarh trader selling to a Chandigarh shop charges CGST + UTGST, because Chandigarh is a UT without its own
        legislature. The same trader selling to a buyer in Mohali, Punjab, charges IGST: a UT and a state count as two
        places.
      </p>

      <h3>Bill-to-ship-to on the e-way bill</h3>
      <p>
        In both bill-to-ship-to rows above, the goods still need an e-way bill if the consignment is above the limit. Choose
        the transaction type “Bill To – Ship To” and fill in the bill-to party and the ship-to address in Part A. Whether
        this movement needs an e-way bill at all is a separate check: use the{' '}
        <Link href="/tools/eway-bill-eligibility-checker">e-way bill eligibility checker</Link>.
      </p>

      <h2>Common mistakes</h2>
      <ul>
        <li><strong>Going by the GSTIN alone.</strong> If your billing software picks the tax from the buyer’s GSTIN state, check bill-to-ship-to orders and deliveries to another state by hand.</li>
        <li><strong>Charging CGST + SGST to an SEZ in your state.</strong> SEZ supplies are inter-state by law.</li>
        <li><strong>Using SGST in Chandigarh or Ladakh.</strong> These UTs charge UTGST.</li>
        <li><strong>Treating Delhi like a UT without a legislature.</strong> Delhi charges SGST, as do Puducherry and Jammu and Kashmir.</li>
      </ul>
      <p>
        The full method, with the rules for using the credit later, is in{' '}
        <Link href="/blog/how-to-calculate-gst-on-sales-invoice#cgst-and-sgst-or-igst-how-to-decide">CGST and SGST or IGST: how to decide</Link>.
        For what changes on the e-way bill between the two, read{' '}
        <Link href="/blog/eway-bill-intrastate-movement-considerations">inter-state vs intra-state e-way bills</Link>, and
        find state codes in the <Link href="/tools/gst-state-code-list">GST state code list</Link>.
      </p>
    </ToolPageLayout>
  );
}
