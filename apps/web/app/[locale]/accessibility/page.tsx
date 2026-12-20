import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { getLocalizedUrl, type Locale } from '@madfam-site/i18n';
import { Container, Heading } from '@/components/ui';
import { routeMetadata } from '@/lib/page-metadata';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  return routeMetadata(locale, 'accessibility', '/accessibility');
}

// The accessibility statement (RFC 0107 MW-9). It may only say what is true of
// the checks this repository runs: e2e/accessibility-matrix.spec.ts and
// e2e/accessibility.spec.ts. If those change, or an entry is added to or taken
// out of a11y-baseline.json, update the copy and its date in the same change.
const KNOWN_GAPS = ['nestedButtons', 'booking'] as const;
const MAILBOX = 'hola@madfam.io';

export default async function AccessibilityPage({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations('accessibility');

  return (
    <main className="min-h-screen py-20">
      <Container>
        <div className="max-w-3xl mx-auto prose prose-gray dark:prose-invert">
          <Heading level={1}>{t('title')}</Heading>
          <p className="text-lg">{t('intro')}</p>
          <p>{t('lastUpdated', { date: t('lastUpdatedDate') })}</p>

          <section className="mt-8">
            <Heading level={2}>{t('sections.goal.title')}</Heading>
            <p>{t('sections.goal.body')}</p>
          </section>

          <section className="mt-8">
            <Heading level={2}>{t('sections.testing.title')}</Heading>
            <p>{t('sections.testing.body')}</p>
            <p>{t('sections.testing.limits')}</p>
          </section>

          <section className="mt-8">
            <Heading level={2}>{t('sections.known.title')}</Heading>
            <ul>
              {KNOWN_GAPS.map(key => (
                <li key={key}>{t(`sections.known.items.${key}`)}</li>
              ))}
            </ul>
          </section>

          <section className="mt-8">
            <Heading level={2}>{t('sections.contact.title')}</Heading>
            <p>
              {t.rich('sections.contact.body', {
                mail: () => <a href={`mailto:${MAILBOX}`}>{MAILBOX}</a>,
                form: chunks => (
                  <Link href={getLocalizedUrl('contact', locale as Locale)}>{chunks}</Link>
                ),
              })}
            </p>
          </section>
        </div>
      </Container>
    </main>
  );
}
