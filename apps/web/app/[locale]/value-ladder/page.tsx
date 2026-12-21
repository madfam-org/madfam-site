import { getLocalizedUrl, type Locale } from '@madfam-site/i18n';
import { Metadata } from 'next';
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import g from '@/components/garden/garden.module.css';
import ladder from '@/components/garden/ladder.module.css';
import { PageHead } from '@/components/garden/PageHead';
import {
  ValueLadderSelector,
  type ValueLadderSelectorStrings,
} from '@/components/ValueLadderSelector';
import {
  BANDS_DESC,
  BUNDLES,
  getBandRungs,
  getExtraSlices,
  getRegistrySlices,
  LADDER_DISCOVERY_CALL_URL,
  type BandId,
  type LadderRung,
  type TierPricing,
} from '@/lib/data/value-ladder';
import { outboundRel } from '@/lib/ecosystem-links';
import { DEFAULT_OG_IMAGE } from '@/lib/seo-urls';

type Props = {
  params: Promise<{ locale: string }>;
};

const LADDER_ANCHOR = 'ladder';
const SELECTOR_ANCHOR = 'selector';

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'valueLadder' });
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

export default async function ValueLadderPage({ params }: Props) {
  const { locale } = await params;
  const validLocale = locale as Locale;
  const t = await getTranslations({ locale, namespace: 'valueLadder' });

  // Render a price the REGISTRY states. A tier the registry has not priced
  // renders the pending sentence — never a number, never «TBD» (ruling R9).
  // The amount, currency and unit all come from the registry; only the wording
  // around them is copy, because the projection deliberately carries no
  // localized strings.
  const formatPrice = (pricing: TierPricing): string => {
    if (pricing.state === 'pending') return t('price.pending');
    const amount = new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: pricing.currency,
      maximumFractionDigits: 0,
    }).format(pricing.amount);
    return `${amount} ${t(`price.unit.${pricing.unit}`)}`;
  };

  const registrySlices = getRegistrySlices();

  // Strings handed to the client self-selector (mirrors AssessmentClient's
  // translations prop — the server resolves every key, the client stays static).
  const selectorStrings: ValueLadderSelectorStrings = {
    eyebrow: t('selector.eyebrow'),
    title: t('selector.title'),
    subtitle: t('selector.subtitle'),
    step: t('selector.step'),
    needQuestion: t('selector.needQuestion'),
    sizeQuestion: t('selector.sizeQuestion'),
    needs: {
      invoices: t('selector.needs.invoices'),
      bookings: t('selector.needs.bookings'),
      money: t('selector.needs.money'),
      'design-to-sell': t('selector.needs.design-to-sell'),
      unify: t('selector.needs.unify'),
      'run-for-me': t('selector.needs.run-for-me'),
    },
    sizes: {
      solo: t('selector.sizes.solo'),
      team: t('selector.sizes.team'),
      biz: t('selector.sizes.biz'),
    },
    bands: {
      slice: t('bands.slice.name'),
      bundle: t('bands.bundle.name'),
      erp: t('bands.erp.name'),
      vcto: t('bands.vcto.name'),
    },
    bandTaglines: {
      slice: t('bands.slice.tagline'),
      bundle: t('bands.bundle.tagline'),
      erp: t('bands.erp.tagline'),
      vcto: t('bands.vcto.tagline'),
    },
    pricePending: t('price.pending'),
    resultHeading: t('selector.resultHeading'),
    resultRecommended: t('selector.resultRecommended'),
    grantsLabel: t('selector.grantsLabel'),
    bands_grants: {
      slice: t('bands.slice.grants'),
      bundle: t('bands.bundle.grants'),
      erp: t('bands.erp.grants'),
      vcto: t('bands.vcto.grants'),
    },
    upsellLabel: t('selector.upsellLabel'),
    ctaSelfServe: t('cta.selfServe'),
    ctaDiscoveryCall: t('cta.discoveryCall'),
    ctaExplore: t('selector.ctaExplore'),
    restart: t('selector.restart'),
    back: t('selector.back'),
  };

  const bandRungs: Record<BandId, LadderRung[]> = {
    slice: [],
    bundle: [],
    erp: getBandRungs('erp'),
    vcto: getBandRungs('vcto'),
  };

  const extraSlices = getExtraSlices();

  return (
    <div className={g.page}>
      {/* The reach, told as the ladder */}
      <PageHead
        ground="gold"
        titleId="ladder-title"
        title={t('hero.title')}
        lead={t('hero.subtitle')}
        tile="step-compare"
      >
        <div className={g.actions}>
          <a href={`#${SELECTOR_ANCHOR}`} className={g.textLink}>
            {t('hero.ctaFindRung')}
          </a>
          <a href={`#${LADDER_ANCHOR}`} className={g.textLink}>
            {t('hero.ctaExplore')}
          </a>
        </div>

        {/* The four bands, top rung first, each a link down to its band */}
        <ol role="list" className={ladder.map}>
          {BANDS_DESC.map(band => (
            <li key={band.id}>
              <a href={`#band-${band.id}`} className={ladder.mapLink}>
                <span className={ladder.mapNumber}>
                  {t('bands.bandLabel')} {band.order}
                </span>
                <span className={ladder.mapName}>{t(`bands.${band.id}.name`)}</span>
                <span>{t(`bands.${band.id}.oneLine`)}</span>
              </a>
            </li>
          ))}
        </ol>

        {/* Ladder doctrine */}
        <ul role="list" className={`${g.ruledGrid} ${ladder.doctrine}`}>
          {(['oneIdentity', 'worthMore', 'nothingLost'] as const).map(key => (
            <li key={key}>{t(`hero.doctrine.${key}`)}</li>
          ))}
        </ul>
      </PageHead>

      {/* The self-selector */}
      <section
        id={SELECTOR_ANCHOR}
        aria-labelledby="ladder-selector-title"
        className={`${g.sky} ${ladder.anchor}`}
      >
        <div className={g.wrap}>
          <header className={g.heading}>
            <h2 id="ladder-selector-title" className={g.title}>
              {t('selector.title')}
            </h2>
            <p className={g.intro}>{t('selector.subtitle')}</p>
          </header>
          <ValueLadderSelector strings={selectorStrings} ladderAnchor={LADDER_ANCHOR} />
        </div>
      </section>

      {/* The ladder, band by band */}
      <section
        id={LADDER_ANCHOR}
        aria-labelledby="ladder-bands-title"
        className={`${g.paper} ${ladder.anchor}`}
      >
        <div className={g.wrap}>
          <header className={g.heading}>
            <h2 id="ladder-bands-title" className={g.title}>
              {t('ladder.title')}
            </h2>
            <p className={g.intro}>{t('ladder.subtitle')}</p>
          </header>

          <ol role="list" className={`${g.ruled} ${ladder.bands}`}>
            {BANDS_DESC.map(band => (
              <li key={band.id} id={`band-${band.id}`} className={ladder.anchor}>
                <div className={ladder.bandHead}>
                  <h3 className={g.subtitle}>{t(`bands.${band.id}.name`)}</h3>
                  <span className={g.label}>
                    {t('bands.bandLabel')} {band.order}
                  </span>
                </div>
                <p className={ladder.bandText}>{t(`bands.${band.id}.oneLine`)}</p>
                {/* Value-vs-incumbent line */}
                <p className={ladder.bandText}>
                  <span className={g.names}>{t('ladder.valueVs')}</span>{' '}
                  {t(`bands.${band.id}.valueVs`)}
                </p>

                {/* Band 1 — slices */}
                {band.id === 'slice' && (
                  <>
                    <p className={ladder.bandText}>{t('bands.slice.grants')}</p>
                    <ul role="list" className={ladder.products}>
                      {registrySlices.map(({ platform: p, target }) => (
                        <li key={p.slug}>
                          <a
                            href={target.href}
                            target="_blank"
                            rel={outboundRel(target.href)}
                            className={g.textLink}
                          >
                            {p.name}
                          </a>
                        </li>
                      ))}
                      {extraSlices.map(s => (
                        <li key={s.slug}>
                          <a
                            href={s.target.href}
                            target="_blank"
                            rel={outboundRel(s.target.href)}
                            className={g.textLink}
                          >
                            {s.name}
                          </a>
                        </li>
                      ))}
                    </ul>
                    <p className={ladder.bandText}>{t('bands.slice.priceNote')}</p>
                  </>
                )}

                {/* Band 2 — bundles */}
                {band.id === 'bundle' && (
                  <ul role="list" className={`${g.items} ${ladder.offers}`}>
                    {BUNDLES.map(bundle => (
                      <li key={bundle.id}>
                        <h4 className={ladder.offerName}>{t(`bundles.${bundle.id}.name`)}</h4>
                        <p>{t(`bundles.${bundle.id}.description`)}</p>
                        <p className={ladder.price}>{formatPrice(bundle.pricing)}</p>
                        <a
                          href={bundle.href}
                          target="_blank"
                          rel={outboundRel(bundle.href)}
                          className={g.arrowLink}
                        >
                          {t(
                            bundle.motion === 'self-serve' ? 'cta.selfServe' : 'cta.discoveryCall'
                          )}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}

                {/* Bands 3 & 4 — the registry's Nauta tiers */}
                {(band.id === 'erp' || band.id === 'vcto') && (
                  <ul role="list" className={`${g.items} ${ladder.offers}`}>
                    {bandRungs[band.id].map(rung => (
                      <li key={rung.id}>
                        <h4 className={ladder.offerName}>{rung.label}</h4>
                        <p className={ladder.price}>{formatPrice(rung.pricing)}</p>
                        <p>{t(`bands.${band.id}.grants`)}</p>
                        <a
                          href={rung.href}
                          target="_blank"
                          rel={outboundRel(rung.href)}
                          className={g.arrowLink}
                        >
                          {t(rung.motion === 'self-serve' ? 'cta.selfServe' : 'cta.discoveryCall')}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Proof: the moats */}
      <section aria-labelledby="ladder-proof-title" className={g.lilac}>
        <div className={g.wrap}>
          <header className={g.heading}>
            <h2 id="ladder-proof-title" className={g.title}>
              {t('proof.title')}
            </h2>
            <p className={g.intro}>{t('proof.subtitle')}</p>
          </header>
          <ul role="list" className={g.items}>
            {(['fiscalNative', 'salidaDigna', 'vctoInBox', 'bestOfBreed'] as const).map(key => (
              <li key={key}>
                <h3 className={g.subtitle}>{t(`proof.moats.${key}.title`)}</h3>
                <p>{t(`proof.moats.${key}.description`)}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* The way out */}
      <section aria-labelledby="ladder-closing-title" className={g.paper}>
        <div className={g.wrap}>
          <header className={g.heading}>
            <h2 id="ladder-closing-title" className={g.title}>
              {t('closing.title')}
            </h2>
            <p className={g.intro}>{t('closing.subtitle')}</p>
          </header>
          <ul role="list" className={g.ways}>
            <li>
              <a href={`#${SELECTOR_ANCHOR}`}>{t('hero.ctaFindRung')}</a>
            </li>
            <li>
              <a
                href={LADDER_DISCOVERY_CALL_URL}
                target="_blank"
                rel={outboundRel(LADDER_DISCOVERY_CALL_URL)}
              >
                {t('cta.discoveryCall')}
              </a>
            </li>
          </ul>
          <Link href={getLocalizedUrl('products', validLocale)} className={g.textLink}>
            {t('closing.exploreProducts')}
          </Link>
        </div>
      </section>
    </div>
  );
}
