'use client';

import Link from 'next/link';
import { useTranslations, useLocale } from 'next-intl';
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
  const t = useTranslations('error');
  const locale = useLocale();

  useEffect(() => {
    console.error('Application error:', error);
  }, [error]);

  return (
    <div className={g.page}>
      <PageHead
        ground="paper"
        titleId="error-title"
        title={t('heading')}
        lead={t('description')}
        tile="tile-plaza"
        tileSign={t('title')}
      >
        <div className={g.actions}>
          <button type="button" onClick={() => reset()} className={g.button}>
            {t('tryAgain')}
          </button>
          <Link href={`/${locale}`} className={g.textLink}>
            {t('goHome')}
          </Link>
        </div>

        {/* Error details for development */}
        {process.env.NODE_ENV === 'development' && (
          <p>
            {t('errorLabel')} {error.message}
            {error.digest && (
              <>
                <br />
                {t('digestLabel')} {error.digest}
              </>
            )}
          </p>
        )}

        <p>
          {t('needHelp')} {t('contactSupport')}{' '}
          <a href={`mailto:${t('supportEmail')}`} className={g.inlineLink}>
            {t('supportEmail')}
          </a>
        </p>
      </PageHead>
    </div>
  );
}
