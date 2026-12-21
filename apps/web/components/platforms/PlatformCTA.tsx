'use client';

import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { getLocalizedUrl, type Locale } from '@madfam-site/i18n';
import g from '@/components/garden/garden.module.css';
import { contactHref } from '@/lib/contact-link';
import { primaryCtaLabelKey, type Platform } from '@/lib/data/platforms';
import { siteLink } from '@/lib/ecosystem-links';

interface PlatformCTAProps {
  platform: Platform;
  i18nKey: string;
  locale: string;
  comingSoon: boolean;
}

/** The way out of a platform's page, on paper: the page's head is gold. */
export function PlatformCTA({ platform, i18nKey, locale, comingSoon }: PlatformCTAProps) {
  const t = useTranslations('platforms');

  return (
    <section data-section="cta" className={g.paper} aria-labelledby="platform-cta-heading">
      <div className={g.wrap}>
        <h2 id="platform-cta-heading" className={g.title}>
          {t(`${i18nKey}.tagline`)}
        </h2>
        <p className={g.intro}>{t(`${i18nKey}.valueProp`)}</p>

        {comingSoon ? (
          <div className={`${g.actions} ${g.after}`}>
            {/* Waitlist: the contact form, which stores the request */}
            <Link
              href={contactHref(locale as Locale, {
                intent: 'platform',
                product: platform.slug,
              })}
              className={g.button}
            >
              {t('shared.joinWaitlist')}
            </Link>

            {/* Explore ecosystem link */}
            <Link href={getLocalizedUrl('ecosystem', locale as Locale)} className={g.textLink}>
              {t('shared.exploreEcosystem')}
            </Link>
          </div>
        ) : (
          <>
            {/* Primary CTA */}
            <div className={`${g.actions} ${g.after}`}>
              {platform.primaryCTA.type === 'external' && platform.primaryCTA.url ? (
                <Link
                  href={siteLink(platform.primaryCTA.url, 'cta').href}
                  target="_blank"
                  rel={siteLink(platform.primaryCTA.url, 'cta').rel}
                  className={g.button}
                >
                  {t(primaryCtaLabelKey(platform))}
                </Link>
              ) : (
                <Link
                  href={contactHref(locale as Locale, {
                    intent: 'platform',
                    product: platform.slug,
                  })}
                  className={g.button}
                >
                  {t(primaryCtaLabelKey(platform))}
                </Link>
              )}
            </div>

            {/* Ecosystem membership upsell */}
            <p className={g.note}>{t('shared.cta.membership')}</p>
            <Link href={getLocalizedUrl('ecosystem', locale as Locale)} className={g.textLink}>
              {t('shared.cta.membershipLink')}
            </Link>
          </>
        )}
      </div>
    </section>
  );
}
