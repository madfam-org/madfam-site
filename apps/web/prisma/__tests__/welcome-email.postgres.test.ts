import type { PrismaClient } from '@prisma/client';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  SERVER,
  createDatabase,
  dropCreatedDatabases,
  migrate,
  rows,
  sql,
  urlFor,
} from './postgres';

/**
 * The contact form's confirmation email on a real Postgres. The provider is a
 * fake `fetch`: these tests never send an email.
 */
vi.mock('@/lib/logger', () => ({
  apiLogger: { info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() },
}));

const MIGRATION = '20261224090000_welcome_email_sender';
const HOUR = 60 * 60 * 1000;

describe.skipIf(!SERVER)('confirmation email on Postgres', () => {
  /** What the fake provider received, and the keys it has already accepted. */
  let requests: Array<{ key: string; body: Record<string, unknown> }>;
  let respond: () => Response | Promise<Response>;
  let email: typeof import('@/lib/welcome-email');
  let prisma: PrismaClient;

  const accepted = () => Response.json({ id: 'msg-1' });
  const refused = (status: number, name: string) =>
    Response.json({ name, message: 'persona@example.com is not valid' }, { status });
  const lead = (address = 'persona@example.com') => ({ id: 'lead-1', email: address });
  const queue = (address?: string, name = 'Ana') =>
    email.queueWelcomeEmail(lead(address), { name, language: 'es' });
  const only = () => prisma.emailQueue.findFirstOrThrow();
  /** Far enough ahead that a just-queued row is due. */
  const soon = () => new Date(Date.now() + 1000);

  beforeAll(async () => {
    const database = await createDatabase('welcome');
    expect((await migrate(urlFor(database))).code).toBe(0);
    vi.stubEnv('DATABASE_URL', urlFor(database));
    vi.stubEnv('RESEND_API_KEY', 're_test_only');
    vi.stubEnv('RESEND_FROM_EMAIL', 'someone-else@example.com');
    vi.stubEnv('SITE_URL', '');
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string, init: RequestInit) => {
        expect(url).toBe('https://api.resend.com/emails');
        const headers = init.headers as Record<string, string>;
        requests.push({
          key: headers['Idempotency-Key'] as string,
          body: JSON.parse(init.body as string),
        });
        return respond();
      })
    );
    ({ prisma } = await import('@/lib/prisma'));
    email = await import('@/lib/welcome-email');
  });

  beforeEach(async () => {
    requests = [];
    respond = accepted;
    await prisma.emailQueue.deleteMany();
  });

  afterAll(async () => {
    await prisma?.$disconnect();
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    await dropCreatedDatabases();
  });

  it('sends a queued email once, from hola@, and records it', async () => {
    await expect(queue()).resolves.toBe('queued');
    await expect(email.sendDueWelcomeEmails(soon())).resolves.toEqual({ attempted: 1, sent: 1 });
    await expect(email.sendDueWelcomeEmails(soon())).resolves.toEqual({ attempted: 0, sent: 0 });

    const row = await only();
    expect(row).toMatchObject({ status: 'sent', attempts: 1, error: null, lockedUntil: null });
    expect(row.sentAt).toBeInstanceOf(Date);
    expect(requests).toHaveLength(1);
    expect(requests[0]).toMatchObject({
      key: `madfam-site/${row.id}`,
      body: {
        from: 'MADFAM <hola@madfam.io>',
        to: ['persona@example.com'],
        subject: 'Recibimos tu mensaje — MADFAM',
        tags: [{ name: 'stream', value: 'conversational' }],
      },
    });
  });

  it('queues one email per address and day, whatever the capitals', async () => {
    await expect(queue('persona@example.com')).resolves.toBe('queued');
    await expect(queue('Persona@Example.com')).resolves.toBe('duplicate');
    await expect(queue('otra@example.com')).resolves.toBe('queued');
    await expect(
      email.queueWelcomeEmail(
        lead(),
        { name: 'Ana', language: 'es' },
        new Date(Date.now() + 24 * HOUR)
      )
    ).resolves.toBe('queued');
  });

  it('never sends a row twice when pods run at the same moment', async () => {
    for (let i = 0; i < 5; i++) await queue(`persona${i}@example.com`);
    const now = soon();
    const runs = await Promise.all(
      Array.from({ length: 6 }, () => email.sendDueWelcomeEmails(now))
    );
    expect(runs.reduce((sum, run) => sum + run.sent, 0)).toBe(5);
    expect(new Set(requests.map(r => r.key)).size).toBe(5);
    expect(requests).toHaveLength(5);
  });

  it('retries under the same key after a pod dies between sending and recording', async () => {
    await queue();
    const { id } = await only();
    // The dead pod: claimed, sent, never recorded.
    await prisma.emailQueue.update({
      where: { id },
      data: { attempts: 1, lockedUntil: new Date(Date.now() + email.CLAIM_MS) },
    });
    await expect(email.sendDueWelcomeEmails(soon())).resolves.toEqual({ attempted: 0, sent: 0 });

    // A deploy changed the template meanwhile, so the provider answers 409.
    respond = () => refused(409, 'invalid_idempotent_request');
    const later = new Date(Date.now() + email.CLAIM_MS + 1000);
    await expect(email.sendDueWelcomeEmails(later)).resolves.toEqual({ attempted: 1, sent: 1 });
    expect(requests.map(r => r.key)).toEqual([`madfam-site/${id}`]);
    expect(await only()).toMatchObject({ status: 'sent', attempts: 2 });
  });

  it('waits longer after each failure and gives up at the limit', async () => {
    respond = () => new Response('<html>bad gateway</html>', { status: 502 });
    await queue();
    let now = soon();
    for (let attempt = 1; attempt < email.MAX_SEND_ATTEMPTS; attempt++) {
      await email.sendDueWelcomeEmails(now);
      const row = await only();
      expect(row).toMatchObject({
        status: 'pending',
        attempts: attempt,
        error: 'HTTP 502 unknown',
      });
      expect(row.nextAttemptAt.getTime() - now.getTime()).toBe(60_000 * 2 ** (attempt - 1));
      // Not before its time.
      await expect(
        email.sendDueWelcomeEmails(new Date(row.nextAttemptAt.getTime() - 1))
      ).resolves.toEqual({ attempted: 0, sent: 0 });
      now = row.nextAttemptAt;
    }
    await email.sendDueWelcomeEmails(now);
    expect(await only()).toMatchObject({ status: 'failed', attempts: email.MAX_SEND_ATTEMPTS });
    expect(requests).toHaveLength(email.MAX_SEND_ATTEMPTS);
    // Every try ends well inside the provider's 24 h memory of a key.
    expect(now.getTime() - Date.now()).toBeLessThan(email.MAX_AGE_MS);
  });

  it('gives up at once on an address the provider refuses, without storing its message', async () => {
    respond = () => refused(422, 'validation_error');
    await queue();
    await email.sendDueWelcomeEmails(soon());
    expect(await only()).toMatchObject({
      status: 'failed',
      attempts: 1,
      error: 'HTTP 422 validation_error',
    });
  });

  it('keeps going when the provider cannot be reached', async () => {
    respond = () => Promise.reject(new TypeError('fetch failed'));
    await queue('uno@example.com');
    await queue('dos@example.com');
    await expect(email.sendDueWelcomeEmails(soon())).resolves.toEqual({ attempted: 2, sent: 0 });
    const errors = await prisma.emailQueue.findMany({ select: { status: true, error: true } });
    expect(errors).toEqual(Array(2).fill({ status: 'pending', error: 'TypeError' }));
  });

  it('holds emails while there is no key, and skips them once they are too old', async () => {
    await queue();
    vi.stubEnv('RESEND_API_KEY', '');
    try {
      await email.sendDueWelcomeEmails(soon());
      expect(await only()).toMatchObject({ status: 'pending', attempts: 0 });
      expect(await email.welcomeEmailHealth()).toMatchObject({
        configured: false,
        queue: { available: true, pending: 1, failed: 0, skipped: 0 },
      });
    } finally {
      vi.stubEnv('RESEND_API_KEY', 're_test_only');
    }
    await email.sendDueWelcomeEmails(new Date(Date.now() + email.MAX_AGE_MS + 1000));
    expect(await only()).toMatchObject({ status: 'skipped', attempts: 0 });
    expect(requests).toHaveLength(0);
    expect(await email.welcomeEmailHealth()).toEqual({
      configured: true,
      queue: { available: true, pending: 0, failed: 0, skipped: 1, oldestPendingAt: null },
    });
  });

  it('stops at the daily limit, whoever fills the form', async () => {
    await prisma.emailQueue.createMany({
      data: Array.from({ length: email.MAX_SENT_PER_DAY - 1 }, (_, i) => ({
        to: [`enviado${i}@example.com`],
        subject: 's',
        template: 'welcome',
        data: {},
        status: 'sent',
        sentAt: new Date(),
      })),
    });
    for (let i = 0; i < 3; i++) await queue(`persona${i}@example.com`);
    await expect(email.sendDueWelcomeEmails(soon())).resolves.toEqual({ attempted: 1, sent: 1 });
    await expect(email.sendDueWelcomeEmails(soon())).resolves.toEqual({ attempted: 0, sent: 0 });
    expect(requests).toHaveLength(1);
    expect((await email.welcomeEmailHealth()).queue).toMatchObject({ pending: 2 });
  });

  it('skips a row queued by an image from before this sender', async () => {
    await prisma.emailQueue.create({
      data: { to: ['persona@example.com'], subject: 's', template: 'welcome', data: {} },
    });
    await email.sendDueWelcomeEmails(soon());
    expect(await only()).toMatchObject({ status: 'skipped' });
    expect(requests).toHaveLength(0);
  });

  it('the migration skips what was waiting and leaves other rows alone', async () => {
    const database = await createDatabase('waiting');
    expect((await migrate(urlFor(database))).code).toBe(0);
    await sql(
      database,
      `DELETE FROM "_prisma_migrations" WHERE migration_name = '${MIGRATION}'`,
      'ALTER TABLE "EmailQueue" DROP COLUMN "dedupeKey", DROP COLUMN "lockedUntil", DROP COLUMN "nextAttemptAt"',
      `INSERT INTO "EmailQueue" (id, "to", subject, template, data, status, "updatedAt") VALUES
         ('a', '["uno@example.com"]', 's', 'welcome', '{}', 'pending', now()),
         ('b', '["dos@example.com"]', 's', 'demo-welcome-dhanam', '{}', 'pending', now()),
         ('c', '["tres@example.com"]', 's', 'welcome', '{}', 'sent', now())`
    );
    expect((await migrate(urlFor(database))).code).toBe(0);
    expect(await rows(database, 'SELECT id, status FROM "EmailQueue" ORDER BY id')).toEqual([
      { id: 'a', status: 'skipped' },
      { id: 'b', status: 'skipped' },
      { id: 'c', status: 'sent' },
    ]);
  });
});
