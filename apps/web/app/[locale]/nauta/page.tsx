import { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { BookingLauncher } from '@/components/booking/BookingLauncher';
import g from '@/components/garden/garden.module.css';
import { PageHead } from '@/components/garden/PageHead';
import { NAUTA_FRONT_DOOR_URL, NAUTA_PILLARS } from '@/lib/data/nauta-product';
import { siteLink } from '@/lib/ecosystem-links';
import { siteAttribution } from '@/lib/kalya-embed';
import { DEFAULT_OG_IMAGE } from '@/lib/seo-urls';

// The front-door CTA leaves madfam.io as an own-site link (`lib/ecosystem-links.ts`);
// the discovery call opens MADFAM's Kalya flow in-page, Kalya's page as its href.
const FRONT_DOOR_LINK = siteLink(NAUTA_FRONT_DOOR_URL, 'cta');
const DISCOVERY_CALL_BOOKING = siteAttribution('nauta');

// Corporate "about Nauta" summary (ruling R30). No prices, no tiers, no
// checkout: the canonical page for Nauta is nauta.quest.

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'nauta' });
  return {
    title: t('meta.title'),
    description: t('meta.description'),
    alternates: { canonical: NAUTA_FRONT_DOOR_URL },
    openGraph: {
      title: t('meta.title'),
      description: t('meta.description'),
      type: 'website',
      images: [DEFAULT_OG_IMAGE],
      url: NAUTA_FRONT_DOOR_URL,
    },
  };
}

export default async function NautaPage({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'nauta' });

  // The head is gold, so both ways on are links: the gold button would vanish
  // into the ground. The line that stood above the title hangs on the tile.
  return (
    <div className={g.page}>
      {/* ── Summary ─────────────────────────────────────────────────────────── */}
      <PageHead
        ground="gold"
        titleId="nauta-title"
        title={t('hero.title')}
        lead={t('hero.subtitle')}
        tile="tile-market"
        tileSign={t('hero.eyebrow')}
      >
        <div className={g.actions}>
          <a
            href={FRONT_DOOR_LINK.href}
            target="_blank"
            rel={FRONT_DOOR_LINK.rel}
            className={g.textLink}
          >
            {t('closing.visitSite')}
          </a>
          <BookingLauncher
            attribution={DISCOVERY_CALL_BOOKING}
            target="_blank"
            className={g.textLink}
          >
            {t('cta.discoveryCall')}
          </BookingLauncher>
        </div>
      </PageHead>

      {/* ── Value pillars ───────────────────────────────────────────────────── */}
      <section aria-labelledby="nauta-pillars-title" className={g.paper}>
        <div className={g.wrap}>
          <header className={g.heading}>
            <h2 id="nauta-pillars-title" className={g.title}>
              {t('pillars.title')}
            </h2>
            <p className={g.intro}>{t('pillars.subtitle')}</p>
          </header>
          <ul role="list" className={g.items}>
            {NAUTA_PILLARS.map(key => (
              <li key={key}>
                <h3 className={g.subtitle}>{t(`pillars.${key}.title`)}</h3>
                <p>{t(`pillars.${key}.description`)}</p>
              </li>
            ))}
          </ul>
          <p className={g.note}>{t('closing.subtitle')}</p>
        </div>
      </section>
    </div>
  );
}
