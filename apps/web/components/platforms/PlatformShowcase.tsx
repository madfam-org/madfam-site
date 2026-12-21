'use client';

import dynamic from 'next/dynamic';
import { useTranslations } from 'next-intl';

import { PlatformComparison } from './PlatformComparison';
import { PlatformCTA } from './PlatformCTA';
import { PlatformEcosystem } from './PlatformEcosystem';
import { PlatformHero } from './PlatformHero';
import { PlatformProblemSolution } from './PlatformProblemSolution';
import { PlatformTechSpecs } from './PlatformTechSpecs';
import c from '@/components/garden/catalogue.module.css';
import g from '@/components/garden/garden.module.css';
import type { Ground } from '@/components/garden/PageHead';
import { getPlatformBySlug, isComingSoon, type Platform } from '@/lib/data/platforms';

// Lazy-load taste components per platform
const TASTE_COMPONENTS: Record<string, ReturnType<typeof dynamic>> = {
  enclii: dynamic(() => import('./tastes/EncliiTaste').then(m => ({ default: m.EncliiTaste })), {
    ssr: false,
  }),
  janua: dynamic(() => import('./tastes/JanuaTaste').then(m => ({ default: m.JanuaTaste })), {
    ssr: false,
  }),
  dhanam: dynamic(() => import('./tastes/DhanamTaste').then(m => ({ default: m.DhanamTaste })), {
    ssr: false,
  }),
  'forge-sight': dynamic(
    () => import('./tastes/ForgeSightTaste').then(m => ({ default: m.ForgeSightTaste })),
    { ssr: false }
  ),
  yantra4d: dynamic(
    () => import('./tastes/Yantra4DTaste').then(m => ({ default: m.Yantra4DTaste })),
    { ssr: false }
  ),
  'cotiza-studio': dynamic(
    () => import('./tastes/CotizaTaste').then(m => ({ default: m.CotizaTaste })),
    { ssr: false }
  ),
  'pravara-mes': dynamic(
    () => import('./tastes/PravaraTaste').then(m => ({ default: m.PravaraTaste })),
    { ssr: false }
  ),
  tezca: dynamic(() => import('./tastes/TezcaTaste').then(m => ({ default: m.TezcaTaste })), {
    ssr: false,
  }),
  avala: dynamic(() => import('./tastes/AvalaTaste').then(m => ({ default: m.AvalaTaste })), {
    ssr: false,
  }),
};

// Map slugs to i18n keys (camelCase)
function getI18nKey(slug: string): string {
  const map: Record<string, string> = {
    'cotiza-studio': 'cotizaStudio',
    'forge-sight': 'forgeSight',
    'pravara-mes': 'pravaraMes',
  };
  return map[slug] || slug;
}

type MiddleSection = 'taste' | 'features' | 'comparison' | 'ecosystem' | 'techSpecs';

interface PlatformShowcaseProps {
  platform: Platform;
  locale: string;
}

/**
 * A platform's page. The head is gold, the challenge and the solution lilac,
 * the way out paper. The sections between them alternate meadow and paper,
 * counting back from the way out, so two neighbours never share a ground
 * whichever optional sections a platform has.
 */
export function PlatformShowcase({ platform, locale }: PlatformShowcaseProps) {
  const t = useTranslations('platforms');
  const key = getI18nKey(platform.slug);
  const comingSoon = isComingSoon(platform);
  const TasteComponent = TASTE_COMPONENTS[platform.slug];

  const showComparison = platform.hasComparison && !comingSoon;
  const showTechSpecs = platform.hasTechSpecs && !comingSoon;
  // The same test PlatformEcosystem makes before it renders anything.
  const showEcosystem = platform.ecosystemConnections.some(connection =>
    Boolean(getPlatformBySlug(connection.slug))
  );

  const middle: MiddleSection[] = [
    ...(TasteComponent ? (['taste'] as const) : []),
    'features',
    ...(showComparison ? (['comparison'] as const) : []),
    ...(showEcosystem ? (['ecosystem'] as const) : []),
    ...(showTechSpecs ? (['techSpecs'] as const) : []),
  ];
  const groundOf = (section: MiddleSection): Ground =>
    (middle.length - 1 - middle.indexOf(section)) % 2 === 0 ? 'meadow' : 'paper';

  return (
    <div className={g.page}>
      {/* 1. Hero */}
      <PlatformHero platform={platform} i18nKey={key} locale={locale} />

      {/* 2. Problem / Solution */}
      <PlatformProblemSolution i18nKey={key} />

      {/* 3. Platform Taste (interactive preview) */}
      {TasteComponent && (
        <section
          data-section="taste"
          className={g[groundOf('taste')]}
          aria-labelledby="taste-heading"
        >
          <div className={g.wrap}>
            <h2 id="taste-heading" className={g.title}>
              {t('shared.sections.taste')}
            </h2>
            <div className={c.taste}>
              <TasteComponent />
            </div>
          </div>
        </section>
      )}

      {/* 4. Key Features */}
      <section
        data-section="features"
        className={g[groundOf('features')]}
        aria-labelledby="features-heading"
      >
        <div className={g.wrap}>
          <h2 id="features-heading" className={`${g.title} ${g.heading}`}>
            {t('shared.sections.features')}
          </h2>
          <ul role="list" className={`${g.ruledGrid} ${c.platforms}`}>
            {Array.from({ length: platform.featureCount }, (_, i) => (
              <li key={i}>
                <p>{t(`${key}.features.${i}`)}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 5. Comparison Table (optional) */}
      {showComparison && (
        <PlatformComparison platform={platform} i18nKey={key} ground={groundOf('comparison')} />
      )}

      {/* 6. Ecosystem Integration */}
      <PlatformEcosystem
        platform={platform}
        i18nKey={key}
        locale={locale}
        ground={groundOf('ecosystem')}
      />

      {/* 7. Technical Specs (optional) */}
      {showTechSpecs && (
        <PlatformTechSpecs i18nKey={key} slug={platform.slug} ground={groundOf('techSpecs')} />
      )}

      {/* 8. Final CTA */}
      <PlatformCTA platform={platform} i18nKey={key} locale={locale} comingSoon={comingSoon} />
    </div>
  );
}
