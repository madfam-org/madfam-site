import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { getLocalizedUrl, type Locale } from '@madfam-site/i18n';
import g from '@/components/garden/garden.module.css';
import { PageHead } from '@/components/garden/PageHead';
import { routeMetadata } from '@/lib/page-metadata';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  return routeMetadata(locale, 'accessibility', '/accessibility');
}

// The accessibility statement (ruling MW-9). It may only say what is true of the
// check this repository runs, e2e/accessibility-matrix.spec.ts. If that changes,
// or an entry is added to or taken out of a11y-baseline.json, update the copy
// and its date in the same change.
const KNOWN_GAPS = ['nestedButtons', 'booking'] as const;
const MAILBOX = 'hola@madfam.io';

export default async function AccessibilityPage({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations('accessibility');

  return (
    <div className={g.page}>
      <PageHead
        ground="lilac"
        titleId="accessibility-title"
        title={t('title')}
        lead={t('intro')}
        tile="tile-gate"
      >
        <p>{t('lastUpdated', { date: t('lastUpdatedDate') })}</p>
      </PageHead>

      <section className={g.paper}>
        <div className={g.wrap}>
          <div className={g.prose}>
            <section>
              <h2>{t('sections.goal.title')}</h2>
              <p>{t('sections.goal.body')}</p>
            </section>

            <section>
              <h2>{t('sections.testing.title')}</h2>
              <p>{t('sections.testing.body')}</p>
              <p>{t('sections.testing.limits')}</p>
            </section>

            <section>
              <h2>{t('sections.known.title')}</h2>
              <ul>
                {KNOWN_GAPS.map(key => (
                  <li key={key}>{t(`sections.known.items.${key}`)}</li>
                ))}
              </ul>
            </section>

            <section>
              <h2>{t('sections.contact.title')}</h2>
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
        </div>
      </section>
    </div>
  );
}
