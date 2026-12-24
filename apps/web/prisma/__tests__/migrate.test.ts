import { describe, expect, it } from 'vitest';
import { directDatabaseUrl, missingTables } from '../migrate.mjs';

const DIRECT = 'db.example.test:5432';

describe('directDatabaseUrl', () => {
  it('swaps the pooler for the direct host and drops the pooler parameters', () => {
    expect(
      directDatabaseUrl(
        'postgresql://site:p%40ss@pooler.example.test:6432/site?pgbouncer=true&connection_limit=5&sslmode=disable',
        DIRECT
      )
    ).toBe('postgresql://site:p%40ss@db.example.test:5432/site?sslmode=disable');
  });

  it('uses a URL that is already direct as it is', () => {
    const url = 'postgresql://site:secret@other.example.test:5432/site?schema=public';
    expect(directDatabaseUrl(url, DIRECT)).toBe(url);
    expect(directDatabaseUrl('postgresql://site@other.example.test/site', undefined)).toBe(
      'postgresql://site@other.example.test/site'
    );
  });

  it.each([
    [undefined, DIRECT],
    ['not a url hunter2', DIRECT],
    ['postgresql://site:hunter2@pooler.example.test:6432/site', undefined],
    ['postgresql://site:hunter2@pooler.example.test:6432/site', 'db.example.test'],
  ])('refuses %# without echoing the URL', (url, host) => {
    let message = '';
    try {
      directDatabaseUrl(url, host);
    } catch (error) {
      message = (error as Error).message;
    }
    expect(message).toMatch(/DATABASE_URL/);
    expect(message).not.toMatch(/hunter2|pooler\.example/);
  });
});

describe('missingTables', () => {
  it('reads only the added tables', () => {
    const diff =
      '[+] Added enums\n  - LeadStatus\n\n[-] Removed tables\n  - pages\n\n' +
      '[+] Added tables\n  - Lead\n  - CrmLeadDelivery\n\n[*] Changed the `Lead` table\n  - x\n';
    expect(missingTables(diff)).toEqual(['Lead', 'CrmLeadDelivery']);
    expect(missingTables('No difference detected.')).toEqual([]);
  });
});
