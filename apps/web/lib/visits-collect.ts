/**
 * The server side of visit counting: what this site accepts from a page and
 * what it passes on to the analytics engine. Pure functions, so every rule has
 * a test. The route handlers in app/api/visits only wire them to a request.
 *
 * Allow-list, never block-list: a payload is rebuilt from the keys named here,
 * so a key this file does not name never reaches the engine.
 */
import {
  CAMPAIGN_TAGS,
  SLUG,
  STEPS,
  STEP_KEYS,
  VISITS_HOSTS,
  campaignLabel,
  type Step,
} from './visits';

/** A page view or a named step, and the page's loading times. Nothing else is passed on. */
const TYPES = ['event', 'performance'] as const;
type CollectType = (typeof TYPES)[number];

const MAX_BODY_BYTES = 8_000;
/** The edge's own code for a country it could not tell. */
const UNKNOWN_COUNTRY = 'XX';
const VITALS = ['lcp', 'inp', 'cls', 'fcp', 'ttfb'] as const;

export type Cleaned =
  | { ok: true; body: { type: CollectType; payload: Record<string, unknown> } }
  /** `drop` is a well-formed message this site chooses not to count; `bad` is malformed. */
  | { ok: false; reason: 'drop' | 'bad' };

/** Where the engine listens, from the environment. Undefined means counting is off. */
export function engineUrl(env: NodeJS.ProcessEnv = process.env): string | undefined {
  const value = env.UMAMI_INTERNAL_URL?.trim().replace(/\/+$/, '');
  if (!value) return undefined;
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:' ? value : undefined;
  } catch {
    return undefined;
  }
}

/** A browser that says «do not track» or sends the global privacy signal is not counted. */
export function refuses(headers: Headers): boolean {
  return headers.get('sec-gpc') === '1' || headers.get('dnt') === '1';
}

const text = (value: unknown, max: number): string | undefined =>
  typeof value === 'string' && value.length > 0 ? value.slice(0, max) : undefined;

const isHost = (value: unknown): value is string =>
  typeof value === 'string' && VISITS_HOSTS.includes(value);

/** A page's address, cut to its path and its campaign tags. */
export function cleanUrl(value: unknown, hostname: string): string | undefined {
  if (typeof value !== 'string' || !value) return undefined;
  try {
    const url = new URL(value, `https://${hostname}`);
    const kept = new URLSearchParams();
    for (const tag of CAMPAIGN_TAGS) {
      const sent = url.searchParams.get(tag);
      const found = sent && tag === 'utm_campaign' ? campaignLabel(sent) : sent;
      if (found) kept.set(tag, found.slice(0, 120));
    }
    const query = kept.toString();
    return (url.pathname + (query ? `?${query}` : '')).slice(0, 500);
  } catch {
    return undefined;
  }
}

/** A referrer, cut to its origin; one of this site's own pages, to its path. */
export function cleanReferrer(value: unknown, hostname: string): string | undefined {
  if (typeof value !== 'string' || !value) return undefined;
  try {
    const url = new URL(value, `https://${hostname}`);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return undefined;
    return isHost(url.hostname) ? url.pathname.slice(0, 500) : `${url.origin}/`;
  } catch {
    return undefined;
  }
}

/** A step's data: only product, plan and target, each a short slug. */
export function cleanStepData(value: unknown): Record<string, string> | undefined {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return undefined;
  const source = value as Record<string, unknown>;
  const kept: Record<string, string> = {};
  for (const key of STEP_KEYS) {
    const found = source[key];
    if (typeof found === 'string' && SLUG.test(found)) kept[key] = found;
  }
  return Object.keys(kept).length ? kept : undefined;
}

/** The outer shape of a message, as the route's schema has already checked it. */
export interface Message {
  type: string;
  payload: Record<string, unknown>;
}

/** The text a page posted, as JSON; undefined when it is too long or is not JSON. */
export function readMessage(raw: string): unknown {
  if (raw.length > MAX_BODY_BYTES) return undefined;
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    return undefined;
  }
}

/**
 * Rebuilds what a page sent into what may be passed on.
 *
 * Refused: any type but a page view, a step or loading times; another website's
 * id; a hostname that is not this site's; a step that is not on the closed
 * list. Never passed on, whatever the page sends: an address, a user-agent, a
 * device, a visitor id, a salt, or a time of the page's choosing.
 */
export function cleanMessage({ type, payload }: Message, websiteId: string): Cleaned {
  if (!(TYPES as readonly string[]).includes(type)) return { ok: false, reason: 'drop' };
  const sent = payload;
  if (sent.website !== websiteId) return { ok: false, reason: 'bad' };
  const { hostname } = sent;
  if (!isHost(hostname)) return { ok: false, reason: 'bad' };

  const url = cleanUrl(sent.url, hostname);
  if (!url) return { ok: false, reason: 'bad' };

  const out: Record<string, unknown> = { website: websiteId, hostname, url };
  const screen = text(sent.screen, 11);
  if (screen && /^\d{2,5}x\d{2,5}$/.test(screen)) out.screen = screen;
  const language = text(sent.language, 35);
  if (language && /^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$/.test(language)) out.language = language;
  const title = text(sent.title, 200);
  if (title) out.title = title;

  if (type === 'performance') {
    for (const vital of VITALS) {
      const found = sent[vital];
      if (typeof found === 'number' && Number.isFinite(found) && found >= 0 && found < 600_000) {
        out[vital] = found;
      }
    }
    return { ok: true, body: { type: 'performance', payload: out } };
  }

  const referrer = cleanReferrer(sent.referrer, hostname);
  if (referrer) out.referrer = referrer;

  if (sent.name !== undefined) {
    if (typeof sent.name !== 'string' || !(STEPS as readonly string[]).includes(sent.name)) {
      return { ok: false, reason: 'drop' };
    }
    out.name = sent.name as Step;
    const data = cleanStepData(sent.data);
    if (data) out.data = data;
  }
  return { ok: true, body: { type: 'event', payload: out } };
}

/** The visitor's address as the edge reports it. It is passed on and never stored here. */
export function visitorAddress(headers: Headers): string | undefined {
  const direct = headers.get('cf-connecting-ip')?.trim();
  if (direct) return direct;
  const first = headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  return first || undefined;
}

/**
 * The headers passed on with a message. The engine makes its anonymous daily
 * hash from the address and the browser, and stores neither.
 *
 * Of the place, only the country is passed on, and it is always passed on: the
 * edge's two-letter code, or `XX` (the edge's own code for «unknown») when the
 * edge gave none. Given a region or a city header the engine would keep them;
 * given no country at all it would look the address up itself and keep a
 * region and a city too.
 */
export function forwardHeaders(headers: Headers): Headers | undefined {
  const address = visitorAddress(headers);
  const agent = headers.get('user-agent');
  // Without both, every visitor would look like this server. Better not counted.
  if (!address || !agent) return undefined;
  const out = new Headers({
    'content-type': 'application/json',
    'user-agent': agent,
    'cf-connecting-ip': address,
  });
  const country = headers.get('cf-ipcountry');
  out.set('cf-ipcountry', country && /^[A-Z]{2}$/.test(country) ? country : UNKNOWN_COUNTRY);
  const cache = headers.get('x-umami-cache');
  if (cache && cache.length < 2_000 && /^[A-Za-z0-9._-]+$/.test(cache)) {
    out.set('x-umami-cache', cache);
  }
  return out;
}
