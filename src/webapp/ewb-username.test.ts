import { describe, expect, it } from 'vitest';
import { caMessage, usernameProblem } from './shared/ewb-credential';

/** The API username check before a portal check is spent (shared with the app: lib/ewb-credential.ts). */
describe('usernameProblem', () => {
  it('stops what can never be the API username', () => {
    expect(usernameProblem('24AAACR5055K1ZD')).toMatchObject({ stop: true, title: 'This is your GSTIN' });
    expect(usernameProblem('shop@gmail.com')).toMatchObject({ stop: true, title: 'This is an e-mail address' });
    expect(usernameProblem('98765 43210')).toMatchObject({ stop: true, title: 'This is a mobile number' });
    expect(usernameProblem('SHREE2020')).toMatchObject({ stop: true, title: 'API username format is not right' });
    expect(usernameProblem('SHREE_AI_ABC')).toMatchObject({ stop: true, title: 'Check _API_ in the username' });
    expect(usernameProblem('SHREE-API-ABC')).toMatchObject({ stop: true, title: 'Check _API_ in the username' });
    expect(usernameProblem('Shree_Traders_API_')).toMatchObject({ stop: true, title: 'Add your letters after _API_' });
    expect(usernameProblem('_API_ABC')).toMatchObject({ stop: true, title: 'Add the grey part before _API_' });
    expect(usernameProblem('ABC@2020_API_XYZ')).toMatchObject({ stop: true, title: 'This is only the example' });
  });

  it('asks before sending a likely mistake', () => {
    expect(usernameProblem('SHREE2020_api_ABC')).toMatchObject({ stop: false });
    expect(usernameProblem('ShreeTraders2020_API_AB1')).toMatchObject({ stop: false, title: 'Check the part before _API_' });
  });

  it('lets the usual shape through', () => {
    expect(usernameProblem('')).toBeNull();
    expect(usernameProblem('SHREE2020_API_AB1')).toBeNull();
    expect(usernameProblem('ABC@12_API_112')).toBeNull();
  });
});

describe('caMessage', () => {
  it('has the GSTIN, the GSP and the guide link', () => {
    const text = caMessage('24AAACR5055K1ZD', 'Shree Traders');
    expect(text).toContain('Shree Traders, GSTIN 24AAACR5055K1ZD');
    expect(text).toContain('Chartered Information Systems Private Limited');
    expect(text).toContain('https://ewayeasy.in/eway-bill-api-setup');
  });
});
