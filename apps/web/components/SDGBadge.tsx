import Link from 'next/link';
import { useLocale } from 'next-intl';
import g from '@/components/garden/garden.module.css';
import s from '@/components/garden/impact.module.css';

interface SDGBadgeProps {
  sdgs: string[];
  compact?: boolean;
  linkToImpact?: boolean;
}

/**
 * The Sustainable Development Goals a piece of work serves, as labels in the
 * ground's text colour: each goal is named by its number, and by its name where
 * there is room. Nothing is said by colour.
 */
export function SDGBadge({ sdgs, compact = false, linkToImpact = true }: SDGBadgeProps) {
  const locale = useLocale();

  const getSDGNumber = (sdg: string): string => {
    const match = sdg.match(/\d+/);
    return match ? match[0] : '';
  };

  const impactUrl = `/${locale}/impact`;

  const badges = (
    <ul role="list" className={`${g.labels} ${s.goals}`}>
      {sdgs.slice(0, compact ? 3 : sdgs.length).map(sdg => {
        const sdgNumber = getSDGNumber(sdg);
        return (
          <li key={sdg} title={sdg}>
            {locale === 'en' ? 'SDG' : 'ODS'} {sdgNumber}
            {!compact && (
              <span className="hidden lg:inline">
                {' '}
                {sdg
                  .replace(/SDG\d+\s*|ODS\d+\s*/, '')
                  .split(' ')
                  .slice(0, 2)
                  .join(' ')}
              </span>
            )}
          </li>
        );
      })}
      {compact && sdgs.length > 3 && <li>+{sdgs.length - 3}</li>}
    </ul>
  );

  if (linkToImpact) {
    return (
      <Link href={impactUrl} className={s.goalsLink}>
        {badges}
        <span className={s.goalsLinkText}>
          {locale === 'en' ? 'View impact →' : locale === 'es' ? 'Ver impacto →' : 'Ver impacto →'}
        </span>
      </Link>
    );
  }

  return badges;
}

// Minimal inline badge for use in cards: how many goals, as a link to the impact page.
export function SDGInlineBadge({ count }: { count: number }) {
  const locale = useLocale();
  const label = locale === 'en' ? 'SDGs' : 'ODS';

  return (
    <Link href={`/${locale}/impact`} className={g.textLink}>
      {count} {label}
    </Link>
  );
}
