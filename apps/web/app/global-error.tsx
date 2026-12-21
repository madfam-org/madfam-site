'use client';

import { useEffect } from 'react';
import { garden } from '@/components/garden/garden-fonts';
import g from '@/components/garden/garden.module.css';
import { PageHead } from '@/components/garden/PageHead';
import './globals.css';
import '@/components/garden/garden.css';

// This boundary replaces the root layout when it fails, so it brings its own
// <html> and <body>, and loads the stylesheets and typefaces itself.
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // No error reporter is wired (Sentry removed, ruling PL-2): keep it visible.
    console.error('Global application error:', error);
  }, [error]);

  return (
    <html lang="en">
      <body className={`garden ${garden}`}>
        <main className={g.page}>
          <PageHead
            ground="paper"
            titleId="global-error-title"
            title="Something went wrong!"
            lead="A critical error occurred. Please try refreshing the page."
            tile="tile-plaza"
          >
            <button type="button" onClick={() => reset()} className={g.button}>
              Try again
            </button>
            {process.env.NODE_ENV === 'development' && (
              <p>
                Error: {error.message}
                {error.digest && (
                  <>
                    <br />
                    Digest: {error.digest}
                  </>
                )}
              </p>
            )}
          </PageHead>
        </main>
      </body>
    </html>
  );
}
