import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { LifecycleBadge } from '@/components/ecosystem/LifecycleBadge';
import { SDGInlineBadge } from '@/components/SDGBadge';
import c from '@/components/garden/catalogue.module.css';
import g from '@/components/garden/garden.module.css';
import { type Platform } from '@/lib/data/platforms';
import { siteLink } from '@/lib/ecosystem-links';

interface ProductCardProps {
  product: {
    name: string;
    description: string;
    audience: string;
    badge: string;
    lifecycle: Platform['lifecycle'];
    tiers?: string;
    primaryCta: {
      label: string;
      url: string;
      external?: boolean;
      comingSoon?: boolean;
    };
    secondaryCta: {
      label: string;
      url: string;
    };
    features: string[];
    sdgs?: string[];
  };
}

/**
 * One product of the catalogue, as an item of a list with rules: its name, its
 * status from the registry's lifecycle, what it is, its features and its links.
 */
export function ProductCard({ product }: ProductCardProps) {
  const t = useTranslations();
  return (
    <div className={c.product}>
      <h4 className={g.subtitle}>{product.name}</h4>
      <div className={c.facts}>
        <LifecycleBadge lifecycle={product.lifecycle} />
        {product.tiers && <span className={g.label}>{product.tiers}</span>}
        {product.sdgs && product.sdgs.length > 0 && <SDGInlineBadge count={product.sdgs.length} />}
        <span className={g.label}>{product.badge}</span>
      </div>

      <p>{product.description}</p>
      <p>
        <span className={g.names}>{t('corporate.products.idealFor')}</span> {product.audience}
      </p>

      <h5 className={c.listTitle}>{t('corporate.products.mainFeatures')}</h5>
      <ul className={c.features}>
        {product.features.map((feature, index) => (
          <li key={index}>{feature}</li>
        ))}
      </ul>

      <div className={g.actions}>
        {product.primaryCta.external ? (
          <Link
            href={siteLink(product.primaryCta.url, 'cta').href}
            target="_blank"
            rel={siteLink(product.primaryCta.url, 'cta').rel}
            className={g.textLink}
          >
            {product.primaryCta.label}
          </Link>
        ) : (
          <Link href={product.primaryCta.url} className={g.textLink}>
            {product.primaryCta.label}
          </Link>
        )}

        <Link href={product.secondaryCta.url} className={g.textLink}>
          {product.secondaryCta.label}
        </Link>
      </div>
    </div>
  );
}
