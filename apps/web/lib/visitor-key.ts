import { isIP } from 'net';

/**
 * The visitor's address, as the infrastructure reports it.
 *
 * Production is reached only through Cloudflare, which sets `cf-connecting-ip`
 * on every request. Without Cloudflare (local development, a pod calling
 * another) it is the last `x-forwarded-for` entry: the one written by the hop
 * nearest to us, or by Next.js itself from the socket.
 */
export function visitorAddress(headers: Headers): string | undefined {
  const candidates = [
    headers.get('cf-connecting-ip'),
    headers.get('x-forwarded-for')?.split(',').at(-1),
  ];
  return candidates
    .map(value => value?.trim().replace(/^::ffff:(?=\d+\.)/i, '') ?? '')
    .find(value => isIP(value) !== 0);
}

/** The /64 an IPv6 address belongs to, e.g. `2001:db8:1:2::/64`. */
function ipv6Network(address: string): string {
  // URL parsing gives every spelling of an address the same form.
  const canonical = new URL(`http://[${address.split('%')[0]}]`).hostname.slice(1, -1);
  const [head = [], tail = []] = canonical.split('::').map(part => (part ? part.split(':') : []));
  const zeros = Array<string>(8 - head.length - tail.length).fill('0');
  return `${[...head, ...zeros, ...tail].slice(0, 4).join(':')}::/64`;
}

/**
 * What a rate limit counts a visitor by: the address, or the /64 network for
 * IPv6, because one connection holds a whole /64. Visitors without a readable
 * address share one key.
 */
export function visitorKey(request: { headers: Headers }): string {
  const address = visitorAddress(request.headers);
  if (!address) return 'anonymous';
  return isIP(address) === 6 ? ipv6Network(address) : address;
}
