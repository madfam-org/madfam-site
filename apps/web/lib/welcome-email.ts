import type { Prisma } from '@prisma/client';
import { describeError } from './describe-error';
import { apiLogger } from './logger';
import { prisma } from './prisma';
import { runEvery } from './run-every';

/**
 * The confirmation email a person gets after the contact form (owner ruling
 * 2026-12-24: send it). `/api/leads` queues it in `EmailQueue`; this module is
 * the only sender. Same design as the CRM lead outbox (crm-lead-outbox.ts).
 *
 *  - One email per address and calendar day (`dedupeKey` is unique). Anyone can
 *    type a stranger's address into the form.
 *  - Every pod looks for due rows each minute and CLAIMS a row before sending
 *    it, so one pod sends it. If that pod dies after the provider accepted the
 *    email, the next try carries the same Idempotency-Key and the provider does
 *    not send again (it remembers a key for 24 h, longer than MAX_AGE_MS).
 *  - MAX_SENT_PER_DAY in 24 h over all pods (two pods at once can pass it by a
 *    few). The form is public and the provider account is shared, so a script
 *    must not turn it into a mailer. Rows over the limit wait, then turn
 *    `skipped`.
 *  - A failed try waits 1 min, doubling. After MAX_SEND_ATTEMPTS (about 2 h),
 *    or at once when the provider refuses the email itself (400/422), the row
 *    turns `failed`: kept, logged as an error, counted in GET /api/health.
 *  - A row still waiting after MAX_AGE_MS turns `skipped`: a confirmation that
 *    comes a day late confuses more than it helps. So do rows without a
 *    dedupeKey, which an image from before this sender queued.
 *  - Without RESEND_API_KEY nothing is sent; rows wait, then turn `skipped`.
 */

export const MAX_SEND_ATTEMPTS = 8;
export const BASE_BACKOFF_MS = 60_000;
export const MAX_AGE_MS = 12 * 60 * 60 * 1000;
export const MAX_SENT_PER_DAY = 100;
export const SEND_INTERVAL_MS = 60_000;
/** Longer than a whole batch can take (SEND_BATCH × the sender's 10 s limit). */
export const CLAIM_MS = 5 * 60 * 1000;
const SEND_BATCH = 20;

const TEMPLATE = 'welcome';

/** Pause after the `attempts`-th failed try. PURE. */
export function sendBackoffMs(attempts: number): number {
  return BASE_BACKOFF_MS * 2 ** Math.max(0, attempts - 1);
}

/** One key per address and calendar day in Mexico City. PURE. */
export function welcomeDedupeKey(email: string, now: Date): string {
  const day = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Mexico_City' }).format(now);
  return `${TEMPLATE}:${day}:${email.trim().toLowerCase()}`;
}

/** Queue the email for a stored lead. Never throws: the lead is what matters. */
export async function queueWelcomeEmail(
  lead: { id: string; email: string },
  data: { name: string; language: string },
  now: Date = new Date()
): Promise<'queued' | 'duplicate' | 'failed'> {
  try {
    await prisma.emailQueue.create({
      data: {
        to: [lead.email],
        // Informational: the template sets the subject in the visitor's language.
        subject: TEMPLATE,
        template: TEMPLATE,
        data,
        dedupeKey: welcomeDedupeKey(lead.email, now),
        nextAttemptAt: now,
      },
    });
    return 'queued';
  } catch (error) {
    const reason = describeError(error);
    if (reason === 'P2002') return 'duplicate'; // already written to today
    apiLogger.error('Failed to queue welcome email', undefined, { leadId: lead.id, reason });
    return 'failed';
  }
}

// ── Sending ──────────────────────────────────────────────────────────────────

/** `.env.example` holds a placeholder; a real key starts with `re_` (lib/env.ts). */
function emailConfigured(): boolean {
  return (process.env.RESEND_API_KEY ?? '').startsWith('re_');
}

/** The rows a pod may claim at `now`; also the claim's own condition. */
function sendable(now: Date): Prisma.EmailQueueWhereInput {
  return {
    status: 'pending',
    template: TEMPLATE,
    dedupeKey: { not: null },
    nextAttemptAt: { lte: now },
    createdAt: { gt: new Date(now.getTime() - MAX_AGE_MS) },
    OR: [{ lockedUntil: null }, { lockedUntil: { lt: now } }],
  };
}

async function skipStale(now: Date): Promise<void> {
  const { count } = await prisma.emailQueue.updateMany({
    where: {
      status: 'pending',
      OR: [{ dedupeKey: null }, { createdAt: { lte: new Date(now.getTime() - MAX_AGE_MS) } }],
    },
    data: { status: 'skipped', error: 'too old, or queued before the sender existed' },
  });
  if (count > 0) apiLogger.warn('Welcome emails skipped, not sent', { count });
}

type Row = Prisma.EmailQueueGetPayload<{
  select: { id: true; to: true; data: true; attempts: true };
}>;

/** Claims the row and counts the try. False when another pod was first. */
async function claim(row: Row, now: Date): Promise<boolean> {
  const { count } = await prisma.emailQueue.updateMany({
    where: { ...sendable(now), id: row.id, attempts: row.attempts },
    data: { attempts: row.attempts + 1, lockedUntil: new Date(now.getTime() + CLAIM_MS) },
  });
  return count === 1;
}

/** Sends a claimed row and records the outcome. */
async function send(row: Row, now: Date): Promise<boolean> {
  // Loaded on first use: a rendering problem must not reach /api/leads.
  const { emailSender } = await import('@madfam-site/email/sender');
  const { DEFAULT_FROM } = await import('@madfam-site/email/brand');
  const attempts = row.attempts + 1;
  const result = await emailSender.sendEmail({
    to: row.to as string[],
    from: DEFAULT_FROM, // ruling R101: contact-form mail comes from hola@
    template: TEMPLATE,
    data: row.data,
    idempotencyKey: `madfam-site/${row.id}`,
    tags: [{ name: 'stream', value: 'conversational' }],
  });

  // This code means "sent before under this key, with another body": a deploy
  // changed the template between a send and its record. It went out.
  if (result.success || result.code === 'invalid_idempotent_request') {
    await prisma.emailQueue.update({
      where: { id: row.id },
      data: { status: 'sent', sentAt: new Date(), lockedUntil: null, error: null },
    });
    apiLogger.info('Welcome email sent', { emailId: row.id, attempts });
    return true;
  }

  const error = [result.status && `HTTP ${result.status}`, result.code ?? 'unknown']
    .filter(Boolean)
    .join(' ');
  const refused = result.status === 400 || result.status === 422;
  if (refused || attempts >= MAX_SEND_ATTEMPTS) {
    await prisma.emailQueue.update({
      where: { id: row.id },
      data: { status: 'failed', lockedUntil: null, error },
    });
    apiLogger.error('Welcome email given up', undefined, { emailId: row.id, attempts, error });
    return false;
  }
  await prisma.emailQueue.update({
    where: { id: row.id },
    data: {
      nextAttemptAt: new Date(now.getTime() + sendBackoffMs(attempts)),
      lockedUntil: null,
      error,
    },
  });
  apiLogger.warn('Welcome email not sent yet', { emailId: row.id, attempts, error });
  return false;
}

/** One run: skip what is too old, then try each due row once. Never throws. */
export async function sendDueWelcomeEmails(
  now: Date = new Date()
): Promise<{ attempted: number; sent: number }> {
  const result = { attempted: 0, sent: 0 };
  try {
    await skipStale(now);
    if (!emailConfigured()) return result;
    const due = await prisma.emailQueue.findMany({
      where: sendable(now),
      orderBy: { createdAt: 'asc' },
      take: SEND_BATCH,
      select: { id: true, to: true, data: true, attempts: true },
    });
    if (due.length === 0) return result;
    const sentToday = await prisma.emailQueue.count({
      where: { sentAt: { gt: new Date(now.getTime() - 24 * 60 * 60 * 1000) } },
    });
    if (sentToday + due.length > MAX_SENT_PER_DAY) {
      apiLogger.error('Welcome email daily limit reached', undefined, { sentToday });
      due.length = Math.max(0, MAX_SENT_PER_DAY - sentToday);
    }
    for (const row of due) {
      if (!(await claim(row, now))) continue;
      result.attempted += 1;
      if (await send(row, now)) result.sent += 1;
    }
  } catch (error) {
    apiLogger.error('Welcome email run failed', undefined, { reason: describeError(error) });
  }
  return result;
}

let started = false;

/** Starts the every-minute sender on this pod (instrumentation.ts). Idempotent. */
export function startWelcomeEmailSender(): void {
  if (started) return;
  started = true;
  if (process.env.NODE_ENV === 'production' && !emailConfigured()) {
    apiLogger.error('RESEND_API_KEY is missing: contact-form confirmations are not sent');
  }
  runEvery(SEND_INTERVAL_MS, () => sendDueWelcomeEmails());
}

// ── Health ───────────────────────────────────────────────────────────────────

export interface WelcomeEmailHealth {
  /** RESEND_API_KEY is present; it does not prove the provider accepts it. */
  configured: boolean;
  queue:
    | {
        available: true;
        pending: number;
        failed: number;
        skipped: number;
        oldestPendingAt: string | null;
      }
    | { available: false; error: string };
}

/** For GET /api/health. Reported only; never throws. */
export async function welcomeEmailHealth(): Promise<WelcomeEmailHealth> {
  const configured = emailConfigured();
  try {
    const count = (status: string) => prisma.emailQueue.count({ where: { status } });
    const [pending, failed, skipped, oldest] = await Promise.all([
      count('pending'),
      count('failed'),
      count('skipped'),
      prisma.emailQueue.findFirst({
        where: { status: 'pending' },
        orderBy: { createdAt: 'asc' },
        select: { createdAt: true },
      }),
    ]);
    const oldestPendingAt = oldest?.createdAt.toISOString() ?? null;
    return { configured, queue: { available: true, pending, failed, skipped, oldestPendingAt } };
  } catch (error) {
    return { configured, queue: { available: false, error: describeError(error) } };
  }
}
