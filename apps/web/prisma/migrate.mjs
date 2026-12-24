/**
 * Applies prisma/migrations to the database in DATABASE_URL.
 *
 * Runs in production as the Argo CD PreSync Job
 * (k8s/production/madfam-web-migrate-job.yaml), from the image being deployed,
 * before its pods roll. Locally: `pnpm --filter @madfam-site/web db:deploy`.
 * Running it again applies nothing.
 *
 * It adds three things to `prisma migrate deploy`:
 *  1. A direct connection. The app connects through a transaction-mode pooler,
 *     which cannot hold the session lock Prisma migrates under. When
 *     DATABASE_URL points at the pooler, MIGRATE_DIRECT_HOST ("host:port")
 *     replaces its host; a URL that is already direct is used as it is.
 *  2. Patience. A new pod's first connections can be refused for a few seconds.
 *  3. A baseline. A database with tables but no migration history is refused
 *     with P3005; the empty `0_baseline` is then marked as applied and the
 *     deploy runs again.
 *
 * It never resets, pushes or drops anything, and it never prints the URL. Any
 * failure exits non-zero, which stops the deploy with the old pods serving.
 */
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SCHEMA = path.join(HERE, 'schema.prisma');
const BASELINE = '0_baseline';
const POOLER_PORT = '6432';
const POOLER_PARAMS = ['pgbouncer', 'connection_limit', 'pool_timeout'];
const WAIT_MS = 90_000;

/** The URL to migrate through. Throws without echoing any part of the URL. PURE. */
export function directDatabaseUrl(databaseUrl, directHost) {
  let url;
  try {
    url = new URL(databaseUrl ?? '');
  } catch {
    throw new Error('DATABASE_URL is missing or is not a URL');
  }
  if (url.port !== POOLER_PORT) return url.href;
  const [, host, port] = /^([\w.-]+):(\d+)$/.exec(directHost ?? '') ?? [];
  if (!host) {
    throw new Error('DATABASE_URL points at the pooler; set MIGRATE_DIRECT_HOST to "host:port"');
  }
  url.hostname = host;
  url.port = port;
  for (const name of POOLER_PARAMS) url.searchParams.delete(name);
  return url.href;
}

function canConnect(host, port) {
  return new Promise(resolve => {
    const socket = net.connect({ host, port, timeout: 3000 });
    const done = ok => {
      socket.destroy();
      resolve(ok);
    };
    socket.once('connect', () => done(true));
    socket.once('timeout', () => done(false));
    socket.once('error', () => done(false));
  });
}

async function waitForDatabase(databaseUrl, waitMs) {
  const { hostname, port } = new URL(databaseUrl);
  const deadline = Date.now() + waitMs;
  while (!(await canConnect(hostname, Number(port || 5432)))) {
    if (Date.now() >= deadline) throw new Error('the database did not accept a connection in time');
    await new Promise(resolve => setTimeout(resolve, 2000));
  }
}

/** Runs the Prisma CLI and returns { ok, output }. */
function prisma(databaseUrl, ...args) {
  const cli = createRequire(import.meta.url).resolve('prisma/build/index.js');
  const run = spawnSync(process.execPath, [cli, ...args], {
    cwd: HERE,
    encoding: 'utf8',
    env: { ...process.env, DATABASE_URL: databaseUrl, CHECKPOINT_DISABLE: '1', NO_COLOR: '1' },
  });
  const output = `${run.stdout ?? ''}${run.stderr ?? ''}${run.error?.message ?? ''}`.trim();
  return { ok: run.status === 0, output };
}

/** Same, and echoes the command and its output. */
function prismaLogged(databaseUrl, ...args) {
  console.log(`$ prisma ${args.slice(0, 2).join(' ')}`);
  const result = prisma(databaseUrl, ...args);
  console.log(result.output);
  return result;
}

/** Tables of schema.prisma the database lacks, from `migrate diff` text. PURE. */
export function missingTables(diff) {
  const section = /\[\+\] Added tables\n((?: {2}- .+\n?)+)/.exec(diff)?.[1] ?? '';
  return [...section.matchAll(/- (.+)/g)].map(match => match[1]);
}

export async function migrate(env = process.env, waitMs = WAIT_MS) {
  const url = directDatabaseUrl(env.DATABASE_URL, env.MIGRATE_DIRECT_HOST);
  await waitForDatabase(url, waitMs);

  // For the log only: what this database lacked, by name.
  const diffArgs = ['--from-schema-datasource', SCHEMA, '--to-schema-datamodel', SCHEMA];
  const diff = prisma(url, 'migrate', 'diff', ...diffArgs);
  const missing = diff.ok ? missingTables(diff.output).join(', ') || 'none' : 'could not be read';
  console.log(`Tables missing before this run: ${missing}`);

  const deploy = () => prismaLogged(url, 'migrate', 'deploy', '--schema', SCHEMA);
  let result = deploy();
  if (!result.ok && result.output.includes('P3005')) {
    result = prismaLogged(url, 'migrate', 'resolve', '--applied', BASELINE, '--schema', SCHEMA);
    if (result.ok) result = deploy();
  }
  if (!result.ok) throw new Error('migrations were not applied; see the Prisma output above');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  migrate().then(
    () => console.log('Database schema is up to date.'),
    error => {
      console.error(`Migration failed: ${error.message}`);
      process.exitCode = 1;
    }
  );
}
