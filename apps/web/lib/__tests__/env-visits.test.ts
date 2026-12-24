import { afterEach, describe, expect, it, vi } from 'vitest';

// The image is built with the website id EMPTY until the owner sets it
// (apps/web/Dockerfile). That must read as «counting is off», never as an
// invalid environment.
describe('the environment, with visit counting switched off', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it('accepts an empty website id and an empty engine address', async () => {
    vi.resetModules();
    vi.stubEnv('NEXT_PUBLIC_UMAMI_WEBSITE_ID', '');
    vi.stubEnv('UMAMI_INTERNAL_URL', '');
    const { validateClientEnv, validateServerEnv } = await import('../env');
    const client = validateClientEnv();
    const server = validateServerEnv();
    const issues = [
      ...(client.success ? [] : client.error),
      ...(server.success ? [] : server.error),
    ].filter(issue => /UMAMI/.test(issue.path.join('.')));
    expect(issues).toEqual([]);

    const { VISITS_WEBSITE_ID } = await import('../visits');
    const { engineUrl } = await import('../visits-collect');
    expect(VISITS_WEBSITE_ID).toBeUndefined();
    expect(engineUrl()).toBeUndefined();
  });

  it('still refuses a website id that is not an id', async () => {
    vi.resetModules();
    vi.stubEnv('NEXT_PUBLIC_UMAMI_WEBSITE_ID', 'madfam.io');
    const { validateClientEnv } = await import('../env');
    const client = validateClientEnv();
    const issues = (client.success ? [] : client.error).filter(issue =>
      /UMAMI/.test(issue.path.join('.'))
    );
    expect(issues).toHaveLength(1);
  });
});
