import type { Metadata } from 'next';
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import g from '@/components/garden/garden.module.css';
import { PageHead } from '@/components/garden/PageHead';
import { DEFAULT_OG_IMAGE } from '@/lib/seo-urls';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({
    locale,
    namespace: 'corporate.solutions.colabs',
  });

  return {
    title: `MADFAM Co-Labs - ${t('tagline')} | MADFAM`,
    description: t('description'),
    openGraph: {
      title: `MADFAM Co-Labs - ${t('tagline')}`,
      description: t('description'),
      type: 'website',
      images: [DEFAULT_OG_IMAGE],
    },
  };
}

// Copy deck §5.5 (ruling R14): Co-Labs is a program, not a company. The page
// used to name a third-party partner and list programs marked "Activo"; none
// of that is confirmed (default K3), so it is gone. What remains is what the
// program is and how to start a conversation about it.
export default async function ColabsPage({ params }: Props) {
  const { locale } = await params;

  const t = await getTranslations({ locale, namespace: 'corporate.solutions' });
  const p = await getTranslations({ locale, namespace: 'corporate.solutions.colabs.page' });

  // The whole page is its head: the program's name, who runs it, its line, what
  // it is, the way to start a conversation and the way back to every solution.
  return (
    <div className={g.page}>
      <PageHead ground="forest" titleId="colabs-title" title="MADFAM Co-Labs" tile="tile-desk">
        <p>{p('badge')}</p>
        <h2 className={g.subtitle}>{p('title')}</h2>
        <p className={g.lead}>{t('colabs.description')}</p>
        <div className={g.actions}>
          <Link href={`/${locale}/contact`} className={g.button}>
            {p('cta')} →
          </Link>
          <Link href={`/${locale}/solutions`} className={g.textLink}>
            {t('viewAll')}
          </Link>
        </div>
      </PageHead>
    </div>
  );
}
