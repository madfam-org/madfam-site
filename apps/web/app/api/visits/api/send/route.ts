import { z } from 'zod';
import {
  cleanMessage,
  engineUrl,
  forwardHeaders,
  readMessage,
  refuses,
} from '@/lib/visits-collect';
import { VISITS_WEBSITE_ID } from '@/lib/visits';

// The collector, on this site's own origin. A page posts a page view or a
// named step here; this passes on only what lib/visits-collect.ts allows, over
// the private network, and stores nothing. It never makes a page wait on the
// engine and never fails a page: when the engine is away the visit is simply
// not counted.
export const dynamic = 'force-dynamic';

// The outer shape of a message. What may be inside it, key by key, is for
// lib/visits-collect.ts to say: the payload is rebuilt there from an allow-list.
const messageSchema = z.object({
  type: z.string().min(1).max(20),
  payload: z.record(z.string(), z.unknown()),
});

const NOT_COUNTED = () =>
  new Response(null, { status: 204, headers: { 'cache-control': 'no-store' } });

// A ceiling for this process as a whole, so a flood cannot be pushed through to
// the engine. It is not kept per visitor: that would mean keeping addresses.
const CEILING_PER_MINUTE = 600;
let minute = 0;
let passedOn = 0;
function underCeiling(now: number): boolean {
  const current = Math.floor(now / 60_000);
  if (current !== minute) {
    minute = current;
    passedOn = 0;
  }
  passedOn += 1;
  return passedOn <= CEILING_PER_MINUTE;
}

export async function POST(request: Request): Promise<Response> {
  const engine = engineUrl();
  if (!engine || !VISITS_WEBSITE_ID) return new Response(null, { status: 404 });
  if (refuses(request.headers)) return NOT_COUNTED();

  let raw: string;
  try {
    raw = await request.text();
  } catch {
    return new Response(null, { status: 400 });
  }
  const message = messageSchema.safeParse(readMessage(raw));
  if (!message.success) return new Response(null, { status: 400 });
  const cleaned = cleanMessage(message.data, VISITS_WEBSITE_ID);
  if (!cleaned.ok) {
    return cleaned.reason === 'bad' ? new Response(null, { status: 400 }) : NOT_COUNTED();
  }
  const headers = forwardHeaders(request.headers);
  if (!headers) return NOT_COUNTED();
  if (!underCeiling(Date.now())) return NOT_COUNTED();

  try {
    const upstream = await fetch(`${engine}/api/send`, {
      method: 'POST',
      headers,
      body: JSON.stringify(cleaned.body),
      signal: AbortSignal.timeout(2000),
      cache: 'no-store',
    });
    if (!upstream.ok) return NOT_COUNTED();
    // The script needs one thing back: the signed token it returns with its next
    // message, so that a visit's page views stay one visit.
    const answer = (await upstream.json().catch(() => null)) as { cache?: unknown } | null;
    const cache = typeof answer?.cache === 'string' ? answer.cache : undefined;
    return Response.json(cache ? { cache } : {}, { headers: { 'cache-control': 'no-store' } });
  } catch {
    return NOT_COUNTED();
  }
}
