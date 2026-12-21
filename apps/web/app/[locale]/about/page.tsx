import { getLocalizedUrl, type Locale } from '@madfam-site/i18n';
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import g from '@/components/garden/garden.module.css';
import { PageHead } from '@/components/garden/PageHead';
import { getPlatformBySlug } from '@/lib/data/platforms';
import { routeMetadata } from '@/lib/page-metadata';

// The /about server render failed in production (finding C-022): the team grid
// passed an `onError` handler to next/image from this Server Component, which
// React refuses to serialise, so every render ended in an error digest and an
// empty page. The grid also showed four people with invented bios and photos
// that do not exist. Per the signed-off copy deck (§6.5: real profiles only,
// with consent) the grid is replaced by the team paragraph, and the timeline
// goes too: its founding year contradicts the entity record (ruling R37,
// foundedYear: null) and none of its dates were sourced.

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return routeMetadata(locale, 'about', '/about');
}

// Copy deck §6.2 to §6.4 (rulings R60 and MW-3): the story, the polyglot house
// and the values, with no mission or vision statement. The strings have a
// message bundle of their own, `company`, so they can move to the registry
// without touching this page.

/** The deck's four name examples. The names themselves come from the registry. */
const NAME_EXAMPLES = [
  { key: 'dhanam', slug: 'dhanam' },
  { key: 'tezca', slug: 'tezca' },
  { key: 'janua', slug: 'janua' },
  { key: 'cotiza', slug: 'cotiza-studio' },
] as const;

const VALUES = ['giveBack', 'truth', 'open', 'madeInMexico'] as const;

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations('about');
  const companyT = await getTranslations('company');
  const currentLocale = locale as Locale;

  return (
    <div className={g.page}>
      <PageHead
        ground="lilac"
        titleId="about-title"
        title={t('title')}
        lead={t('subtitle')}
        tile="tile-kiosk"
      >
        <div className={g.actions}>
          <Link href={getLocalizedUrl('platforms', currentLocale)} className={g.button}>
            {t('cta.seeWork')}
          </Link>
          <Link href={getLocalizedUrl('careers', currentLocale)} className={g.textLink}>
            {t('cta.joinTeam')}
          </Link>
        </div>
      </PageHead>

      {/* Story — deck §6.2 */}
      <section aria-labelledby="about-story-heading" className={g.paper}>
        <div className={g.wrap}>
          <h2 id="about-story-heading" className={g.title}>
            {companyT('story.title')}
          </h2>
          <p className={g.intro}>{companyT('story.body')}</p>
        </div>
      </section>

      {/* A polyglot house — deck §6.3 */}
      <section aria-labelledby="about-house-heading" className={g.sky}>
        <div className={`${g.wrap} ${g.split}`}>
          <div>
            <h2 id="about-house-heading" className={g.title}>
              {companyT('house.title')}
            </h2>
            <p className={g.intro}>{companyT('house.body')}</p>
          </div>
          <dl className={g.ruled}>
            {NAME_EXAMPLES.map(({ key, slug }) => (
              <div key={key}>
                <dt className={g.subtitle}>{getPlatformBySlug(slug)?.name}</dt>
                <dd>{companyT(`house.glossary.${key}`)}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Values — deck §6.4 */}
      <section aria-labelledby="about-values-heading" className={g.paper}>
        <div className={g.wrap}>
          <header className={g.heading}>
            <h2 id="about-values-heading" className={g.title}>
              {companyT('values.title')}
            </h2>
          </header>
          <ul role="list" className={g.items}>
            {VALUES.map(key => (
              <li key={key}>
                <h3 className={g.subtitle}>{companyT(`values.items.${key}.title`)}</h3>
                <p>{companyT(`values.items.${key}.body`)}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Team */}
      <section aria-labelledby="about-team-heading" className={g.meadow}>
        <div className={g.wrap}>
          <h2 id="about-team-heading" className={g.title}>
            {t('team.title')}
          </h2>
          <p className={g.intro}>{t('team.subtitle')}</p>
          <Link
            href={getLocalizedUrl('careers', currentLocale)}
            className={`${g.arrowLink} ${g.after}`}
          >
            {t('cta.joinTeam')}
          </Link>
        </div>
      </section>

      {/* The way out */}
      <section aria-labelledby="about-final-heading" className={g.gold}>
        <div className={g.wrap}>
          <header className={g.heading}>
            <h2 id="about-final-heading" className={g.title}>
              {t('cta.title')}
            </h2>
          </header>
          <ul role="list" className={g.ways}>
            <li>
              <Link href={getLocalizedUrl('contact', currentLocale)}>{t('cta.scheduleCall')}</Link>
            </li>
            <li>
              <Link href={getLocalizedUrl('careers', currentLocale)}>
                {t('cta.viewOpportunities')}
              </Link>
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
}
