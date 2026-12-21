import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { LifecycleBadge } from './LifecycleBadge';
import s from '@/components/garden/ecosystem.module.css';
import g from '@/components/garden/garden.module.css';
import { PLATFORMS, hasFreeTier, isComingSoon } from '@/lib/data/platforms';

interface PlatformGridProps {
  /** Optional heading override — defaults to the `ecosystem.platformGrid.title` translation */
  title?: string;
  /** The heading's id, for the section that this list labels. */
  titleId?: string;
}

/**
 * Every platform of the catalogue in the registry's order, then the Maker
 * Node, as a list with rules. Each item carries its lifecycle status (ruling
 * R59), read from the registry and never typed. A server component.
 */
export function PlatformGrid({ title, titleId = 'platform-grid-heading' }: PlatformGridProps = {}) {
  const t = useTranslations('ecosystem.platformGrid');
  const tMaker = useTranslations('ecosystem.makerNode');
  // Access labels use the same registry-backed wording as /platforms (finding
  // M1-004 / C-010): a "free tier" label only where the registry lists a `free`
  // tier, otherwise a plain self-serve label. No hard-coded "Free + Pro".
  const tPlatforms = useTranslations('platforms');
  const locale = useLocale();

  const heading = title ?? t('title');

  return (
    <div>
      <header className={g.heading}>
        <h2 id={titleId} className={g.title}>
          {heading}
        </h2>
      </header>

      <ul role="list" className={`${g.ruledGrid} ${s.platforms}`}>
        {PLATFORMS.map(platform => {
          const comingSoon = isComingSoon(platform);
          const href = platform.hasDetailPage
            ? `/${locale}/platforms/${platform.slug}`
            : platform.externalUrl || `/${locale}/products`;
          const access =
            platform.track === 'self-serve'
              ? tPlatforms(
                  hasFreeTier(platform.slug) ? 'shared.freeTier' : 'shared.badges.selfServe'
                )
              : platform.track === 'platform'
                ? t('platformAccess')
                : t('ecosystemAccess');

          return (
            <li key={platform.name}>
              <h3 className={g.subtitle}>
                {comingSoon ? (
                  platform.name
                ) : (
                  <Link href={href} className={g.nameLink}>
                    {platform.name}
                  </Link>
                )}
              </h3>
              <LifecycleBadge lifecycle={platform.lifecycle} />
              <p>{platform.category}</p>
              <p className={g.label}>{access}</p>
              {comingSoon && <p>{t('includedOnLaunch')}</p>}
            </li>
          );
        })}

        {/* The Maker Node */}
        <li>
          <h3 className={g.subtitle}>{tMaker('title')}</h3>
          <p>{tMaker('badge')}</p>
          <p className={g.label}>{tMaker('discount')}</p>
        </li>
      </ul>
    </div>
  );
}
