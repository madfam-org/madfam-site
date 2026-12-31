/**
 * Visit counting on this site: first-party, self-hosted, no cookie.
 *
 * The page loads a small script from this site's own origin and sends page
 * views and a few named steps back to this site's own origin. This site's
 * server passes them on to the analytics engine over the private network. No
 * third-party host is involved, so the content security policy names none.
 *
 * Two switches, both off unless set:
 * - `NEXT_PUBLIC_UMAMI_WEBSITE_ID` (build time): the id this site is counted
 *   under. Unset means no script tag is rendered.
 * - `UMAMI_INTERNAL_URL` (run time, server only): where the engine listens.
 *   Unset means both routes answer 404.
 */

/** Where the script and the collector are served, on this site's own origin. */
export const VISITS_BASE = '/api/visits';

/** The id this site is counted under. Undefined means counting is off for this build. */
export const VISITS_WEBSITE_ID = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID || undefined;

/**
 * The only hostnames the script runs on, and the only ones the collector
 * accepts. `localhost` is added outside a production build, so the wiring can
 * be checked on a developer's machine.
 */
const PRODUCTION_HOSTS = ['madfam.io', 'www.madfam.io'];
export const VISITS_HOSTS: readonly string[] =
  process.env.NODE_ENV === 'production' ? PRODUCTION_HOSTS : [...PRODUCTION_HOSTS, 'localhost'];

/** The campaign tags kept from a page's address. Everything else in the query is dropped. */
export const CAMPAIGN_TAGS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_content',
  'utm_term',
] as const;

/**
 * A campaign tag names a campaign, never a person: what follows `__` is
 * dropped, here and in the browser's hook below.
 */
export const campaignLabel = (value: string): string => value.split('__', 1)[0] ?? '';

/**
 * The closed list of named steps a landing may send, the same on every MADFAM
 * landing, so one funnel is the same question on every host. A step carries a
 * product, a plan and a target, each a short slug, and never a personal datum.
 */
export const STEPS = [
  'cta_click',
  'form_started',
  'lead_sent',
  'booking_made',
  'sign_up',
  'checkout_started',
  'payment',
] as const;
export type Step = (typeof STEPS)[number];

/** The only keys a step's data may hold. */
export const STEP_KEYS = ['product', 'sku', 'target'] as const;

/** A short lowercase slug: letters, digits, hyphen, underscore. Never free text. */
export const SLUG = /^[a-z0-9][a-z0-9_-]{0,39}$/;

/**
 * Runs in the browser before anything is sent (the script's `data-before-send`).
 * It sends nothing for a browser that states the global privacy signal, cuts a
 * referrer to its origin, and keeps only the campaign tags of the page's
 * address, with the campaign cut at `__`. The server applies the same rules again: this one keeps the data
 * from leaving the browser at all.
 */
export const VISITS_BEFORE_SEND = 'madfamVisitsBeforeSend';
export const VISITS_HOOK =
  `window.${VISITS_BEFORE_SEND}=function(t,p){try{` +
  `if(navigator.globalPrivacyControl)return null;` +
  `if(!p)return p;` +
  `if(p.referrer){try{var r=new URL(p.referrer,location.href);` +
  `p.referrer=r.origin===location.origin?r.pathname:r.origin+'/'}catch(e){delete p.referrer}}` +
  `if(p.url){var u=new URL(p.url,location.href),k=new URLSearchParams();` +
  `${JSON.stringify(CAMPAIGN_TAGS)}.forEach(function(n){var v=u.searchParams.get(n);if(v&&n==='utm_campaign')v=v.split('__')[0];if(v)k.set(n,v)});` +
  `var q=k.toString();p.url=u.pathname+(q?'?'+q:'')}` +
  `return p}catch(e){return null}};`;
