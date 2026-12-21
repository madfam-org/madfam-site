import { Metadata } from 'next';
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { getLocalizedUrl, type Locale } from '@madfam-site/i18n';
import { ProductCard } from '@/components/corporate/ProductCard';
import c from '@/components/garden/catalogue.module.css';
import g from '@/components/garden/garden.module.css';
import { PageHead } from '@/components/garden/PageHead';
import { contactHref } from '@/lib/contact-link';
import { PLATFORMS, LAYERS, isComingSoon, primaryCtaLabelKey } from '@/lib/data/platforms';
import { DEFAULT_OG_IMAGE } from '@/lib/seo-urls';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'corporate.products' });

  return {
    title: t('meta.title') || 'Platforms | MADFAM',
    description: t('meta.description') || 'Open platforms for creators, makers, and entrepreneurs.',
    openGraph: {
      title: t('meta.title') || 'Platforms | MADFAM',
      description:
        t('meta.description') || 'Open platforms for creators, makers, and entrepreneurs.',
      type: 'website',
      images: [DEFAULT_OG_IMAGE],
    },
  };
}

export default async function ProductsPage({ params }: Props) {
  const { locale } = await params;
  const validLocale = locale as Locale;
  const commonT = await getTranslations({ locale, namespace: 'common' });
  const productsT = await getTranslations({ locale, namespace: 'products.page' });
  const platformsT = await getTranslations({ locale, namespace: 'platforms' });

  function slugToKey(slug: string): string {
    const map: Record<string, string> = {
      'cotiza-studio': 'cotizaStudio',
      'forge-sight': 'forgeSight',
      'pravara-mes': 'pravaraMes',
    };
    return map[slug] || slug;
  }

  function trackBadge(track: 'self-serve' | 'platform' | 'ecosystem'): string {
    // Track-specific labels replace the previous hardcoded "by MADFAM /
    // Free + Pro" which under-represented the catalog and was untrue for
    // platforms without a public free tier.
    switch (track) {
      case 'self-serve':
        return platformsT('shared.badges.selfServe');
      case 'platform':
        return platformsT('shared.badges.platform');
      case 'ecosystem':
      default:
        return platformsT('shared.badges.ecosystem');
    }
  }

  // Derive products from platform registry (single source of truth)
  const products = PLATFORMS.map(p => {
    const key = slugToKey(p.slug);
    const productContact = contactHref(locale as Locale, { intent: 'platform', product: p.slug });
    const detailHref = p.hasDetailPage
      ? `/${locale}/platforms/${p.slug}`
      : (p.externalUrl ?? productContact);
    return {
      name: p.name,
      description: platformsT(`${key}.valueProp`),
      audience: platformsT(`${key}.tagline`),
      badge: trackBadge(p.track),
      lifecycle: p.lifecycle,
      // Empty string — tiers belong on the actual product domain, not the
      // catalog. This avoids stating "Free + Pro" universally when platforms
      // have heterogeneous pricing models.
      tiers: '',
      comingSoon: isComingSoon(p),
      primaryCta: {
        label: platformsT(primaryCtaLabelKey(p)),
        url: isComingSoon(p) ? productContact : (p.externalUrl ?? detailHref),
        external: !isComingSoon(p) && !!p.externalUrl,
        comingSoon: isComingSoon(p),
      },
      secondaryCta: {
        label: commonT('nav.contact'),
        url: productContact,
      },
      features: Array.from({ length: Math.min(p.featureCount, 3) }, (_, i) =>
        platformsT(`${key}.features.${i}`)
      ),
      category: p.category,
      layer: p.layer,
      slug: p.slug,
    };
  });

  const readyProducts = products.filter(p => !p.comingSoon);
  const comingSoonProducts = products.filter(p => p.comingSoon);

  return (
    <div className={g.page}>
      <PageHead
        ground="gold"
        titleId="products-title"
        title={productsT('heroTitle')}
        lead={productsT('heroSubtitle')}
        tile="tile-tower"
      >
        <ul role="list" className={g.labels}>
          {LAYERS.map(layer => (
            <li key={layer.key}>{platformsT(`shared.layers.${layer.key}`)}</li>
          ))}
        </ul>
        {/* The ecosystem membership line, which stood in a strip above the title */}
        <div>
          <p>{platformsT('shared.cta.membership')}</p>
          <Link href={getLocalizedUrl('ecosystem', validLocale)} className={g.textLink}>
            {platformsT('shared.cta.membershipLink')}
          </Link>
        </div>
      </PageHead>

      {/* The catalogue, grouped by the registry's layers */}
      <section aria-labelledby="products-catalog-title" className={g.meadow}>
        <div className={g.wrap}>
          <header className={g.heading}>
            <h2 id="products-catalog-title" className={g.title}>
              {productsT('catalogTitle')}
            </h2>
            <p className={g.intro}>{productsT('catalogSubtitle')}</p>
          </header>

          {LAYERS.map(layer => {
            const layerProducts = readyProducts.filter(p => p.layer === layer.key);
            if (layerProducts.length === 0) return null;
            return (
              <div key={layer.key} className={c.group}>
                <h3 className={c.groupTitle}>{platformsT(`shared.layers.${layer.key}`)}</h3>
                <ul role="list" className={`${g.ruledGrid} ${c.products}`}>
                  {layerProducts.map(product => (
                    <li key={product.name}>
                      <ProductCard product={product} />
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}

          {comingSoonProducts.length > 0 && (
            <div className={c.group}>
              <h3 className={c.groupTitle}>{platformsT('shared.lifecycle.incubating')}</h3>
              <ul role="list" className={`${g.ruledGrid} ${c.products}`}>
                {comingSoonProducts.map(product => (
                  <li key={product.name}>
                    <ProductCard product={product} />
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      {/* The way out */}
      <section aria-labelledby="products-final-title" className={g.paper}>
        <div className={g.wrap}>
          <h2 id="products-final-title" className={g.title}>
            {productsT('ctaTitle')}
          </h2>
          <p className={g.intro}>{productsT('ctaSubtitle')}</p>
          <div className={`${g.actions} ${g.after}`}>
            <Link href={getLocalizedUrl('ecosystem', validLocale)} className={g.button}>
              {productsT('ctaButton')}
            </Link>
            <Link href={getLocalizedUrl('contact', validLocale)} className={g.textLink}>
              {commonT('nav.contact')}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
