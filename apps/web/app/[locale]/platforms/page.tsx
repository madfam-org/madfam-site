import { Metadata } from 'next';
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { getLocalizedUrl, type Locale } from '@madfam-site/i18n';
import { LifecycleBadge } from '@/components/ecosystem/LifecycleBadge';
import c from '@/components/garden/catalogue.module.css';
import g from '@/components/garden/garden.module.css';
import { PageHead } from '@/components/garden/PageHead';
import { PLATFORMS, LAYERS, isComingSoon, hasFreeTier } from '@/lib/data/platforms';
import { DEFAULT_OG_IMAGE } from '@/lib/seo-urls';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'platforms.index' });

  return {
    title: t('meta.title') || 'Platforms | MADFAM',
    description: t('meta.description') || 'Open platforms for creators, makers, and entrepreneurs.',
    openGraph: {
      title: t('meta.title') || 'Platforms | MADFAM',
      description:
        t('meta.description') || 'Open platforms for creators, makers, and entrepreneurs.',
      type: 'website',
      images: [DEFAULT_OG_IMAGE],
    },
  };
}

export default async function PlatformsPage({ params }: Props) {
  const { locale } = await params;
  const validLocale = locale as Locale;
  const t = await getTranslations({ locale, namespace: 'platforms.index' });
  const platformsT = await getTranslations({ locale, namespace: 'platforms' });

  function slugToKey(slug: string): string {
    const map: Record<string, string> = {
      'cotiza-studio': 'cotizaStudio',
      'forge-sight': 'forgeSight',
      'pravara-mes': 'pravaraMes',
    };
    return map[slug] || slug;
  }

  const productionPlatforms = PLATFORMS.filter(p => !isComingSoon(p));
  const comingSoonPlatforms = PLATFORMS.filter(p => isComingSoon(p));

  // One section per layer, then the platforms still to come. Neighbouring
  // sections never share a ground, and the last one before the way out (paper)
  // is meadow, so the grounds alternate counting back from the end.
  const layers = LAYERS.map(layer => ({
    layer,
    platforms: productionPlatforms.filter(p => p.layer === layer.key),
  })).filter(group => group.platforms.length > 0);
  const groupCount = layers.length + (comingSoonPlatforms.length > 0 ? 1 : 0);
  const groundOf = (index: number) => ((groupCount - 1 - index) % 2 === 0 ? g.meadow : g.paper);

  return (
    <div className={g.page}>
      <PageHead
        ground="gold"
        titleId="platforms-title"
        title={t('heroTitle')}
        lead={t('heroSubtitle')}
        tile="tile-tower"
      >
        <ul role="list" className={g.labels}>
          {LAYERS.map(layer => (
            <li key={layer.key}>{platformsT(`shared.layers.${layer.key}`)}</li>
          ))}
        </ul>
      </PageHead>

      {/* Platforms by layer */}
      {layers.map(({ layer, platforms }, index) => (
        <section
          key={layer.key}
          aria-labelledby={`platforms-${layer.key}-title`}
          className={groundOf(index)}
        >
          <div className={g.wrap}>
            <h2 id={`platforms-${layer.key}-title`} className={`${g.title} ${g.heading}`}>
              {platformsT(`shared.layers.${layer.key}`)}
            </h2>
            <ul role="list" className={`${g.ruledGrid} ${c.platforms}`}>
              {platforms.map(platform => {
                const key = slugToKey(platform.slug);
                return (
                  <li key={platform.slug}>
                    <h3 className={g.subtitle}>
                      <Link
                        href={
                          platform.hasDetailPage
                            ? `/${locale}/platforms/${platform.slug}`
                            : platform.externalUrl || getLocalizedUrl('products', validLocale)
                        }
                        className={g.nameLink}
                      >
                        {platform.name}
                      </Link>
                    </h3>
                    <p>{platformsT('shared.byMadfam')}</p>
                    <p>{platformsT(`${key}.tagline`)}</p>
                    <div className={c.facts}>
                      <span className={g.label}>
                        {platform.track === 'self-serve'
                          ? platformsT(
                              hasFreeTier(platform.slug)
                                ? 'shared.freeTier'
                                : 'shared.badges.selfServe'
                            )
                          : platformsT(`shared.access.${platform.track}`)}
                      </span>
                      <LifecycleBadge lifecycle={platform.lifecycle} />
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      ))}

      {/* Coming soon */}
      {comingSoonPlatforms.length > 0 && (
        <section aria-labelledby="platforms-incubating-title" className={groundOf(layers.length)}>
          <div className={g.wrap}>
            <h2 id="platforms-incubating-title" className={`${g.title} ${g.heading}`}>
              {platformsT('shared.lifecycle.incubating')}
            </h2>
            <ul role="list" className={`${g.ruledGrid} ${c.platforms}`}>
              {comingSoonPlatforms.map(platform => {
                const key = slugToKey(platform.slug);
                return (
                  <li key={platform.slug}>
                    <h3 className={g.subtitle}>{platform.name}</h3>
                    <p>{platformsT('shared.byMadfam')}</p>
                    <p>{platformsT(`${key}.tagline`)}</p>
                    <div className={c.facts}>
                      <LifecycleBadge lifecycle={platform.lifecycle} />
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      )}

      {/* The way out */}
      <section aria-labelledby="platforms-final-title" className={g.paper}>
        <div className={g.wrap}>
          <h2 id="platforms-final-title" className={g.title}>
            {t('ctaTitle')}
          </h2>
          <p className={g.intro}>{t('ctaSubtitle')}</p>
          <Link
            href={getLocalizedUrl('ecosystem', validLocale)}
            className={`${g.button} ${g.after}`}
          >
            {t('ctaButton')}
          </Link>
        </div>
      </section>
    </div>
  );
}
