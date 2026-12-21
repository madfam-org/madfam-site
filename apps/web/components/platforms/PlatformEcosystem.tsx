'use client';

import Link from 'next/link';
import { useTranslations } from 'next-intl';
import c from '@/components/garden/catalogue.module.css';
import g from '@/components/garden/garden.module.css';
import type { Ground } from '@/components/garden/PageHead';
import { getPlatformBySlug, type Platform } from '@/lib/data/platforms';

interface PlatformEcosystemProps {
  platform: Platform;
  i18nKey: string;
  locale: string;
  ground?: Ground;
}

/** The platforms this one works with, as a list with rules: each name links to its page. */
export function PlatformEcosystem({
  platform,
  i18nKey,
  locale,
  ground = 'meadow',
}: PlatformEcosystemProps) {
  const t = useTranslations('platforms');

  const connections = platform.ecosystemConnections
    .map(connection => {
      const connected = getPlatformBySlug(connection.slug);
      if (!connected) return null;
      return { connection, connected };
    })
    .filter(Boolean) as {
    connection: Platform['ecosystemConnections'][number];
    connected: Platform;
  }[];

  if (connections.length === 0) return null;

  return (
    <section data-section="ecosystem" className={g[ground]} aria-labelledby="ecosystem-heading">
      <div className={g.wrap}>
        <header className={g.heading}>
          <h2 id="ecosystem-heading" className={g.title}>
            {t('shared.sections.ecosystem')}
          </h2>
          <p className={g.intro}>{t(`${i18nKey}.valueProp`)}</p>
        </header>

        <ul role="list" className={`${g.ruledGrid} ${c.platforms}`}>
          {connections.map(({ connection, connected }) => (
            <li key={connected.slug}>
              <h3 className={g.subtitle}>
                <Link href={`/${locale}/platforms/${connected.slug}`} className={g.nameLink}>
                  {connected.name}
                </Link>
              </h3>
              <p>{t(connection.relationKey)}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
