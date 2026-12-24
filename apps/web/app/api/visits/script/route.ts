import { engineUrl } from '@/lib/visits-collect';
import { VISITS_WEBSITE_ID } from '@/lib/visits';

// The counting script, served from this site's own origin at /api/visits/script.
// The address has no file extension on purpose: the script finds its collector
// beside wherever it was loaded from, whatever that is called. It is the analytics
// engine's own script, fetched over the private network and kept for an hour,
// so a page never asks a third-party host for it.
export const dynamic = 'force-dynamic';

const KEEP_MS = 60 * 60 * 1000;
let kept: { at: number; from: string; body: string } | undefined;

export async function GET(): Promise<Response> {
  const engine = engineUrl();
  if (!engine || !VISITS_WEBSITE_ID) return new Response(null, { status: 404 });

  const now = Date.now();
  if (!kept || kept.from !== engine || now - kept.at > KEEP_MS) {
    try {
      const upstream = await fetch(`${engine}/script.js`, {
        signal: AbortSignal.timeout(3000),
        cache: 'no-store',
      });
      const body = upstream.ok ? await upstream.text() : '';
      // An empty or oversized answer is not a script: keep serving the last good one.
      if (body && body.length < 200_000) kept = { at: now, from: engine, body };
    } catch {
      // The engine is away. A page without the script simply is not counted.
    }
  }
  if (!kept) return new Response(null, { status: 503, headers: { 'cache-control': 'no-store' } });

  return new Response(kept.body, {
    status: 200,
    headers: {
      'content-type': 'application/javascript; charset=utf-8',
      'cache-control': 'public, max-age=3600',
      'x-content-type-options': 'nosniff',
    },
  });
}
