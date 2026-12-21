import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import g from '@/components/garden/garden.module.css';
import { PageHead } from '@/components/garden/PageHead';
import { routeMetadata } from '@/lib/page-metadata';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return routeMetadata(locale, 'careers', '/careers');
}

// Copy deck §8 (ruling R14). The page used to list four vacancies and a
// benefits package that did not exist (finding M1-002 / L1-021). With no open
// role confirmed (default K1), it renders the deck's empty state. Roles are
// never hard-coded in copy (deck §8.3); when real ones exist they come from a
// data source, not from this file. The CTA goes to the contact form until a
// careers mailbox is provisioned.
const HOW_WE_WORK = ['realProducts', 'ecosystem', 'openByDefault', 'mexico'] as const;

export default async function CareersPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations('careers');

  return (
    <div className={g.page}>
      {/* Hero — deck §8.1 */}
      <PageHead
        ground="lilac"
        titleId="careers-title"
        title={t('title')}
        lead={t('subtitle')}
        tile="tile-desk"
      />

      {/* How we work — deck §8.2 */}
      <section aria-labelledby="careers-work-heading" className={g.paper}>
        <div className={g.wrap}>
          <header className={g.heading}>
            <h2 id="careers-work-heading" className={g.title}>
              {t('howWeWork.title')}
            </h2>
          </header>
          <ul role="list" className={g.items}>
            {HOW_WE_WORK.map(key => (
              <li key={key}>
                <h3 className={g.subtitle}>{t(`howWeWork.items.${key}.title`)}</h3>
                <p>{t(`howWeWork.items.${key}.description`)}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Open roles — deck §8.3, empty state */}
      <section aria-labelledby="careers-positions-heading" className={g.gold}>
        <div className={g.wrap}>
          <h2 id="careers-positions-heading" className={g.title}>
            {t('positions.title')}
          </h2>
          <p className={g.intro}>{t('positions.empty')}</p>
          {/* On gold the way out is a link: the button is the same gold as the ground. */}
          <ul role="list" className={`${g.ways} ${g.after}`}>
            <li>
              <Link href={`/${locale}/contact`}>{t('positions.cta')}</Link>
            </li>
          </ul>
          <p>{t('positions.microcopy')}</p>
        </div>
      </section>
    </div>
  );
}
