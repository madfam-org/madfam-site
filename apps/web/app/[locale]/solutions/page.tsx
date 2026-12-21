import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { SolutionCard } from '@/components/corporate/SolutionCard';
import b from '@/components/garden/build.module.css';
import g from '@/components/garden/garden.module.css';
import { PageHead } from '@/components/garden/PageHead';
import { DEFAULT_OG_IMAGE } from '@/lib/seo-urls';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'corporate.solutions' });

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

export default async function SolutionsPage({ params }: Props) {
  const { locale } = await params;

  const t = await getTranslations({ locale, namespace: 'corporate.solutions' });

  const solutions = [
    {
      id: 'maker-node',
      name: 'Primavera Maker Node',
      tagline: t('makerNode.tagline'),
      description: t('makerNode.description'),
      badge: 'by MADFAM',
      accent: 'green' as const,
      capabilities: [
        t('makerNode.capabilities.0'),
        t('makerNode.capabilities.1'),
        t('makerNode.capabilities.2'),
        t('makerNode.capabilities.3'),
      ],
      products: [
        { name: 'Yantra4D', url: 'https://4d.madfam.io' },
        { name: 'Cotiza', url: 'https://cotiza.studio' },
        { name: 'Pravara MES', url: 'https://mes.madfam.io' },
      ],
      internalUrl: '/solutions/maker-node',
    },
    {
      id: 'colabs',
      name: 'MADFAM Co-Labs',
      tagline: t('colabs.tagline'),
      description: t('colabs.description'),
      badge: 'by MADFAM',
      accent: 'blue' as const,
      // No capability or program list: none is confirmed active (default K3).
      capabilities: [],
      products: [],
      internalUrl: '/solutions/colabs',
    },
  ];

  return (
    <div className={g.page}>
      {/* The word that used to stand under the title as a badge hangs on the tile as its sign. */}
      <PageHead
        ground="forest"
        titleId="solutions-title"
        title={t('hero.title')}
        lead={t('hero.subtitle')}
        tile="step-design"
        tileSign={t('hero.badge')}
      />

      {/* The solutions. The list has no title of its own: each solution's name is a heading of the page. */}
      <section className={g.paper}>
        <div className={g.wrap}>
          <ul role="list" className={`${g.ruledGrid} ${b.list}`}>
            {solutions.map(solution => (
              <li key={solution.id}>
                <SolutionCard solution={solution} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* How the company, its solutions and its products relate */}
      <section aria-labelledby="solutions-structure-heading" className={g.gold}>
        <div className={g.wrap}>
          <h2 id="solutions-structure-heading" className={g.title}>
            {t('structure.title')}
          </h2>
          <p className={b.chain}>
            <strong>MADFAM</strong>
            <span>→</span>
            <span>{t('structure.solutionsLabel')}</span>
            <span>→</span>
            <span>{t('structure.productsLabel')}</span>
          </p>
          <p className={g.intro}>{t('structure.description')}</p>
        </div>
      </section>
    </div>
  );
}
