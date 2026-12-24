import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';
import { UnsubscribeConfirm } from './UnsubscribeConfirm';
import g from '@/components/garden/garden.module.css';
import { PageHead } from '@/components/garden/PageHead';
import { readUnsubscribeToken } from '@/lib/unsubscribe';

/**
 * Opens from the signed link in a marketing email (`lib/unsubscribe.ts`). The
 * link names the address, so nobody types one here, and nothing is saved until
 * the person confirms.
 */
export default async function UnsubscribePage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ t?: string | string[]; result?: string | string[] }>;
}) {
  const [{ locale }, { t: token, result }] = await Promise.all([params, searchParams]);
  const t = await getTranslations('legal.unsubscribe');
  const tEntity = await getTranslations('legal.entity');

  const contact = (text: ReactNode) => (
    <Link href={`/${locale}/contact`} className={g.inlineLink}>
      {text}
    </Link>
  );
  const footer = <p>{t('footer', { entity: tEntity('line') })}</p>;
  const link = readUnsubscribeToken(token);

  return (
    <div className={g.page}>
      {link.status === 'valid' ? (
        <UnsubscribeConfirm
          token={String(token)}
          email={link.email}
          result={result === 'saved' || result === 'error' ? result : undefined}
          notSaved={t.rich('errorMessage', { contact })}
        >
          {footer}
        </UnsubscribeConfirm>
      ) : (
        <PageHead
          ground="lilac"
          titleId="unsubscribe-title"
          title={t(link.status === 'invalid' ? 'linkTitle' : 'unavailableTitle')}
          lead={t(link.status === 'invalid' ? 'linkMessage' : 'unavailableMessage')}
          tile="step-comply"
        >
          <p>{t.rich('linkHelp', { contact })}</p>
          {footer}
        </PageHead>
      )}
    </div>
  );
}
