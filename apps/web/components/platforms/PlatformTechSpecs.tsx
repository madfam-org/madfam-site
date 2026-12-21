'use client';

import { useTranslations } from 'next-intl';
import c from '@/components/garden/catalogue.module.css';
import g from '@/components/garden/garden.module.css';
import type { Ground } from '@/components/garden/PageHead';

interface PlatformTechSpecsProps {
  i18nKey: string;
  /** Registry slug — the licence row is read from the registry, not from copy. */
  slug: string;
  ground?: Ground;
}

const SPEC_ITEMS = ['apis', 'protocols', 'sdks', 'license'] as const;

/** The technical specifications, one disclosure each, between rules. */
export function PlatformTechSpecs({ i18nKey, slug, ground = 'paper' }: PlatformTechSpecsProps) {
  const t = useTranslations('platforms');
  // Licences are registry facts, never marketing copy: they are read from the
  // generated `platformsRegistry` bundle so that a hand-typed licence string
  // cannot reappear in `platforms.json` the way "Proprietary" once did.
  const tRegistry = useTranslations('platformsRegistry');
  const dataLicenseKey = `${slug}.dataLicense`;
  const license = tRegistry.has(dataLicenseKey)
    ? `${tRegistry(`${slug}.license`)} + ${tRegistry(dataLicenseKey)}`
    : tRegistry(`${slug}.license`);

  return (
    <section data-section="tech-specs" className={g[ground]} aria-labelledby="techspecs-heading">
      <div className={g.wrap}>
        <h2 id="techspecs-heading" className={`${g.title} ${g.heading}`}>
          {t('shared.sections.techSpecs')}
        </h2>

        <div className={c.specs}>
          {SPEC_ITEMS.map(item => (
            <details key={item}>
              <summary>
                {item === 'apis'
                  ? 'APIs'
                  : item === 'sdks'
                    ? 'SDKs'
                    : item.charAt(0).toUpperCase() + item.slice(1)}
              </summary>
              <p className={c.specText}>
                {item === 'license' ? license : t(`${i18nKey}.techSpecs.${item}`)}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
