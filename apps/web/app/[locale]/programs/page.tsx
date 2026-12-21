import type { Metadata } from 'next';
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { ProgramCard } from '@/components/corporate/ProgramCard';
import b from '@/components/garden/build.module.css';
import g from '@/components/garden/garden.module.css';
import { PageHead } from '@/components/garden/PageHead';
import { DEFAULT_OG_IMAGE } from '@/lib/seo-urls';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'corporate.programs' });

  return {
    title: t('meta.title'),
    description: t('meta.description'),
    openGraph: {
      title: t('meta.title'),
      description: t('meta.description'),
      type: 'website',
      images: [DEFAULT_OG_IMAGE],
    },
  };
}

export default async function ProgramsPage({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'corporate.programs' });
  const commonT = await getTranslations({ locale, namespace: 'common' });
  const badgesT = await getTranslations({ locale, namespace: 'corporate.badges' });

  // Programs
  const programs = [
    {
      id: 'design-fabrication',
      name: t('designFabrication.name'),
      description: t('designFabrication.description'),
      provider: 'MADFAM',
      badge: badgesT('byMadfam'),
      icon: 'cube',
      timeline: t('designFabrication.timeline'),
      targetMarket: t('designFabrication.targetMarket'),
      deliverables: [
        t('designFabrication.deliverables.0'),
        t('designFabrication.deliverables.1'),
        t('designFabrication.deliverables.2'),
        t('designFabrication.deliverables.3'),
      ],
      investment: t('designFabrication.investment'),
      color: 'green' as const,
    },
    {
      id: 'launch-program',
      name: t('strategyEnablement.name'),
      description: t('strategyEnablement.description'),
      provider: 'MADFAM',
      badge: badgesT('byMadfam'),
      icon: 'cog',
      timeline: t('strategyEnablement.timeline'),
      targetMarket: t('strategyEnablement.targetMarket'),
      deliverables: [
        t('strategyEnablement.deliverables.0'),
        t('strategyEnablement.deliverables.1'),
        t('strategyEnablement.deliverables.2'),
        t('strategyEnablement.deliverables.3'),
      ],
      investment: t('strategyEnablement.investment'),
      color: 'amber' as const,
    },
    {
      id: 'scale-program',
      name: t('platformPilots.name'),
      description: t('platformPilots.description'),
      provider: 'MADFAM',
      badge: badgesT('byMadfam'),
      icon: 'rocket',
      timeline: t('platformPilots.timeline'),
      targetMarket: t('platformPilots.targetMarket'),
      deliverables: [
        t('platformPilots.deliverables.0'),
        t('platformPilots.deliverables.1'),
        t('platformPilots.deliverables.2'),
        t('platformPilots.deliverables.3'),
      ],
      investment: t('platformPilots.investment'),
      color: 'blue' as const,
      platforms: ['Selva', 'Dhanam'],
    },
    {
      id: 'partner-program',
      name: t('strategicPartnerships.name'),
      description: t('strategicPartnerships.description'),
      provider: 'MADFAM',
      badge: badgesT('byMadfam'),
      icon: 'building',
      timeline: t('strategicPartnerships.timeline'),
      targetMarket: t('strategicPartnerships.targetMarket'),
      deliverables: [
        t('strategicPartnerships.deliverables.0'),
        t('strategicPartnerships.deliverables.1'),
        t('strategicPartnerships.deliverables.2'),
        t('strategicPartnerships.deliverables.3'),
      ],
      investment: t('strategicPartnerships.investment'),
      color: 'purple' as const,
    },
  ];

  // The three phases of the journey, in order, each with the program that carries it.
  const journey = [
    { id: 'strategy', program: 'strategyEnablement' },
    { id: 'pilot', program: 'platformPilots' },
    { id: 'scale', program: 'strategicPartnerships' },
  ] as const;

  return (
    <div className={g.page}>
      <PageHead
        ground="forest"
        titleId="programs-title"
        title={t('hero.title')}
        lead={t('hero.subtitle')}
        tile="tile-workshop"
      >
        <div className={g.actions}>
          <Link href={`/${locale}/contact`} className={g.button}>
            {commonT('nav.contact')}
          </Link>
        </div>
      </PageHead>

      {/* The programs. The list has no title of its own: each program's name is a heading of the page. */}
      <section className={g.paper}>
        <div className={g.wrap}>
          <ul role="list" className={`${g.ruledGrid} ${b.list}`}>
            {programs.map(program => (
              <li key={program.id}>
                <ProgramCard program={program} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* The journey: three phases in order, numbered by the list */}
      <section aria-labelledby="programs-journey-heading" className={g.gold}>
        <div className={g.wrap}>
          <header className={g.heading}>
            <h2 id="programs-journey-heading" className={g.title}>
              {t('journey.title')}
            </h2>
          </header>
          <ol role="list" className={`${g.ruled} ${b.journey}`}>
            {journey.map(({ id, program }) => (
              <li key={id}>
                <h3 className={g.subtitle}>{t(`journey.${id}.title`)}</h3>
                <p>{t(`journey.${id}.description`)}</p>
                <p className={b.meta}>
                  <span className={g.label}>{t(`${program}.name`)}</span>
                  <span>{t(`${program}.timeline`)}</span>
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
}
