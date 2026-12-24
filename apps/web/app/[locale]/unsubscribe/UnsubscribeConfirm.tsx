'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useState, type FormEvent, type ReactNode } from 'react';
import g from '@/components/garden/garden.module.css';
import { PageHead } from '@/components/garden/PageHead';

type Status = 'idle' | 'saving' | 'saved' | 'error';

/**
 * The page a working link opens: the address, one button, and what came of it.
 * Until this script has loaded, the form posts to the same route by itself and
 * comes back with the result.
 */
export function UnsubscribeConfirm({
  token,
  email,
  result,
  notSaved,
  children,
}: {
  token: string;
  email: string;
  /** What came of a form that was posted without this script. */
  result?: 'saved' | 'error';
  /** Shown when the opt-out was not saved. */
  notSaved: ReactNode;
  children: ReactNode;
}) {
  const t = useTranslations('legal.unsubscribe');
  const locale = useLocale();
  const [status, setStatus] = useState<Status>(result ?? 'idle');
  const saved = status === 'saved';

  async function confirm(event: FormEvent) {
    event.preventDefault();
    if (status === 'saving') return;
    setStatus('saving');
    try {
      const response = await fetch('/api/unsubscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
      });
      setStatus(response.ok ? 'saved' : 'error');
    } catch {
      setStatus('error');
    }
  }

  return (
    <PageHead
      ground="lilac"
      titleId="unsubscribe-title"
      title={t(saved ? 'successTitle' : 'title')}
      lead={
        // The same live region in every state, so the result is read out.
        <span role="status">
          {t.rich(saved ? 'successMessage' : 'description', {
            address: () => <strong className={g.address}>{email}</strong>,
          })}
        </span>
      }
      tile="step-comply"
    >
      {!saved && (
        <form onSubmit={confirm} method="post" action="/api/unsubscribe" className={g.form}>
          <input type="hidden" name="token" value={token} />
          <input type="hidden" name="locale" value={locale} />
          {status === 'error' && (
            <div role="alert" className={g.message}>
              <p>{notSaved}</p>
            </div>
          )}
          <button type="submit" aria-disabled={status === 'saving'} className={g.button}>
            {status === 'saving' ? t('processing') : t('confirmButton')}
          </button>
        </form>
      )}
      {children}
    </PageHead>
  );
}
