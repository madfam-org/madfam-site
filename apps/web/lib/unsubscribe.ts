import { createHmac, timingSafeEqual } from 'crypto';
import { apiLogger } from './logger';

/**
 * Email opt-outs.
 *
 * A marketing email links to `/unsubscribe?t=<token>`. The token carries the
 * address and a signature, so a person can opt out only the address the email
 * was sent to. The opt-out is saved in PhyndCRM's suppression list, which every
 * sender reads before it sends; this site keeps no copy.
 *
 * Token: `<payload>.<signature>`, both base64url without padding.
 * - payload: the address, trimmed and lowercased, in UTF-8;
 * - signature: HMAC-SHA256 of the payload text, under a key that is itself
 *   HMAC-SHA256(PHYND_CONSENT_EVENTS_SECRET, LINK_KEY_LABEL). The link key is
 *   derived so that a link can never pass for a signed request to PhyndCRM.
 * Selva writes the links (`selva_tools/unsubscribe_links.py`); both repos test
 * the same known answer. A link does not expire. It stops working when the
 * secret is rotated.
 *
 * Server-only: `PHYND_CRM_BASE_URL` and `PHYND_CONSENT_EVENTS_SECRET` are read
 * at call time and must never become `NEXT_PUBLIC_*`.
 */

const LINK_KEY_LABEL = 'madfam-unsubscribe-link/v1';
const SUPPRESSION_PATH = '/api/v1/consent/suppression/add';
/** Longer than any address a sender accepts (254 characters), encoded. */
const MAX_TOKEN_LENGTH = 512;
const SAVE_TIMEOUT_MS = 4000;
/** The pause before the one retry. A person is waiting on the page. */
export const RETRY_DELAY_MS = 400;

/** The settings from the server environment, or null when one is missing. The
 *  secret is used exactly as provisioned, never trimmed; blank means unset. */
function config(): { url: string; secret: string } | null {
  const secret = process.env.PHYND_CONSENT_EVENTS_SECRET;
  const base = process.env.PHYND_CRM_BASE_URL?.trim();
  if (!secret?.trim() || !base) return null;
  try {
    const url = new URL(SUPPRESSION_PATH, base);
    return url.protocol === 'https:' || url.protocol === 'http:'
      ? { url: url.toString(), secret }
      : null;
  } catch {
    return null;
  }
}

function signature(payload: string, secret: string): Buffer {
  const key = createHmac('sha256', secret).update(LINK_KEY_LABEL).digest();
  return createHmac('sha256', key).update(payload).digest();
}

/** The token for an address. The site only reads tokens; the tests write them. */
export function createUnsubscribeToken(email: string, secret: string): string {
  const payload = Buffer.from(email.trim().toLowerCase(), 'utf8').toString('base64url');
  return `${payload}.${signature(payload, secret).toString('base64url')}`;
}

export type UnsubscribeLink =
  { status: 'valid'; email: string } | { status: 'invalid' } | { status: 'unavailable' };

/** Reads a token. `unavailable` means this server cannot tell, not that the link is bad. */
export function readUnsubscribeToken(token: unknown): UnsubscribeLink {
  if (typeof token !== 'string' || !token || token.length > MAX_TOKEN_LENGTH) {
    return { status: 'invalid' };
  }
  const settings = config();
  if (!settings) return { status: 'unavailable' };

  const [payload, mac, ...rest] = token.split('.');
  if (!payload || !mac || rest.length > 0) return { status: 'invalid' };
  const expected = signature(payload, settings.secret);
  const given = Buffer.from(mac, 'base64url');
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) {
    return { status: 'invalid' };
  }
  const email = Buffer.from(payload, 'base64url').toString('utf8');
  return email.includes('@') ? { status: 'valid', email } : { status: 'invalid' };
}

/** PhyndCRM answered that the entry is on its list, new or already there. */
async function isSaved(response: Response): Promise<boolean> {
  if (response.status !== 200) return false;
  const body: unknown = await response.json().catch(() => null);
  return typeof body === 'object' && body !== null && 'entry' in body && Boolean(body.entry);
}

/**
 * Saves an opt-out from marketing email in PhyndCRM. True only when PhyndCRM
 * says it is saved. A network error, a timeout, a 429 or a 5xx is tried once
 * more; the call is idempotent. The address is never logged.
 */
export async function saveOptOut(email: string): Promise<boolean> {
  const settings = config();
  if (!settings) {
    apiLogger.error('Email opt-out not saved: PhyndCRM consent is not configured');
    return false;
  }
  const body = JSON.stringify({
    identifier: email,
    channel: 'email',
    reason: 'unsubscribe',
    source: 'madfam-site',
    evidence: 'Confirmed on madfam.io/unsubscribe from the signed link in an email',
  });
  const headers = {
    'Content-Type': 'application/json',
    'x-webhook-signature': createHmac('sha256', settings.secret).update(body).digest('hex'),
  };

  let outcome = '';
  for (let attempt = 0; attempt < 2; attempt++) {
    if (attempt > 0) await new Promise(resolve => setTimeout(resolve, RETRY_DELAY_MS));
    try {
      const response = await fetch(settings.url, {
        method: 'POST',
        headers: { ...headers, 'x-webhook-timestamp': new Date().toISOString() },
        body,
        redirect: 'manual',
        cache: 'no-store',
        signal: AbortSignal.timeout(SAVE_TIMEOUT_MS),
      });
      if (await isSaved(response)) {
        apiLogger.info('Email opt-out saved in PhyndCRM');
        return true;
      }
      outcome = `status ${response.status}`;
      if (response.status !== 429 && response.status < 500) break;
    } catch (error) {
      // The name only: an error's text can repeat the URL.
      outcome = error instanceof Error ? error.name : 'unknown error';
    }
  }
  apiLogger.error(`Email opt-out not saved: ${outcome}`);
  return false;
}
