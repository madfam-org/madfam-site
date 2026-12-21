'use client';

import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import g from '@/components/garden/garden.module.css';
import { PageHead } from '@/components/garden/PageHead';

export default function UnsubscribePage() {
  const t = useTranslations('legal.unsubscribe');
  const tEntity = useTranslations('legal.entity');
  const searchParams = useSearchParams();
  const emailParam = searchParams.get('email') || '';

  const [email, setEmail] = useState(emailParam);
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  async function handleUnsubscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!email || !email.includes('@')) return;

    setStatus('loading');
    try {
      const resp = await fetch('/api/unsubscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      if (resp.ok) {
        setStatus('success');
      } else {
        setStatus('error');
      }
    } catch {
      setStatus('error');
    }
  }

  if (status === 'success') {
    return (
      <div className={g.page}>
        <PageHead
          ground="lilac"
          titleId="unsubscribe-title"
          title={t('successTitle')}
          lead={t('successMessage')}
          tile="step-comply"
        />
      </div>
    );
  }

  return (
    <div className={g.page}>
      <PageHead
        ground="lilac"
        titleId="unsubscribe-title"
        title={t('title')}
        lead={t('description')}
        tile="step-comply"
      >
        <form onSubmit={handleUnsubscribe} className={g.form}>
          <div className={g.field}>
            <label htmlFor="email">{t('emailLabel')}</label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder={t('emailPlaceholder')}
              className={g.input}
            />
          </div>
          <button type="submit" disabled={status === 'loading'} className={g.button}>
            {status === 'loading' ? t('processing') : t('confirmButton')}
          </button>
          {status === 'error' && (
            <p role="alert" className={g.fieldError}>
              {t('errorMessage')}
            </p>
          )}
        </form>
        <p>{t('footer', { entity: tEntity('line') })}</p>
      </PageHead>
    </div>
  );
}
