import { execFile } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import path from 'node:path';
import { PrismaClient } from '@prisma/client';

/**
 * Helpers for the tests that run against a real Postgres.
 *
 * They need TEST_POSTGRES_URL: a throwaway server and a role that may create
 * databases (CI: the "Database migrations" job). Skipped without it.
 */
export const SERVER = process.env.TEST_POSTGRES_URL;
const MIGRATE = path.resolve(__dirname, '../migrate.mjs');

export const run = randomBytes(4).toString('hex');
const created: string[] = [];

export function urlFor(database: string): string {
  const url = new URL(SERVER as string);
  url.pathname = `/${database}`;
  return url.href;
}

/** Runs statements one by one on a short-lived connection. */
export async function sql(database: string, ...statements: string[]): Promise<void> {
  const client = new PrismaClient({ datasourceUrl: urlFor(database) });
  try {
    for (const statement of statements) await client.$executeRawUnsafe(statement);
  } finally {
    await client.$disconnect();
  }
}

export async function rows<T>(database: string, query: string): Promise<T[]> {
  const client = new PrismaClient({ datasourceUrl: urlFor(database) });
  try {
    return await client.$queryRawUnsafe<T[]>(query);
  } finally {
    await client.$disconnect();
  }
}

export async function createDatabase(name: string): Promise<string> {
  const database = `outbox_${run}_${name}`;
  await sql('postgres', `CREATE DATABASE "${database}"`);
  created.push(database);
  return database;
}

/** The migrator as production runs it: its own process, DATABASE_URL in env. */
export function migrate(url: string): Promise<{ code: number; output: string }> {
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

export async function dropCreatedDatabases(): Promise<void> {
  for (const database of created) {
    await sql('postgres', `DROP DATABASE IF EXISTS "${database}" WITH (FORCE)`);
  }
}
