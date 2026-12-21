'use client';

import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { type Locale } from '@madfam-site/i18n';
import { LifecycleBadge } from '@/components/ecosystem/LifecycleBadge';
import c from '@/components/garden/catalogue.module.css';
import g from '@/components/garden/garden.module.css';
import { PageHead } from '@/components/garden/PageHead';
import type { Piece } from '@/components/garden/garden-geometry';
import { contactHref } from '@/lib/contact-link';
import { primaryCtaLabelKey, type Platform, type PlatformLayer } from '@/lib/data/platforms';
import { siteLink } from '@/lib/ecosystem-links';

interface PlatformHeroProps {
  platform: Platform;
  i18nKey: string;
  locale: string;
}

/**
 * The tile beside a platform's name, by the layer it belongs to: the solar
 * field for infrastructure, the gate for standards and compliance, and the
 * house of the "use a platform" route for the other two.
 */
const LAYER_TILES: Record<PlatformLayer, Piece> = {
  infrastructure: 'tile-field',
  intelligence: 'tile-tower',
  standards: 'tile-gate',
  applications: 'tile-tower',
};

function CTALink({
  cta,
  locale,
  product,
  t,
  className,
}: {
  cta: Platform['primaryCTA'];
  locale: string;
  product: string;
  t: ReturnType<typeof useTranslations>;
  className?: string;
}) {
  // `waitlist` needs no case of its own: like `contact`, it opens the contact
  // form with the product already set, and that form stores the request.
  const href =
    cta.type === 'external' && cta.url
      ? cta.url
      : contactHref(locale as Locale, { intent: 'platform', product });

  const isExternal = cta.type === 'external' && cta.url;
  const outbound = isExternal ? siteLink(href, 'cta') : undefined;

  return (
    <Link
      href={outbound?.href ?? href}
      className={className}
      {...(outbound ? { target: '_blank', rel: outbound.rel } : {})}
    >
      {t(cta.labelKey)}
    </Link>
  );
}

export function PlatformHero({ platform, i18nKey, locale }: PlatformHeroProps) {
  const t = useTranslations('platforms');
  const tBadges = useTranslations('corporate.badges');
  const metrics = t.has(`${i18nKey}.metrics`)
    ? Object.entries(t.raw(`${i18nKey}.metrics`) as Record<string, string>)
    : [];

  // The head is gold, so both calls to action are links: the gold button would
  // vanish into the ground.
  return (
    <PageHead
      ground="gold"
      titleId="platform-hero-heading"
      title={platform.name}
      lead={t(`${i18nKey}.tagline`)}
      tile={LAYER_TILES[platform.layer]}
    >
      <div className={c.facts}>
        <LifecycleBadge lifecycle={platform.lifecycle} />
        <p>{tBadges('byMadfam')}</p>
      </div>

      {/* Key metrics. Only what a product's copy can stand behind (R11): the
          unowned figures were removed, so a product may have none. */}
      {metrics.length > 0 && (
        <ul role="list" className={c.metrics}>
          {metrics.map(([metricKey, value]) => (
            <li key={metricKey}>
              <p className={c.metricValue}>{value}</p>
              <p className={c.metricKey}>{metricKey}</p>
            </li>
          ))}
        </ul>
      )}

      <div className={g.actions}>
        <CTALink
          cta={{ ...platform.primaryCTA, labelKey: primaryCtaLabelKey(platform) }}
          locale={locale}
          product={platform.slug}
          t={t}
          className={g.textLink}
        />
        <CTALink
          cta={platform.secondaryCTA}
          locale={locale}
          product={platform.slug}
          t={t}
          className={g.textLink}
        />
      </div>
    </PageHead>
  );
}
