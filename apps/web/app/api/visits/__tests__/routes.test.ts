import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const SITE = '11111111-1111-4111-8111-111111111111'; // public-hygiene-allow: an invented website id for these tests, not a tunnel id
const ENGINE = 'http://engine.test:3000';

const page = (body: unknown, headers: Record<string, string> = {}) =>
  new Request('https://madfam.io/api/visits/api/send', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'user-agent': 'Mozilla/5.0 test',
      'cf-connecting-ip': '203.0.113.7',
      'cf-ipcountry': 'MX',
      'cf-ipcity': 'Mexico City',
      cookie: 'session=abc',
      ...headers,
    },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
const view = { type: 'event', payload: { website: SITE, hostname: 'madfam.io', url: '/es?x=1' } };

async function load(env: Record<string, string | undefined>) {
  vi.resetModules();
  for (const [key, value] of Object.entries(env)) {
    if (value === undefined) vi.stubEnv(key, '');
    else vi.stubEnv(key, value);
  }
  return {
    send: await import('../api/send/route'),
    script: await import('../script/route'),
  };
}

describe('visit counting routes', () => {
  const fetchMock = vi.fn();
  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('answer 404 and call nothing while either switch is off', async () => {
    for (const env of [
      { NEXT_PUBLIC_UMAMI_WEBSITE_ID: undefined, UMAMI_INTERNAL_URL: ENGINE },
      { NEXT_PUBLIC_UMAMI_WEBSITE_ID: SITE, UMAMI_INTERNAL_URL: undefined },
    ]) {
      const { send, script } = await load(env);
      expect((await send.POST(page(view))).status).toBe(404);
      expect((await script.GET()).status).toBe(404);
    }
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('pass a page view on with its address cut, and return only the engine token', async () => {
    const { send } = await load({ NEXT_PUBLIC_UMAMI_WEBSITE_ID: SITE, UMAMI_INTERNAL_URL: ENGINE });
    fetchMock.mockResolvedValue(
      Response.json({ cache: 'aaa.bbb.ccc', sessionId: 'hash', visitId: 'visit' })
    );
    const response = await send.POST(page(view));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ cache: 'aaa.bbb.ccc' });

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(`${ENGINE}/api/send`);
    expect(JSON.parse(init.body as string)).toEqual({
      type: 'event',
      payload: { website: SITE, hostname: 'madfam.io', url: '/es' },
    });
    const sent = Object.fromEntries((init.headers as Headers).entries());
    expect(sent).toEqual({
      'content-type': 'application/json',
      'user-agent': 'Mozilla/5.0 test',
      'cf-connecting-ip': '203.0.113.7',
      'cf-ipcountry': 'MX',
    });
  });

  it('do not count a browser that refuses, and do not call the engine for it', async () => {
    const { send } = await load({ NEXT_PUBLIC_UMAMI_WEBSITE_ID: SITE, UMAMI_INTERNAL_URL: ENGINE });
    expect((await send.POST(page(view, { 'sec-gpc': '1' }))).status).toBe(204);
    expect((await send.POST(page(view, { dnt: '1' }))).status).toBe(204);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('answer 400 to a malformed message and 204 to one they choose not to count', async () => {
    const { send } = await load({ NEXT_PUBLIC_UMAMI_WEBSITE_ID: SITE, UMAMI_INTERNAL_URL: ENGINE });
    expect((await send.POST(page('not json'))).status).toBe(400);
    expect((await send.POST(page({ type: 'identify', payload: view.payload }))).status).toBe(204);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('never fail a page when the engine is away', async () => {
    const { send, script } = await load({
      NEXT_PUBLIC_UMAMI_WEBSITE_ID: SITE,
      UMAMI_INTERNAL_URL: ENGINE,
    });
    fetchMock.mockRejectedValue(new Error('connection refused'));
    expect((await send.POST(page(view))).status).toBe(204);
    expect((await script.GET()).status).toBe(503);
    fetchMock.mockResolvedValue(new Response('nope', { status: 500 }));
    expect((await send.POST(page(view))).status).toBe(204);
  });

  it('serve the engine script from this origin, and keep serving it when the engine goes away', async () => {
    const { script } = await load({
      NEXT_PUBLIC_UMAMI_WEBSITE_ID: SITE,
      UMAMI_INTERNAL_URL: ENGINE,
    });
    fetchMock.mockResolvedValue(new Response('/* tracker */', { status: 200 }));
    const first = await script.GET();
    expect(first.status).toBe(200);
    expect(first.headers.get('content-type')).toContain('application/javascript');
    expect(await first.text()).toBe('/* tracker */');
    expect((fetchMock.mock.calls[0] as [string])[0]).toBe(`${ENGINE}/script.js`);

    fetchMock.mockRejectedValue(new Error('away'));
    const second = await script.GET();
    expect(second.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
