import { createHmac } from 'crypto';
import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { apiLogger } from '@/lib/logger';
import { createUnsubscribeToken, readUnsubscribeToken } from '@/lib/unsubscribe';

vi.mock('@/lib/logger', () => ({
  apiLogger: { info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() },
}));

import * as route from '../route';

const SECRET = 'unsubscribe-secret-for-tests-only';
const EMAIL = 'persona@example.com';
/** The same known answer is tested in Selva, which writes the links. */
const TOKEN = 'cGVyc29uYUBleGFtcGxlLmNvbQ.pPO8TChH4UiljeC0nvtQW54lQmHjGiqRtPmIG_278EI';

const fetchMock = vi.fn<typeof fetch>();
let visitor = 0;

function post(body: unknown) {
  visitor += 1; // a new address each time, so tests do not share a rate limit
  return route.POST(
    new NextRequest('https://madfam.io/api/unsubscribe', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-forwarded-for': `192.0.2.${visitor}` },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    })
  );
}

const json = (status: number, body: unknown) => () =>
  Promise.resolve(new Response(JSON.stringify(body), { status }));
const saved = (created: boolean) =>
  json(200, { entry: { id: '1', identifier: EMAIL, channel: 'email' }, created });

beforeEach(() => {
  vi.stubEnv('PHYND_CRM_BASE_URL', 'https://crm.example.test/');
  vi.stubEnv('PHYND_CONSENT_EVENTS_SECRET', SECRET);
  vi.stubGlobal('fetch', fetchMock);
  fetchMock.mockReset();
  vi.clearAllMocks();
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('unsubscribe link', () => {
  it('matches the known answer and reads back the address', () => {
    expect(createUnsubscribeToken(' Persona@Example.com ', SECRET)).toBe(TOKEN);
    expect(readUnsubscribeToken(TOKEN)).toEqual({ status: 'valid', email: EMAIL });
  });

  it('refuses a link whose address was changed', () => {
    const other = Buffer.from('otra@example.com').toString('base64url');
    expect(readUnsubscribeToken(`${other}.${TOKEN.split('.')[1]}`).status).toBe('invalid');
  });

  it('refuses a link signed with the key itself, which signs requests to PhyndCRM', () => {
    const payload = TOKEN.slice(0, TOKEN.indexOf('.'));
    const mac = createHmac('sha256', SECRET).update(payload).digest('base64url');
    expect(readUnsubscribeToken(`${payload}.${mac}`).status).toBe('invalid');
  });

  it.each([undefined, null, '', EMAIL, 'a.b', `${TOKEN}.x`, [TOKEN], 'x'.repeat(600)])(
    'refuses %j',
    value => {
      expect(readUnsubscribeToken(value).status).toBe('invalid');
    }
  );
});

describe('POST /api/unsubscribe', () => {
  it('saves the opt-out in PhyndCRM with a signature it accepts', async () => {
    fetchMock.mockImplementation(saved(true));
    const response = await post({ token: TOKEN });

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ success: true });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] ?? [];
    expect(url).toBe('https://crm.example.test/api/v1/consent/suppression/add');
    const body = String(init?.body);
    expect(JSON.parse(body)).toMatchObject({
      identifier: EMAIL,
      channel: 'email',
      reason: 'unsubscribe',
      source: 'madfam-site',
    });
    expect(new Headers(init?.headers).get('x-webhook-signature')).toBe(
      createHmac('sha256', SECRET).update(body).digest('hex')
    );
  });

  it('succeeds for someone who had already opted out', async () => {
    fetchMock.mockImplementation(saved(false));
    expect((await post({ token: TOKEN })).status).toBe(200);
  });

  it.each([400, 401, 404, 422])('says it was not saved when PhyndCRM answers %i', async status => {
    fetchMock.mockImplementation(json(status, { error: 'no' }));
    const response = await post({ token: TOKEN });
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ error: 'not_saved' });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('does not take a page that answers 200 for a saved opt-out', async () => {
    fetchMock.mockImplementation(() => Promise.resolve(new Response('<html>', { status: 200 })));
    expect((await post({ token: TOKEN })).status).toBe(503);
  });

  it.each([429, 500, 503])('tries once more after %i, then says it was not saved', async status => {
    fetchMock.mockImplementation(json(status, { error: 'later' }));
    expect((await post({ token: TOKEN })).status).toBe(503);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('says it was not saved when PhyndCRM cannot be reached', async () => {
    fetchMock.mockRejectedValue(new TypeError(`fetch failed for ${EMAIL}`));
    expect((await post({ token: TOKEN })).status).toBe(503);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('succeeds when the second try is saved', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('fetch failed')).mockImplementation(saved(true));
    expect((await post({ token: TOKEN })).status).toBe(200);
  });

  it.each([{ email: EMAIL }, { token: EMAIL }, { token: `${TOKEN}x` }, {}, 'not json'])(
    'refuses %j without calling PhyndCRM',
    async body => {
      const response = await post(body);
      expect(response.status).toBe(400);
      expect(await response.json()).toEqual({ error: 'invalid_link' });
      expect(fetchMock).not.toHaveBeenCalled();
    }
  );

  it.each(['PHYND_CONSENT_EVENTS_SECRET', 'PHYND_CRM_BASE_URL'])(
    'says it was not saved while %s is unset',
    async name => {
      vi.stubEnv(name, '');
      expect((await post({ token: TOKEN })).status).toBe(503);
      expect(fetchMock).not.toHaveBeenCalled();
    }
  );

  it('never logs the address or the link', async () => {
    fetchMock.mockImplementationOnce(saved(true)).mockRejectedValue(new TypeError(EMAIL));
    await post({ token: TOKEN });
    await post({ token: TOKEN });
    const logged = JSON.stringify([
      vi.mocked(apiLogger.info).mock.calls,
      vi.mocked(apiLogger.error).mock.calls,
    ]);
    expect(logged).toContain('opt-out');
    expect(logged).not.toContain('persona');
    expect(logged).not.toContain(TOKEN.split('.')[0]);
  });

  it.each([
    ['es', saved(true), '/es/unsubscribe', 'saved'],
    ['pt', json(500, {}), '/pt/unsubscribe', 'error'],
    ['//evil.example', saved(true), '/unsubscribe', 'saved'],
  ])(
    'sends a plain form (%s) back to the page with the result',
    async (locale, crm, path, result) => {
      fetchMock.mockImplementation(crm);
      visitor += 1;
      const response = await route.POST(
        new NextRequest('https://madfam.io/api/unsubscribe', {
          method: 'POST',
          headers: {
            'content-type': 'application/x-www-form-urlencoded',
            'x-forwarded-for': `192.0.2.${visitor}`,
          },
          body: new URLSearchParams({ token: TOKEN, locale }).toString(),
        })
      );
      expect(response.status).toBe(303);
      expect(response.headers.get('location')).toBe(
        `${path}?${new URLSearchParams({ t: TOKEN, result })}`
      );
    }
  );

  it('counts one visitor once, whatever their other headers say', async () => {
    const postFrom = (address: string, forwarded: number) =>
      route.POST(
        new NextRequest('https://madfam.io/api/unsubscribe', {
          method: 'POST',
          headers: {
            'content-type': 'application/json',
            'cf-connecting-ip': address,
            'x-forwarded-for': `198.51.100.${forwarded}`,
          },
          body: JSON.stringify({}),
        })
      );
    for (let i = 1; i <= 20; i += 1) expect((await postFrom('203.0.113.7', i)).status).toBe(400);
    expect((await postFrom('203.0.113.7', 21)).status).toBe(429);
    expect((await postFrom('203.0.113.8', 21)).status).toBe(400);
  });

  it('has no GET, so a mail scanner that opens links opts nobody out', () => {
    expect(Object.keys(route)).toEqual(['POST']);
  });
});
