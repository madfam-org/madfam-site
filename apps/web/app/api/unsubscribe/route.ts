import { NextRequest, NextResponse } from 'next/server';
import { withRateLimit } from '@/lib/rate-limit';
import { readUnsubscribeToken, saveOptOut } from '@/lib/unsubscribe';

/**
 * POST /api/unsubscribe `{ "token": "…" }`
 *
 * Opts out the address in a signed link from a marketing email
 * (`lib/unsubscribe.ts`). It answers 200 only when PhyndCRM has saved the
 * opt-out: 400 for a link that is missing or not ours, 503 when it was not
 * saved and is worth trying again.
 *
 * The page's form also posts here by itself when its script has not loaded; the
 * answer is then a redirect back to the page, which shows the result.
 *
 * There is no GET: mail scanners open every link in an email, and opening one
 * must not opt anybody out.
 */
async function optOut(token: unknown): Promise<200 | 400 | 503> {
  const link = readUnsubscribeToken(token);
  if (link.status === 'invalid') return 400;
  return link.status === 'valid' && (await saveOptOut(link.email)) ? 200 : 503;
}

/** Back to the page in the language it was read in, with the link and the result. */
function backToPage(form: FormData, saved: boolean): NextResponse {
  const locale = ['es', 'en', 'pt'].find(l => l === form.get('locale'));
  const query = new URLSearchParams({
    t: String(form.get('token') ?? ''),
    result: saved ? 'saved' : 'error',
  });
  // Relative on purpose: behind the proxy, the request's own host is internal.
  const location = `${locale ? `/${locale}` : ''}/unsubscribe?${query}`;
  return new NextResponse(null, { status: 303, headers: { Location: location } });
}

async function handler(request: NextRequest): Promise<NextResponse> {
  if (request.headers.get('content-type')?.startsWith('application/x-www-form-urlencoded')) {
    const form = await request.formData();
    return backToPage(form, (await optOut(form.get('token'))) === 200);
  }

  const body: unknown = await request.json().catch(() => null);
  const token = typeof body === 'object' && body !== null && 'token' in body ? body.token : null;
  const status = await optOut(token);
  if (status === 200) return NextResponse.json({ success: true });
  return NextResponse.json({ error: status === 400 ? 'invalid_link' : 'not_saved' }, { status });
}

export const POST = withRateLimit(handler, {
  windowMs: 15 * 60 * 1000,
  maxRequests: 20,
  // Its own counter: reading the rest of the site never uses up an opt-out.
  keyGenerator: request =>
    `unsubscribe:${request.headers.get('x-forwarded-for')?.split(',')[0] || 'anonymous'}`,
});
