import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import b from '@/components/garden/build.module.css';
import g from '@/components/garden/garden.module.css';

interface ProgramCardProps {
  program: {
    id: string;
    name: string;
    description: string;
    provider: string;
    badge: string;
    /** Accepted and no longer drawn: the garden block shows no per-item icon. */
    icon: string;
    timeline: string;
    targetMarket: string;
    deliverables: string[];
    investment: string;
    /** Accepted and no longer drawn: the garden block has no per-item accent colour. */
    color: 'green' | 'amber' | 'blue' | 'purple';
    platforms?: string[];
  };
}

/**
 * One program as an item of a list with rules: its name, who delivers it, its
 * schedule, its main deliverables and one link. The list around it draws the rule.
 */
export function ProgramCard({ program }: ProgramCardProps) {
  const locale = useLocale();
  const t = useTranslations();

  return (
    <div className={b.item}>
      <h2 className={g.subtitle}>{program.name}</h2>
      <p>{program.badge}</p>
      <p>{program.description}</p>

      <div className={b.part}>
        <h3 className={b.partTitle}>{t('corporate.programs.scheduleMarket')}</h3>
        <p>
          <span className={b.term}>{t('corporate.programs.duration')}</span> {program.timeline}
        </p>
        <p>
          <span className={b.term}>{t('corporate.programs.idealFor')}</span> {program.targetMarket}
        </p>
        <p>
          <span className={b.term}>{t('corporate.programs.investment')}</span> {program.investment}
        </p>
      </div>

      <div className={b.part}>
        <h3 className={b.partTitle}>{t('corporate.programs.mainDeliverables')}</h3>
        <ul className={b.features}>
          {program.deliverables.slice(0, 3).map((deliverable, index) => (
            <li key={index}>{deliverable}</li>
          ))}
          {program.deliverables.length > 3 && (
            <li>
              {t('corporate.programs.moreDeliverables', { n: program.deliverables.length - 3 })}
            </li>
          )}
        </ul>
      </div>

      {/* Platforms (for Platform Pilots) */}
      {program.platforms && (
        <div className={b.part}>
          <h3 className={b.partTitle}>{t('corporate.programs.includedPlatforms')}</h3>
          <ul role="list" className={g.labels}>
            {program.platforms.map(platform => (
              <li key={platform}>{platform}</li>
            ))}
          </ul>
        </div>
      )}

      <p>
        {t('corporate.programs.deliveredBy')} <span className={b.term}>{program.provider}</span>
      </p>

      <Link href={`/${locale}/contact`} className={g.arrowLink}>
        {t('corporate.programs.requestInfo')}
      </Link>
    </div>
  );
}
