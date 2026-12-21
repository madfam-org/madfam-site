'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import g from '@/components/garden/garden.module.css';
import { PageHead } from '@/components/garden/PageHead';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[RouteError]', error);
  }, [error]);

  return (
    <main className={g.page}>
      <PageHead
        ground="paper"
        titleId="route-error-title"
        title="Something went wrong"
        lead={error.message || 'An unexpected error occurred. Please try again.'}
        tile="tile-plaza"
      >
        {error.digest ? <p>Error ID: {error.digest}</p> : null}
        <div className={g.actions}>
          <button type="button" onClick={reset} className={g.button}>
            Try again
          </button>
          <Link href="/" className={g.textLink}>
            Go home
          </Link>
        </div>
      </PageHead>
    </main>
  );
}
