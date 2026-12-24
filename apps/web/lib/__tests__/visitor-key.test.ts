import { describe, expect, it } from 'vitest';

import { visitorKey } from '../visitor-key';

const key = (headers: Record<string, string>) => visitorKey({ headers: new Headers(headers) });

describe('visitorKey', () => {
  it.each([
    ['the address Cloudflare reports', { 'cf-connecting-ip': '203.0.113.7' }, '203.0.113.7'],
    [
      'the address Cloudflare reports, before any other header',
      {
        'cf-connecting-ip': '203.0.113.7',
        'x-forwarded-for': '198.51.100.1, 198.51.100.2',
        'x-real-ip': '198.51.100.3',
      },
      '203.0.113.7',
    ],
    [
      'the last forwarded entry without it',
      { 'x-forwarded-for': '198.51.100.1, 10.0.0.1' },
      '10.0.0.1',
    ],
    [
      'the last forwarded entry when it is not an address',
      { 'cf-connecting-ip': 'unknown', 'x-forwarded-for': '198.51.100.1' },
      '198.51.100.1',
    ],
    ['an IPv4 address written as IPv6', { 'x-forwarded-for': '::ffff:127.0.0.1' }, '127.0.0.1'],
    ['nobody in particular without an address', { 'x-real-ip': '198.51.100.3' }, 'anonymous'],
    ['nobody in particular for free text', { 'x-forwarded-for': 'a, b' }, 'anonymous'],
  ])('reads %s', (_case, headers, expected) => {
    expect(key(headers)).toBe(expected);
  });

  it.each([
    ['2001:db8:1:2::a', '2001:db8:1:2::/64'],
    ['2001:db8:1:2:ffff:ffff:ffff:ffff', '2001:db8:1:2::/64'],
    ['2001:0DB8:0001:0002:0000:0000:0000:000A', '2001:db8:1:2::/64'],
    ['2001:db8:1:3::a', '2001:db8:1:3::/64'],
    ['2001:db8::a', '2001:db8:0:0::/64'],
    ['::1', '0:0:0:0::/64'],
    ['fe80::1%en0', 'fe80:0:0:0::/64'],
  ])('counts the IPv6 address %s by its network %s', (address, network) => {
    expect(key({ 'cf-connecting-ip': address })).toBe(network);
  });
});
