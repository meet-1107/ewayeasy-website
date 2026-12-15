import fs from 'node:fs';
import path from 'node:path';
import Link from 'next/link';
import ToolPageLayout, { type Faq } from '@/components/tools/ToolPageLayout';
import ValidityCalculator from '@/components/tools/ValidityCalculator';
import { pageMeta } from '@/lib/seo';
import { estimateDistance, lookupPin, type PinData } from '@/lib/pinDistance';

export const metadata = pageMeta({
  title: 'PIN to PIN Distance for E-Way Bill: Free Calculator in KM',
  description:
    'Find the PIN to PIN distance in km between two Indian PIN codes, see how to check the official figure on the e-way bill portal, the +10% rule and validity days.',
  path: '/tools/distance-calculator',
});

const PORTAL_P2P = 'https://ewaybillgst.gov.in/Others/P2PDistance.aspx';
// The date the portal steps below were last checked against the live portal.
const PORTAL_CHECKED = '15 December 2026';

// Common dispatch routes. Distances are worked out at build time from the same PIN code data and method as the tool.
const ROUTES: [string, string, string, string][] = [
  ['Surat', '395003', 'New Delhi', '110001'],
  ['Ahmedabad', '380001', 'Mumbai', '400001'],
  ['Mumbai', '400001', 'Pune', '411001'],
  ['New Delhi', '110001', 'Jaipur', '302001'],
  ['Ludhiana', '141001', 'New Delhi', '110001'],
  ['Bengaluru', '560001', 'Chennai', '600001'],
  ['Hyderabad', '500001', 'Bengaluru', '560001'],
  ['Chennai', '600001', 'Coimbatore', '641001'],
  ['Kolkata', '700001', 'Bhubaneswar', '751001'],
  ['Indore', '452001', 'Ahmedabad', '380001'],
  ['Rajkot', '360001', 'Ahmedabad', '380001'],
  ['Morbi', '363641', 'Mumbai', '400001'],
];

function routeRows() {
  const data = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'public/data/pincodes.json'), 'utf8')) as PinData;
  return ROUTES.flatMap(([from, a, to, b]) => {
    const pa = lookupPin(data, a);
    const pb = lookupPin(data, b);
    if (!pa || !pb) return [];
    const e = estimateDistance(pa, pb);
    const dLow = Math.ceil(e.low / 200);
    const dHigh = Math.ceil(e.high / 200);
    return [{ from, a, to, b, ...e, days: dLow === dHigh ? `${dLow}` : `${dLow}–${dHigh}` }];
  });
}

const km = (n: number) => n.toLocaleString('en-IN');

// Normal cargo: 1 day for every 200 km or part of it.
const BANDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((d) => ({ from: d === 1 ? 0 : (d - 1) * 200 + 1, to: d * 200, days: d }));

const faq: Faq[] = [
  {
    q: 'How do I find the PIN to PIN distance for an e-way bill?',
    a: 'On the official e-way bill portal, open Search and choose Pin to Pin distance, enter the Dispatch From and Ship To PIN codes and the captcha, and click Go. No login is needed. The portal also fills the distance automatically when you generate the bill. This tool gives a quick estimate in km.',
  },
  {
    q: 'Is the PIN to PIN distance a road distance or a straight line?',
    a: 'Road distance. The portal shows a road distance between the two PIN codes. This tool starts from the straight line between the PIN code locations and converts it to a likely road distance range.',
  },
  {
    q: 'Why is the portal distance different from this estimate or Google Maps?',
    a: 'Each one measures between different points. The portal uses its own distance between the two PIN codes, Google Maps uses the exact addresses and the route it picks, and this tool estimates from the PIN code centres. Use the portal figure in the e-way bill.',
  },
  {
    q: 'How much more than the portal distance can I enter?',
    a: 'Up to 10% more than the auto-calculated PIN-to-PIN distance, subject to the 4,000 km maximum. Entering more is rejected by the portal (error 702).',
  },
  {
    q: 'What is the maximum distance in an e-way bill?',
    a: '4,000 km. For normal cargo that is up to 20 days of validity (1 day for every 200 km or part of it).',
  },
  {
    q: 'What distance do I enter when both PIN codes are the same?',
    a: 'Enter the actual distance travelled, up to 100 km, when the source and destination PIN code are the same.',
  },
  {
    q: 'Which PIN code do I use when the delivery address differs from the billing address?',
    a: 'Use the ship-to (delivery) PIN code. Distance and validity follow the place the goods actually go.',
  },
  {
    q: 'How many days is an e-way bill valid for 300 km?',
    a: '2 days for normal cargo, because validity is 1 day for every 200 km or part thereof, and 300 km falls in the 201–400 km band.',
  },
  {
    q: 'When can I extend the validity?',
    a: 'Within 8 hours before or 8 hours after expiry, when goods cannot reach in time due to exceptional circumstances. As reported by GSTN, from 1 January 2025 total extension is capped at 360 days from the original generation date.',
  },
];

export default function Page() {
  const routes = routeRows();
  return (
    <ToolPageLayout
      slug="distance-calculator"
      title="PIN to PIN Distance Calculator for E-Way Bill"
      description="Enter two PIN codes for the estimated road distance in km, then see validity days, the exact expiry and the extension window. Check the official figure on the e-way bill portal."
      tool={<ValidityCalculator />}
      faq={faq}
      related={['eway-bill-eligibility-checker', 'sales-invoice-generator', 'gst-calculator']}
      disclaimer={
        <p>
          PIN code locations come from the All India Pincode Directory published on data.gov.in by the Department of Posts,
          used under the Government Open Data License – India. Distances are estimates; the PIN-to-PIN distance and validity
          shown on the official e-way bill portal are final. Check the{' '}
          <a className="underline" href="https://ewaybillgst.gov.in/" target="_blank" rel="noopener noreferrer">e-way bill portal</a> and{' '}
          <a className="underline" href="https://docs.ewaybillgst.gov.in/" target="_blank" rel="noopener noreferrer">user documentation</a>. E-Way Easy is not affiliated with GSTN, NIC or India Post.
        </p>
      }
    >
      <blockquote>
        <p>
          <strong>Quick answer:</strong> PIN to PIN distance is the road distance in km between the dispatch PIN code and the
          delivery PIN code. The e-way bill portal works it out for you. You can check it free on the portal under{' '}
          <strong>Search → Pin to Pin distance</strong> without logging in, and enter up to 10% more when you generate the bill.
        </p>
      </blockquote>

      <h2>How to check the PIN to PIN distance on the e-way bill portal</h2>
      <p>
        The official figure comes from the e-way bill portal, and it is the one the portal checks your entry against. The
        steps below were checked on the live portal on {PORTAL_CHECKED}.
      </p>
      <ol>
        <li>Open <a href="https://ewaybillgst.gov.in/" target="_blank" rel="noopener noreferrer">ewaybillgst.gov.in</a>. You do not need to log in.</li>
        <li>In the top menu, open <strong>Search</strong> and choose <strong>Pin to Pin distance</strong> (or go straight to the <a href={PORTAL_P2P} target="_blank" rel="noopener noreferrer">Pin to Pin Distance Search page</a>).</li>
        <li>Enter the <strong>Dispatch From Pincode</strong> and the <strong>Ship To Pincode</strong>.</li>
        <li>Type the captcha and click <strong>Go</strong>. The portal shows the distance in km.</li>
        <li>Note the figure. In the e-way bill you can enter that distance, or up to 10% more.</li>
      </ol>
      <p>
        Use this page when you want a quick number before the portal step: while quoting freight, planning a route or
        checking a PIN code that looks wrong. A wrong PIN shows the wrong district in the tool straight away.
      </p>

      <h2>Estimated PIN to PIN distance between common cities</h2>
      <p>
        These figures come from this tool&apos;s own method (described below), using the head post office PIN code of each
        city. They are estimates for planning. Your own PIN codes, and the portal&apos;s figure, will differ.
      </p>
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Route (PIN to PIN)</th><th>Straight line</th><th>Likely road distance</th><th>Validity, normal cargo</th></tr>
          </thead>
          <tbody>
            {routes.map((r) => (
              <tr key={`${r.a}-${r.b}`}>
                <td>{r.from} ({r.a}) → {r.to} ({r.b})</td>
                <td>{km(r.straight)} km</td>
                <td>{km(r.low)}–{km(r.high)} km (about {km(r.typical)})</td>
                <td>{r.days} {r.days === '1' ? 'day' : 'days'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        Where the validity shows a range, the exact day count depends on the distance the portal gives. For your own
        route, enter both PIN codes in the calculator above.
      </p>

      <h2>How the PIN to PIN distance estimate works</h2>
      <p>
        The PIN to PIN distance is the road distance between the dispatch PIN code and the delivery PIN code. The e-way bill
        portal fills it automatically, and you may enter up to 10% more. This tool finds both PIN codes in the India Post
        directory, measures the straight line between them and turns it into a likely road distance.
      </p>
      <ul>
        <li>Each PIN code is placed at the middle of its post offices, so a large rural PIN can be a few kilometres off.</li>
        <li>Road distance in India is usually 1.1 to 1.35 times the straight line. The tool shows that range and a typical value (×1.2).</li>
        <li>Hills, rivers and ghats make roads longer than average, so expect the top of the range there.</li>
      </ul>

      <h3>Why the portal, Google Maps and this tool give different numbers</h3>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Source</th><th>What it measures</th><th>Use it for</th></tr></thead>
          <tbody>
            <tr><td>E-way bill portal</td><td>Its own road distance between the two PIN codes</td><td>The e-way bill itself; your entry is checked against it</td></tr>
            <tr><td>Google Maps</td><td>The route between the exact pickup and drop addresses</td><td>Driving and freight planning</td></tr>
            <tr><td>This tool</td><td>A road-distance range from the PIN code centres</td><td>A quick estimate and catching a wrong PIN</td></tr>
          </tbody>
        </table>
      </div>

      <h3>Example (illustrative)</h3>
      <p>
        A Rajkot pipe maker (PIN 360001) ships to a dealer in Ahmedabad (PIN 380001). The straight line is about 200 km, so
        the tool shows roughly 220–270 km by road, with about 240 km typical. That is 2 days of validity for normal cargo
        if the portal figure is above 200 km, or 1 day if it is 200 km or less. When the portal shows its figure, the most
        you can enter is that figure plus 10%.
      </p>

      <h2>Distance you can enter: the 10% rule</h2>
      <p>
        You can enter the actual distance up to 10% more than the portal&apos;s PIN-to-PIN distance, and never more than
        4,000 km. Entering more is rejected with error 702 (see <Link href="/eway-bill-common-errors">e-way bill error codes and fixes</Link>). If the goods go to a different place than the billing address,
        use the ship-to PIN, because distance and validity follow the place of delivery.
      </p>
      <ul>
        <li><strong>If</strong> the portal shows 300 km, <strong>then</strong> you can enter up to 330 km.</li>
        <li><strong>If</strong> both PIN codes are the same, <strong>then</strong> enter the actual distance, up to 100 km.</li>
        <li><strong>If</strong> a detour is genuinely longer than 10% extra, <strong>then</strong> you still cannot exceed the limit; check the PIN codes first.</li>
      </ul>

      <h2>E-way bill validity by distance</h2>
      <p>
        Validity is 1 day for every 200 km or part of it for normal cargo, and 1 day for every 20 km for over-dimensional
        cargo. Days = distance ÷ km per day, rounded up. The first day ends at midnight of the day after Part B is entered.
      </p>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Distance (normal cargo)</th><th>Validity</th></tr></thead>
          <tbody>
            {BANDS.map((b) => (
              <tr key={b.days}>
                <td>{b.from === 0 ? `Up to ${km(b.to)} km` : `${km(b.from)}–${km(b.to)} km`}</td>
                <td>{b.days} {b.days === 1 ? 'day' : 'days'}</td>
              </tr>
            ))}
            <tr><td>Every further 200 km, up to the 4,000 km maximum</td><td>+1 day (20 days at 4,000 km)</td></tr>
          </tbody>
        </table>
      </div>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Cargo</th><th>Validity</th></tr></thead>
          <tbody>
            <tr><td>Normal cargo</td><td>1 day for every 200 km or part thereof</td></tr>
            <tr><td>Over-dimensional cargo (ODC)</td><td>1 day for every 20 km or part thereof</td></tr>
          </tbody>
        </table>
      </div>
      <p>
        A Morbi tile trader enters Part B on 13 October 2026 at 4:30 pm for 620 km of normal cargo. 620 ÷ 200 = 3.1,
        rounded up to 4 days. The e-way bill is valid till 17 October 2026, 11:59:59 pm, and can be extended from about
        3:59 pm on 17 October to about 7:59 am on 18 October. Missed it? Read <Link href="/blog/what-to-do-when-eway-bill-expires">what to do when an e-way bill expires</Link>.
      </p>

      <h2>Quick checklist</h2>
      <ol>
        <li>Use the ship-to PIN code, not the billing address, when they differ.</li>
        <li>Check both PIN codes here: a wrong PIN shows the wrong district at once.</li>
        <li>Note the portal&apos;s PIN-to-PIN figure and stay within +10%.</li>
        <li>Work out the validity before the truck leaves, and plan the extension window for long routes.</li>
      </ol>
      <p>
        More on the rules in <Link href="/eway-bill-distance-rules">e-way bill distance rules</Link> and{' '}
        <Link href="/eway-bill-validity">e-way bill validity</Link>. When you generate the e-way bill with the{' '}
        <Link href="/eway-bill-generator">E-Way Easy e-way bill generator</Link>, the distance is filled from the
        invoice&apos;s PIN codes, and you can edit it.
      </p>
    </ToolPageLayout>
  );
}
