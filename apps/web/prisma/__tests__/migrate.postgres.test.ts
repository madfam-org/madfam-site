import { execFile } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import path from 'node:path';
import { PrismaClient } from '@prisma/client';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

/**
 * The migrations and the CRM lead outbox against a real Postgres.
 *
 * Needs TEST_POSTGRES_URL: a throwaway server and a role that may create
 * databases (CI: the "Database migrations" job). Skipped without it.
 */
const SERVER = process.env.TEST_POSTGRES_URL;
const MIGRATE = path.resolve(__dirname, '../migrate.mjs');
const TABLES = [
  'AnalyticsEvent',
  'Assessment',
  'Calculation',
  'CrmLeadDelivery',
  'EmailQueue',
  'FeatureFlag',
  'Integration',
  'Lead',
  'LeadActivity',
  'LeadNote',
  'Session',
  'User',
];

vi.mock('@/lib/logger', () => ({
  apiLogger: { info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() },
}));

const run = randomBytes(4).toString('hex');
const created: string[] = [];

function urlFor(database: string): string {
  const url = new URL(SERVER as string);
  url.pathname = `/${database}`;
  return url.href;
}

/** Runs statements one by one on a short-lived connection. */
async function sql(database: string, ...statements: string[]): Promise<void> {
  const client = new PrismaClient({ datasourceUrl: urlFor(database) });
  try {
    for (const statement of statements) await client.$executeRawUnsafe(statement);
  } finally {
    await client.$disconnect();
  }
}

async function rows<T>(database: string, query: string): Promise<T[]> {
  const client = new PrismaClient({ datasourceUrl: urlFor(database) });
  try {
    return await client.$queryRawUnsafe<T[]>(query);
  } finally {
    await client.$disconnect();
  }
}

async function tables(database: string): Promise<string[]> {
  const found = await rows<{ name: string }>(
    database,
    `SELECT table_name::text AS name FROM information_schema.tables WHERE table_schema = 'public'`
  );
  return found.map(t => t.name).sort();
}

async function createDatabase(name: string): Promise<string> {
  const database = `outbox_${run}_${name}`;
  await sql('postgres', `CREATE DATABASE "${database}"`);
  created.push(database);
  return database;
}

/** The migrator as production runs it: its own process, DATABASE_URL in env. */
function migrate(url: string): Promise<{ code: number; output: string }> {
  return new Promise(resolve => {
    execFile(
      process.execPath,
      [MIGRATE],
      { env: { ...process.env, DATABASE_URL: url } },
      (error, stdout, stderr) =>
        resolve({ code: error ? Number(error.code ?? 1) : 0, output: stdout + stderr })
    );
  });
}

/** Turns a migrated database into what a `prisma db push` from before 2026-11-20
 *  left behind: no history, no CrmLeadDelivery, no NEWSLETTER lead source. */
const UNDO_TO_OLDER_PUSH = [
  'DROP TABLE "_prisma_migrations"',
  'DROP TABLE "CrmLeadDelivery"',
  'ALTER TABLE "Lead" ALTER COLUMN source DROP DEFAULT, ALTER COLUMN source TYPE text',
  'DROP TYPE "LeadSource"',
  `CREATE TYPE "LeadSource" AS ENUM ('WEBSITE', 'REFERRAL', 'SOCIAL', 'EVENT', 'DIRECT', 'OTHER',
     'DEMO_REQUEST', 'ROI_CALCULATOR', 'CONTACT_FORM', 'ASSESSMENT')`,
  'ALTER TABLE "Lead" ALTER COLUMN source TYPE "LeadSource" USING source::"LeadSource"',
  `ALTER TABLE "Lead" ALTER COLUMN source SET DEFAULT 'WEBSITE'`,
];

describe.skipIf(!SERVER)('prisma/migrate.mjs on Postgres', () => {
  afterAll(async () => {
    for (const database of created) {
      await sql('postgres', `DROP DATABASE IF EXISTS "${database}" WITH (FORCE)`);
    }
  });

  it.concurrent(
    'empty database: creates exactly schema.prisma; a second run does nothing',
    async () => {
      const database = await createDatabase('empty');
      const first = await migrate(urlFor(database));
      expect(first.output).toContain('All migrations have been successfully applied');
      expect(first.code).toBe(0);
      expect(await tables(database)).toEqual([...TABLES, '_prisma_migrations'].sort());

      // Also the drift guard: a schema.prisma change without a migration fails here.
      const drift = await migrateDiff(database);
      expect(drift).toBe('No difference detected.');

      const second = await migrate(urlFor(database));
      expect(second.output).toContain('Tables missing before this run: none');
      expect(second.output).toContain('No pending migrations to apply');
      expect(second.code).toBe(0);
    }
  );

  it.concurrent(
    "database holding only another app's tables: baselined, theirs untouched",
    async () => {
      const database = await createDatabase('shared');
      await sql(
        database,
        'CREATE TABLE "users" (id int PRIMARY KEY, email text)',
        `INSERT INTO "users" VALUES (1, 'kept@example.com')`
      );
      const { code, output } = await migrate(urlFor(database));
      expect(output).toContain('P3005');
      expect(code).toBe(0);
      expect(await tables(database)).toEqual([...TABLES, '_prisma_migrations', 'users'].sort());
      expect(await rows(database, 'SELECT * FROM "users"')).toEqual([
        { id: 1, email: 'kept@example.com' },
      ]);
    }
  );

  it.concurrent(
    'database from an older db push: adds what is missing, keeps the rows',
    async () => {
      const database = await createDatabase('older');
      expect((await migrate(urlFor(database))).code).toBe(0);
      await sql(
        database,
        ...UNDO_TO_OLDER_PUSH,
        `INSERT INTO "Lead" (id, email, "updatedAt") VALUES ('kept', 'kept@example.com', now())`
      );
      expect(await tables(database)).toEqual(TABLES.filter(t => t !== 'CrmLeadDelivery'));

      const { code, output } = await migrate(urlFor(database));
      expect(output).toContain('Tables missing before this run: CrmLeadDelivery\n');
      expect(code).toBe(0);
      expect(await migrateDiff(database)).toBe('No difference detected.');
      expect(await rows(database, 'SELECT id FROM "Lead"')).toEqual([{ id: 'kept' }]);
    }
  );

  it.concurrent(
    'older image on a newer database (rollback): nothing to apply, no failure',
    async () => {
      const database = await createDatabase('newer');
      expect((await migrate(urlFor(database))).code).toBe(0);
      await sql(
        database,
        `INSERT INTO "_prisma_migrations" (id, checksum, migration_name, finished_at, applied_steps_count)
       VALUES ('future', 'x', '29990101000000_from_a_newer_image', now(), 1)`
      );
      expect((await migrate(urlFor(database))).code).toBe(0);
    }
  );

  it.concurrent(
    'a role that may not create tables: fails, without printing the password',
    async () => {
      const database = await createDatabase('denied');
      const role = `denied_${run}`;
      await sql(
        database,
        'REVOKE CREATE ON SCHEMA public FROM PUBLIC',
        `CREATE ROLE "${role}" LOGIN PASSWORD 'hunter2'`
      );
      const url = new URL(urlFor(database));
      url.username = role;
      url.password = 'hunter2';
      const { code, output } = await migrate(url.href);
      await sql('postgres', `DROP ROLE "${role}"`);
      expect(code).toBe(1);
      expect(output).toMatch(/permission denied/);
      expect(output).not.toContain('hunter2');
    }
  );
});

/** `prisma migrate diff` from the live database to schema.prisma, as text. */
function migrateDiff(database: string): Promise<string> {
  const schema = path.resolve(__dirname, '../schema.prisma');
  const cli = path.resolve(__dirname, '../../node_modules/prisma/build/index.js');
  return new Promise(resolve => {
    execFile(
      process.execPath,
      [cli, 'migrate', 'diff', '--from-schema-datasource', schema, '--to-schema-datamodel', schema],
      { env: { ...process.env, DATABASE_URL: urlFor(database), CHECKPOINT_DISABLE: '1' } },
      (_error, stdout, stderr) => resolve((stdout + stderr).trim())
    );
  });
}

describe.skipIf(!SERVER)('CRM lead outbox on Postgres', () => {
  const SUBMISSION = {
    name: 'Persona Prueba',
    email: 'persona@example.com',
    message: 'Queremos una demo.',
    preferredLanguage: 'es' as const,
  };
  const fetchMock = vi.fn();
  let database: string;
  let outbox: typeof import('@/lib/crm-lead-outbox');
  let prisma: PrismaClient;

  beforeAll(async () => {
    database = await createDatabase('leads');
    vi.stubEnv('DATABASE_URL', urlFor(database));
    vi.stubEnv('PHYND_CRM_BASE_URL', 'https://crm.example.test');
    vi.stubEnv('PHYND_CRM_LEAD_INTAKE_SECRET', 'lead-intake-secret-for-tests-only');
    vi.stubGlobal('fetch', fetchMock);
    ({ prisma } = await import('@/lib/prisma'));
    outbox = await import('@/lib/crm-lead-outbox');
  });

  afterAll(async () => {
    await prisma?.$disconnect();
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    await sql('postgres', `DROP DATABASE IF EXISTS "${database}" WITH (FORCE)`);
  });

  const newLead = () =>
    prisma.lead.create({ data: { email: SUBMISSION.email, message: SUBMISSION.message } });
  const respond = (status: number) =>
    fetchMock.mockImplementation(async () => new Response(null, { status }));

  it('reports P2021 before the migration and an empty outbox after it', async () => {
    expect((await outbox.crmLeadIntakeHealth()).outbox).toEqual({
      available: false,
      error: 'P2021',
    });
    expect((await migrate(urlFor(database))).code).toBe(0);
    expect((await outbox.crmLeadIntakeHealth()).outbox).toEqual({
      available: true,
      pending: 0,
      dead: 0,
      oldestPendingAt: null,
    });
  });

  it('stores a lead the CRM refuses (401) and delivers the same body on replay', async () => {
    respond(401);
    const lead = await newLead();
    await expect(outbox.captureLeadForCrm(lead, SUBMISSION)).resolves.toBe('queued');
    const stored = await prisma.crmLeadDelivery.findUniqueOrThrow({ where: { leadId: lead.id } });
    expect(stored).toMatchObject({ status: 'pending', lastError: 'HTTP 401', lockedUntil: null });
    expect((await outbox.crmLeadIntakeHealth()).outbox).toMatchObject({ pending: 1, dead: 0 });

    // Not due yet, then due with the CRM answering again.
    fetchMock.mockClear();
    respond(202);
    await expect(outbox.replayPendingCrmLeads(new Date())).resolves.toEqual({
      attempted: 0,
      delivered: 0,
    });
    await expect(outbox.replayPendingCrmLeads(stored.nextAttemptAt)).resolves.toEqual({
      attempted: 1,
      delivered: 1,
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect((fetchMock.mock.calls[0][1] as RequestInit).body).toBe(stored.body);
    expect(
      await prisma.crmLeadDelivery.findUniqueOrThrow({ where: { leadId: lead.id } })
    ).toMatchObject({ status: 'delivered', attempts: stored.attempts + 1, lastError: null });
    expect((await outbox.crmLeadIntakeHealth()).outbox).toMatchObject({ pending: 0, dead: 0 });
  });

  it('keeps a lead the CRM rejects as malformed (422) as dead, not lost', async () => {
    respond(422);
    const lead = await newLead();
    await expect(outbox.captureLeadForCrm(lead, SUBMISSION)).resolves.toBe('dead');
    expect((await outbox.crmLeadIntakeHealth()).outbox).toMatchObject({ pending: 0, dead: 1 });
  });
});
