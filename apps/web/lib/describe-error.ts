/** A Prisma error code (P2021 = table missing) or the error class; never data. */
export function describeError(error: unknown): string {
  if (error !== null && typeof error === 'object') {
    const { code } = error as { code?: unknown };
    if (typeof code === 'string') return code;
    if (error instanceof Error) return error.name;
  }
  return 'unknown';
}
