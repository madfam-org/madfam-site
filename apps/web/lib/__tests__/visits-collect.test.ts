import vm from 'node:vm';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { VISITS_HOOK } from '../visits';
import {
  cleanMessage,
  cleanReferrer,
  cleanStepData,
  cleanUrl,
  engineUrl,
  forwardHeaders,
  readMessage,
  refuses,
} from '../visits-collect';

const SITE = '11111111-1111-4111-8111-111111111111'; // public-hygiene-allow: an invented website id for these tests, not a tunnel id
// What the route does with a posted text: read it, check its outer shape, clean it.
type Result = ReturnType<typeof cleanMessage>;
const cleanBody = (raw: string, websiteId: string): Result => {
  const read = readMessage(raw) as { type?: unknown; payload?: unknown } | undefined;
  if (
    !read ||
    typeof read.type !== 'string' ||
    !read.payload ||
    typeof read.payload !== 'object' ||
    Array.isArray(read.payload)
  ) {
    return { ok: false, reason: 'bad' };
  }
  return cleanMessage(
    { type: read.type, payload: read.payload as Record<string, unknown> },
    websiteId
  );
};
const send = (type: string, payload: Record<string, unknown>) =>
  cleanBody(JSON.stringify({ type, payload }), SITE);
const view = (extra: Record<string, unknown> = {}) =>
  send('event', { website: SITE, hostname: 'madfam.io', url: '/es', ...extra });
const passedOn = (result: Result) => {
  if (!result.ok) throw new Error(`not passed on: ${result.reason}`);
  return result.body.payload;
};

describe('where the engine listens', () => {
  it('is off unless the environment names an http address', () => {
    expect(engineUrl({} as NodeJS.ProcessEnv)).toBeUndefined();
    expect(engineUrl({ UMAMI_INTERNAL_URL: '  ' } as NodeJS.ProcessEnv)).toBeUndefined();
    expect(
      engineUrl({ UMAMI_INTERNAL_URL: 'file:///etc/passwd' } as NodeJS.ProcessEnv)
    ).toBeUndefined();
    expect(engineUrl({ UMAMI_INTERNAL_URL: 'http://engine:3000/' } as NodeJS.ProcessEnv)).toBe(
      'http://engine:3000'
    );
  });
});

describe('the hosts that are counted', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it('are the two names of this site in a production build, and never localhost there', async () => {
    vi.resetModules();
    vi.stubEnv('NODE_ENV', 'production');
    const production = await import('../visits');
    expect([...production.VISITS_HOSTS]).toEqual(['madfam.io', 'www.madfam.io']);

    vi.resetModules();
    vi.stubEnv('NODE_ENV', 'development');
    const development = await import('../visits');
    expect(development.VISITS_HOSTS).toContain('localhost');
  });
});

describe('a refusal is honoured', () => {
  it('for «do not track» and for the global privacy signal', () => {
    expect(refuses(new Headers({ dnt: '1' }))).toBe(true);
    expect(refuses(new Headers({ 'sec-gpc': '1' }))).toBe(true);
    expect(refuses(new Headers({ dnt: '0' }))).toBe(false);
    expect(refuses(new Headers())).toBe(false);
  });
});

describe('what is passed on of a page view', () => {
  it('keeps the path and the campaign tags, and drops the rest of the address', () => {
    expect(
      cleanUrl('/es/contacto?utm_source=boletin&email=a@b.co&token=xyz#frag', 'madfam.io')
    ).toBe('/es/contacto?utm_source=boletin');
    expect(cleanUrl('https://madfam.io/en?gclid=abc&utm_content=footer', 'madfam.io')).toBe(
      '/en?utm_content=footer'
    );
  });

  it('cuts a referrer to its origin, and one of our own pages to its path', () => {
    expect(cleanReferrer('https://www.google.com/search?q=private+words', 'madfam.io')).toBe(
      'https://www.google.com/'
    );
    expect(cleanReferrer('/es/servicios?x=1', 'madfam.io')).toBe('/es/servicios');
    expect(cleanReferrer('https://www.madfam.io/en/about?x=1', 'madfam.io')).toBe('/en/about');
    expect(cleanReferrer('data:text/html,hello', 'madfam.io')).toBeUndefined();
    expect(cleanReferrer('ftp://files.example/a', 'madfam.io')).toBeUndefined();
  });

  it('never passes on an address, a browser, a device, a visitor id, a salt or a time', () => {
    const payload = passedOn(
      view({
        ip: '203.0.113.7',
        userAgent: 'forged',
        browser: 'forged',
        os: 'forged',
        device: 'forged',
        id: 'person-42',
        salt: 'fixed',
        timestamp: 1,
        tag: 'x',
        anything: 'else',
        screen: '1440x900',
        language: 'es-MX',
        title: 'Inicio',
      })
    );
    expect(Object.keys(payload).sort()).toEqual(
      ['hostname', 'language', 'screen', 'title', 'url', 'website'].sort()
    );
  });

  it('refuses another website, another host, and a message with no address', () => {
    expect(send('event', { website: 'other', hostname: 'madfam.io', url: '/' })).toEqual({
      ok: false,
      reason: 'bad',
    });
    expect(send('event', { website: SITE, hostname: 'evil.example', url: '/' })).toEqual({
      ok: false,
      reason: 'bad',
    });
    expect(send('event', { website: SITE, hostname: 'madfam.io' })).toEqual({
      ok: false,
      reason: 'bad',
    });
    expect(cleanBody('not json', SITE)).toEqual({ ok: false, reason: 'bad' });
    expect(cleanBody('x'.repeat(9000), SITE)).toEqual({ ok: false, reason: 'bad' });
  });
});

describe('named steps', () => {
  it('passes on a step of the closed list, with slugs only', () => {
    const payload = passedOn(
      view({
        name: 'lead_sent',
        data: {
          product: 'madfam-site',
          target: 'marketing_contact',
          email: 'a@b.co',
          note: 'Call me',
        },
      })
    );
    expect(payload.name).toBe('lead_sent');
    expect(payload.data).toEqual({ product: 'madfam-site', target: 'marketing_contact' });
  });

  it('does not count a name that is not on the list', () => {
    expect(view({ name: 'error' })).toEqual({ ok: false, reason: 'drop' });
    expect(view({ name: 'identify' })).toEqual({ ok: false, reason: 'drop' });
  });

  it('keeps only product, plan and target, and only when each is a short slug', () => {
    expect(cleanStepData({ product: 'Madfam Site', sku: 'x'.repeat(60), target: 'ok-1' })).toEqual({
      target: 'ok-1',
    });
    expect(cleanStepData({ note: 'free text' })).toBeUndefined();
    expect(cleanStepData('free text')).toBeUndefined();
  });
});

describe('other kinds of message', () => {
  it('passes on loading times as numbers and nothing else', () => {
    const payload = passedOn(
      send('performance', {
        website: SITE,
        hostname: 'madfam.io',
        url: '/es?utm_source=x&secret=1',
        lcp: 1800,
        inp: 90,
        cls: 0.02,
        fcp: 'fast',
        ttfb: -1,
        referrer: 'https://example.org/a',
      })
    );
    expect(payload).toEqual({
      website: SITE,
      hostname: 'madfam.io',
      url: '/es?utm_source=x',
      lcp: 1800,
      inp: 90,
      cls: 0.02,
    });
  });

  it('does not count an identity, an error report or a recording', () => {
    for (const type of ['identify', 'error', 'record', 'heatmap']) {
      expect(send(type, { website: SITE, hostname: 'madfam.io', url: '/' })).toEqual({
        ok: false,
        reason: 'drop',
      });
    }
  });
});

describe('the headers passed on', () => {
  const some = (headers: Headers | undefined): Headers => {
    if (!headers) throw new Error('nothing would be passed on');
    return headers;
  };
  const from = (extra: Record<string, string> = {}) =>
    some(
      forwardHeaders(
        new Headers({
          'user-agent': 'Mozilla/5.0 test',
          'cf-connecting-ip': '203.0.113.7',
          ...extra,
        })
      )
    );

  it('are the address, the browser and the country, and never a region, a city or a cookie', () => {
    const headers = from({
      'cf-ipcountry': 'MX',
      'cf-region-code': 'CMX',
      'cf-ipcity': 'Mexico City',
      cookie: 'session=abc',
      authorization: 'Bearer abc',
      'x-forwarded-for': '198.51.100.9',
    });
    expect(Object.fromEntries(headers.entries())).toEqual({
      'content-type': 'application/json',
      'user-agent': 'Mozilla/5.0 test',
      'cf-connecting-ip': '203.0.113.7',
      'cf-ipcountry': 'MX',
    });
  });

  it('always name a country, so the engine never looks the address up for a region or a city', () => {
    expect(from().get('cf-ipcountry')).toBe('XX');
    expect(from({ 'cf-ipcountry': 'T1' }).get('cf-ipcountry')).toBe('XX');
    expect(from({ 'cf-ipcountry': 'MX' }).get('cf-ipcountry')).toBe('MX');
    for (const header of ['cf-region-code', 'cf-ipcity', 'cf-region', 'x-vercel-ip-city']) {
      expect(from({ [header]: 'Mexico City' }).has(header)).toBe(false);
    }
  });

  it('take the first forwarded address when the edge header is absent', () => {
    const headers = forwardHeaders(
      new Headers({ 'user-agent': 'Mozilla/5.0 test', 'x-forwarded-for': '203.0.113.8, 10.0.0.1' })
    );
    expect(some(headers).get('cf-connecting-ip')).toBe('203.0.113.8');
  });

  it('are none at all without an address or a browser: that visit is not counted', () => {
    expect(forwardHeaders(new Headers({ 'user-agent': 'Mozilla/5.0 test' }))).toBeUndefined();
    expect(forwardHeaders(new Headers({ 'cf-connecting-ip': '203.0.113.7' }))).toBeUndefined();
  });

  it('pass the engine its own signed token back, and nothing shaped otherwise', () => {
    expect(from({ 'x-umami-cache': 'eyJhbGci.eyJ3ZWIi.c2ln-_' }).get('x-umami-cache')).toBe(
      'eyJhbGci.eyJ3ZWIi.c2ln-_'
    );
    expect(from({ 'x-umami-cache': 'not a token; drop table' }).has('x-umami-cache')).toBe(false);
    expect(from({ 'cf-ipcountry': 'mexico' }).get('cf-ipcountry')).toBe('XX');
  });
});

describe('the hook that runs in the browser before anything is sent', () => {
  const run = (payload: Record<string, unknown>, privacySignal = false) => {
    const location = { href: 'https://madfam.io/es', origin: 'https://madfam.io' };
    // The hook is the text of an inline script: run it as one, in a page of its own.
    const page: Record<string, unknown> = {};
    vm.runInNewContext(VISITS_HOOK, {
      window: page,
      navigator: { globalPrivacyControl: privacySignal },
      location,
      URL,
      URLSearchParams,
    });
    const answer = (page.madfamVisitsBeforeSend as (t: string, p: unknown) => unknown)(
      'event',
      payload
    );
    // Back into this realm, so the comparison is of values and not of prototypes.
    return answer === null ? null : JSON.parse(JSON.stringify(answer));
  };

  it('sends nothing for a browser that states the global privacy signal', () => {
    expect(run({ url: '/es' }, true)).toBeNull();
  });

  it('cuts the referrer and the address before they leave the browser', () => {
    expect(
      run({
        url: 'https://madfam.io/es/contacto?utm_campaign=q4&email=a@b.co#x',
        referrer: 'https://duckduckgo.com/?q=private',
      })
    ).toEqual({ url: '/es/contacto?utm_campaign=q4', referrer: 'https://duckduckgo.com/' });
  });

  it('keeps the name of a campaign and never what follows «__», here and on the server', () => {
    const url = 'https://madfam.io/es?utm_source=selva&utm_campaign=q4__0001&utm_content=a__b';
    const kept = '/es?utm_source=selva&utm_campaign=q4&utm_content=a__b';
    expect(run({ url })).toEqual({ url: kept });
    expect(cleanUrl(url, 'madfam.io')).toBe(kept);
    expect(run({ url: '/es?utm_campaign=__0001' })).toEqual({ url: '/es' });
    expect(cleanUrl('/es?utm_campaign=__0001', 'madfam.io')).toBe('/es');
  });
});
