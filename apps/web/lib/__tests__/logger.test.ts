import { afterEach, beforeEach, expect, it, vi } from 'vitest';

// The real logger, not the mock from test/setup.ts.
vi.mock('@madfam-site/core', () => import('../../../../packages/core/src/logger'));

const fetchMock = vi.fn(async () => new Response('{}'));
const printed = vi.fn();

/** Loads the app's logger in production, logs one line and lets a minute pass. */
async function logOneLine() {
  vi.stubEnv('NODE_ENV', 'production');
  const { apiLogger, cleanupLogger } = await import('../logger');
  apiLogger.info('hello');
  await vi.advanceTimersByTimeAsync(60_000);
  cleanupLogger();
}

beforeEach(() => {
  vi.resetModules();
  vi.useFakeTimers();
  vi.stubGlobal('fetch', fetchMock.mockClear());
  vi.spyOn(console, 'info').mockImplementation(printed.mockClear());
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

it('on the server, prints the line and sends nothing', async () => {
  vi.stubGlobal('window', undefined);
  await logOneLine();
  expect(printed).toHaveBeenCalledWith('%s', expect.stringContaining('hello'));
  expect(fetchMock).not.toHaveBeenCalled();
  expect(console.error).not.toHaveBeenCalled();
});

it('in a browser, sends the line to /api/logs once', async () => {
  await logOneLine();
  expect(fetchMock).toHaveBeenCalledTimes(1);
  expect(fetchMock).toHaveBeenCalledWith(
    '/api/logs',
    expect.objectContaining({ method: 'POST', body: expect.stringContaining('hello') })
  );
});
