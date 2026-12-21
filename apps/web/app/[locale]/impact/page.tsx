import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import g from '@/components/garden/garden.module.css';
import s from '@/components/garden/impact.module.css';
import { PageHead } from '@/components/garden/PageHead';
import { DEFAULT_OG_IMAGE } from '@/lib/seo-urls';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'impact' });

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

interface SDGMapping {
  product: string;
  summary: string;
  sdgs: string[];
}

const PILLARS = ['circularity', 'traceability', 'ethicalData', 'latamTalent'] as const;

/**
 * The impact page as a garden block: the goals each piece of work serves, the
 * pillars, and the way out. A goal is named by its number and its name, in the
 * ground's text colour; nothing is said by colour.
 */
export default async function ImpactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations('impact');
  const corporateT = await getTranslations('corporate');

  // SDG mappings with translations
  const sdgMappings: SDGMapping[] = [
    {
      product: 'Dhanam',
      summary: t('sdgMap.dhanam.summary'),
      sdgs: t.raw('sdgMap.dhanam.sdgs') as string[],
    },
    {
      product: 'Cotiza',
      summary: t('sdgMap.cotizaStudio.summary'),
      sdgs: t.raw('sdgMap.cotizaStudio.sdgs') as string[],
    },
    {
      product: 'Forgesight',
      summary: t('sdgMap.forgeSight.summary'),
      sdgs: t.raw('sdgMap.forgeSight.sdgs') as string[],
    },
    {
      product: t('sdgMap.platforms.name'),
      summary: t('sdgMap.platforms.summary'),
      sdgs: t.raw('sdgMap.platforms.sdgs') as string[],
    },
    {
      product: t('sdgMap.manufacturing.name'),
      summary: t('sdgMap.manufacturing.summary'),
      sdgs: t.raw('sdgMap.manufacturing.sdgs') as string[],
    },
    {
      product: t('sdgMap.programs.name'),
      summary: t('sdgMap.programs.summary'),
      sdgs: t.raw('sdgMap.programs.sdgs') as string[],
    },
  ];

  const getSDGNumber = (sdg: string): string => {
    const match = sdg.match(/\d+/);
    return match ? match[0] : '';
  };

  return (
    <div className={g.page}>
      {/* Head */}
      <PageHead
        ground="meadow"
        titleId="impact-title"
        title={t('hero.title')}
        lead={corporateT('purpose')}
        tile="tile-plaza"
      >
        <p className={g.status}>{t('hero.badge')}</p>
      </PageHead>

      {/* SDG alignment */}
      <section aria-labelledby="impact-sdg-heading" className={g.paper}>
        <div className={g.wrap}>
          <header className={g.heading}>
            <h2 id="impact-sdg-heading" className={g.title}>
              {t('sdgAlignment.title')}
            </h2>
            <p className={g.intro}>{t('sdgAlignment.description')}</p>
          </header>

          <ul role="list" className={`${g.ruledGrid} ${s.mappings}`}>
            {sdgMappings.map(mapping => (
              <li key={mapping.product}>
                <h3 className={g.subtitle}>{mapping.product}</h3>
                <p>{mapping.summary}</p>
                <ul role="list" className={`${g.labels} ${s.goals}`}>
                  {mapping.sdgs.map(sdg => (
                    <li key={sdg}>
                      {getSDGNumber(sdg)} {sdg.replace(/SDG\d+\s*|ODS\d+\s*/, '')}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>

          {/* Disclaimer */}
          <p className={g.note}>{t('sdgAlignment.disclaimer')}</p>
        </div>
      </section>

      {/* Pillars */}
      <section aria-labelledby="impact-pillars-heading" className={g.lilac}>
        <div className={g.wrap}>
          <header className={g.heading}>
            <h2 id="impact-pillars-heading" className={g.title}>
              {t('pillars.title')}
            </h2>
            <p className={g.intro}>{t('pillars.description')}</p>
          </header>
          <ul role="list" className={g.items}>
            {PILLARS.map(pillar => (
              <li key={pillar}>
                <h3 className={g.subtitle}>{corporateT(`pillars.${pillar}.title`)}</h3>
                <p>{corporateT(`pillars.${pillar}.body`)}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* The way out */}
      <section aria-labelledby="impact-final-heading" className={g.gold}>
        <div className={g.wrap}>
          <header className={g.heading}>
            <h2 id="impact-final-heading" className={g.title}>
              {t('cta.title')}
            </h2>
            <p className={g.intro}>{t('cta.subtitle')}</p>
          </header>
          <ul role="list" className={g.ways}>
            <li>
              <Link href={`/${locale}/contact`}>{t('cta.contact')}</Link>
            </li>
            <li>
              <Link href={`/${locale}/programs`}>{t('cta.programs')}</Link>
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
}
