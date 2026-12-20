import { getLocalizedUrl, type Locale } from '@madfam-site/i18n';
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { Container, Heading, Button } from '@/components/ui';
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
    <main className="min-h-screen">
      {/* Hero Section */}
      <section className="relative pt-20 pb-16 bg-gradient-to-br from-obsidian to-obsidian/90 text-white overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 right-20 w-96 h-96 bg-lavender rounded-full filter blur-3xl animate-float" />
          <div className="absolute bottom-10 left-10 w-72 h-72 bg-sun rounded-full filter blur-3xl animate-float animation-delay-400" />
        </div>

        <Container className="relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <Heading level={1} className="text-white mb-6 animate-fade-up">
              {t('title').split('MADFAM')[0]}
              <span className="gradient-text to-sun">MADFAM</span>
              {t('title').split('MADFAM')[1]}
            </Heading>
            <p className="text-xl text-white/90 mb-8 animate-fade-up animation-delay-200">
              {t('subtitle')}
            </p>
            <div className="flex flex-wrap gap-4 justify-center animate-fade-up animation-delay-400">
              <Link href={getLocalizedUrl('platforms', currentLocale)}>
                <Button variant="secondary" size="lg">
                  {t('cta.seeWork')}
                </Button>
              </Link>
              <Link href={getLocalizedUrl('careers', currentLocale)}>
                <Button
                  variant="outline"
                  size="lg"
                  className="bg-obsidian border-white text-white hover:bg-white hover:text-obsidian"
                >
                  {t('cta.joinTeam')}
                </Button>
              </Link>
            </div>
          </div>
        </Container>
      </section>

      {/* Story — deck §6.2 */}
      <section className="section" aria-labelledby="about-story-heading">
        <Container>
          <div className="max-w-3xl mx-auto">
            <h2
              id="about-story-heading"
              className="text-3xl md:text-4xl font-bold tracking-tight text-balance mb-6"
            >
              {companyT('story.title')}
            </h2>
            <p className="text-lg md:text-xl leading-relaxed text-obsidian/80 dark:text-pearl/80">
              {companyT('story.body')}
            </p>
          </div>
        </Container>
      </section>

      {/* A polyglot house — deck §6.3 */}
      <section
        className="section bg-gray-100 dark:bg-white/5"
        aria-labelledby="about-house-heading"
      >
        <Container>
          <div className="max-w-5xl mx-auto grid gap-10 md:grid-cols-2 md:gap-16">
            <div>
              <h2
                id="about-house-heading"
                className="text-3xl md:text-4xl font-bold tracking-tight text-balance mb-6"
              >
                {companyT('house.title')}
              </h2>
              <p className="text-lg leading-relaxed text-obsidian/80 dark:text-pearl/80">
                {companyT('house.body')}
              </p>
            </div>
            <dl className="self-center divide-y divide-gray-300 border-y border-gray-300 dark:divide-white/15 dark:border-white/15">
              {NAME_EXAMPLES.map(({ key, slug }) => (
                <div key={key} className="flex flex-wrap items-baseline gap-x-4 gap-y-1 py-4">
                  <dt className="w-28 text-xl font-semibold">{getPlatformBySlug(slug)?.name}</dt>
                  <dd className="text-obsidian/80 dark:text-pearl/80">
                    {companyT(`house.glossary.${key}`)}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </Container>
      </section>

      {/* Values — deck §6.4 */}
      <section className="section" aria-labelledby="about-values-heading">
        <Container>
          <div className="max-w-5xl mx-auto">
            <h2
              id="about-values-heading"
              className="text-3xl md:text-4xl font-bold tracking-tight text-balance mb-10"
            >
              {companyT('values.title')}
            </h2>
            <ul className="grid gap-x-16 gap-y-10 md:grid-cols-2">
              {VALUES.map(key => (
                <li key={key}>
                  <h3 className="text-xl font-semibold mb-2">
                    {companyT(`values.items.${key}.title`)}
                  </h3>
                  <p className="text-lg leading-relaxed text-obsidian/80 dark:text-pearl/80">
                    {companyT(`values.items.${key}.body`)}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      {/* Team */}
      <section className="section">
        <Container>
          <div className="text-center max-w-3xl mx-auto">
            <Heading level={2} className="mb-4">
              {t('team.title')}
            </Heading>
            <p className="text-lg text-obsidian/70 mb-8 dark:text-pearl/70">{t('team.subtitle')}</p>
            <Link href={getLocalizedUrl('careers', currentLocale)}>
              <Button variant="outline" size="lg">
                {t('cta.joinTeam')}
              </Button>
            </Link>
          </div>
        </Container>
      </section>

      {/* CTA Section */}
      <section className="section">
        <Container>
          <div className="bg-gradient-to-br from-lavender to-(--logo-purple) rounded-3xl p-12 text-center text-white">
            <Heading level={2} className="text-white mb-8">
              {t('cta.title')}
            </Heading>
            <div className="flex flex-wrap gap-4 justify-center">
              <Link href={getLocalizedUrl('contact', currentLocale)}>
                <Button variant="secondary" size="lg">
                  {t('cta.scheduleCall')}
                </Button>
              </Link>
              <Link href={getLocalizedUrl('careers', currentLocale)}>
                <Button
                  variant="outline"
                  size="lg"
                  className="border-white text-white hover:bg-white hover:text-(--logo-purple)"
                >
                  {t('cta.viewOpportunities')}
                </Button>
              </Link>
            </div>
          </div>
        </Container>
      </section>
    </main>
  );
}
