import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { getLocalizedUrl, type Locale } from '@madfam-site/i18n';
import { GardenPiece, GardenTiles, placeIn, type PlacedTile } from './GardenArt';
import { garden } from './garden-fonts';
import { HOUSE, TILE, TOWN, type Piece } from './garden-geometry';
import './garden.css';
import styles from './garden.module.css';
import { BookingLauncher } from '@/components/booking/BookingLauncher';
import { getOfferPaths, type OfferPathId } from '@/lib/data/offer-paths';
import {
  PLATFORMS,
  getOpenSourceSummary,
  getPlatformBySlug,
  lifecycleLabelKey,
  type Platform,
} from '@/lib/data/platforms';
import { siteLink } from '@/lib/ecosystem-links';
import { siteAttribution } from '@/lib/kalya-embed';

/** Each route is a house of the town: where it stands, and its drawing there and on a tile. */
const HOUSES: Record<OfferPathId, { spot: { x: number; y: number }; town: Piece; tile: Piece }> = {
  platform: { spot: TOWN.north, town: 'tower', tile: 'tile-tower' },
  build: { spot: TOWN.northEast, town: 'workshop', tile: 'tile-workshop' },
  ecosystem: { spot: TOWN.northWest, town: 'greenhouse', tile: 'tile-greenhouse' },
  partner: { spot: TOWN.south, town: 'kiosk', tile: 'tile-kiosk' },
};

const GROUPS = [
  { id: 'create', tile: { id: 'tile-desk', column: 1, row: 0 } },
  { id: 'sell', tile: { id: 'tile-market', column: 0, row: 1 } },
  { id: 'comply', tile: { id: 'tile-gate', column: 2, row: 1 } },
  { id: 'infrastructure', tile: { id: 'tile-field', column: 1, row: 2 } },
] as const satisfies readonly { id: string; tile: PlacedTile }[];

const STEPS = ['design', 'quote', 'compare', 'charge', 'make', 'comply'] as const;

const PILLARS = ['sovereign', 'mexican', 'connected', 'regenerative'] as const;

const MAKER_SERVICES = ['printing', 'cnc', 'laser', 'assembly'] as const;
const MAKER_TILES: PlacedTile[] = [
  { id: 'tile-printer', column: 0, row: 0 },
  { id: 'tile-mill', column: 1, row: 1 },
  { id: 'tile-laser', column: 2, row: 0 },
];

/** The platforms the copy names, by their registry slug. Their names are never typed. */
const NAMED = {
  design: 'yantra4d',
  quote: 'cotiza-studio',
  compare: 'forge-sight',
  charge: 'dhanam',
  make: 'pravara-mes',
  comply: 'karafiel',
  law: 'tezca',
  voice: 'voxa',
} as const;

/** Shown in the production strip while the registry says they are live. */
const PROOF = ['dhanam', 'karafiel', 'tezca', 'voxa'] as const;
/** Named on the first route while the registry says they are live. */
const READY = ['forge-sight', 'karafiel', 'dhanam', 'selva'] as const;

const live = (slugs: readonly string[]): Platform[] =>
  slugs
    .map(slug => getPlatformBySlug(slug))
    .filter((platform): platform is Platform => platform?.lifecycle === 'live');

const FINAL_BOOKING = siteAttribution('home-final');

/** The home as a garden block: a server component, with the booking dialog as its only client code. */
export function GardenHomePage() {
  const t = useTranslations('home');
  const tPlatforms = useTranslations('platforms');
  const tRegistry = useTranslations('platformsRegistry');
  const locale = useLocale() as Locale;
  const paths = getOfferPaths(locale);
  const pathTo = (id: OfferPathId) => paths.find(path => path.id === id)?.href ?? '';
  const names = Object.fromEntries(
    Object.entries(NAMED).map(([role, slug]) => [role, tRegistry(`${slug}.name`)])
  );

  return (
    <div className={`garden ${garden} ${styles.page}`}>
      <section aria-labelledby="home-title" className={styles.hero}>
        <div className={`${styles.wrap} ${styles.heroGrid}`}>
          <div className={styles.heroText}>
            <h1 id="home-title" className={styles.display}>
              {t('hero.title')}
            </h1>
            <p className={styles.lead}>{t('hero.body')}</p>
            <div className={styles.actions}>
              <Link href={pathTo('ecosystem')} className={styles.button}>
                {t('hero.explore')}
              </Link>
              <Link href={pathTo('build')} className={styles.textLink}>
                {t('hero.work')}
              </Link>
            </div>
          </div>

          <nav aria-label={t('routes.title')} className={styles.town}>
            <GardenPiece id="town-ground" size={TOWN} className={styles.ground} />
            <ul className={styles.houses}>
              {paths.map(({ id, href }) => {
                const { spot, town, tile } = HOUSES[id];
                return (
                  <li
                    key={id}
                    data-house={town}
                    style={placeIn(TOWN, { ...HOUSE, x: spot.x - HOUSE.x, y: spot.y - HOUSE.y })}
                  >
                    <Link href={href} className={styles.house}>
                      <GardenPiece id={town} size={HOUSE} className={styles.inTown} />
                      <GardenPiece id={tile} size={TILE} className={styles.onTile} />
                      <span className={styles.sign}>{t(`routes.${id}.title`)}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
            <GardenPiece id="town-front" size={TOWN} className={styles.front} />
          </nav>
        </div>
      </section>

      <section aria-labelledby="routes-title" className={styles.routes}>
        <div className={styles.wrap}>
          <header className={styles.heading}>
            <h2 id="routes-title" className={styles.title}>
              {t('routes.title')}
            </h2>
            <p className={styles.intro}>{t('routes.intro')}</p>
          </header>
          <ul role="list" className={styles.routeList}>
            {paths.map(({ id, href }) => (
              <li key={id}>
                <GardenPiece id={HOUSES[id].town} size={HOUSE} className={styles.routeHouse} />
                <div>
                  <h3 className={styles.subtitle}>{t(`routes.${id}.title`)}</h3>
                  <p>{t(`routes.${id}.body`)}</p>
                  {id === 'platform' && (
                    <p className={styles.names}>
                      {live(READY)
                        .map(platform => platform.name)
                        .join(' · ')}
                    </p>
                  )}
                  <Link href={href} className={styles.arrowLink}>
                    {t(`routes.${id}.cta`)}
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="production-title" className={styles.production}>
        <div className={styles.wrap}>
          <header className={styles.heading}>
            <h2 id="production-title" className={styles.title}>
              {t('production.title')}
            </h2>
            <p className={styles.intro}>{t('production.intro')}</p>
          </header>
          <ul role="list" className={styles.proof}>
            {live(PROOF).map(platform => (
              <li key={platform.slug}>
                <h3 className={styles.subtitle}>
                  {platform.externalUrl ? (
                    <a {...siteLink(platform.externalUrl, 'cta')}>{platform.name}</a>
                  ) : (
                    platform.name
                  )}
                </h3>
                <p>{tPlatforms(`${platform.slug}.tagline`)}</p>
                <p className={styles.status}>{tPlatforms(lifecycleLabelKey(platform))}</p>
              </li>
            ))}
          </ul>
          <p className={styles.note}>{t('production.note')}</p>
        </div>
      </section>

      <section aria-labelledby="ecosystem-title" className={styles.ecosystem}>
        <div className={`${styles.wrap} ${styles.split}`}>
          <GardenTiles tiles={GROUPS.map(group => group.tile)} className={styles.cluster} />
          <div>
            <h2 id="ecosystem-title" className={styles.title}>
              {t('ecosystem.title')}
            </h2>
            <p className={styles.intro}>{t('ecosystem.intro', { count: PLATFORMS.length })}</p>
            <dl className={styles.groups}>
              {GROUPS.map(({ id }) => (
                <div key={id}>
                  <dt className={styles.subtitle}>{t(`ecosystem.groups.${id}.name`)}</dt>
                  <dd>{t(`ecosystem.groups.${id}.line`)}</dd>
                </div>
              ))}
            </dl>
            <Link href={getLocalizedUrl('products', locale)} className={styles.button}>
              {t('ecosystem.cta')}
            </Link>
          </div>
        </div>
      </section>

      <section aria-labelledby="journey-title" className={styles.journey}>
        <div className={styles.wrap}>
          <header className={styles.heading}>
            <h2 id="journey-title" className={styles.title}>
              {t('journey.title')}
            </h2>
            <p className={styles.intro}>{t('journey.intro')}</p>
          </header>
          <GardenTiles
            tiles={STEPS.map((step, column) => ({ id: `step-${step}`, column, row: column % 2 }))}
            className={styles.path}
          />
          <ol role="list" className={styles.steps}>
            {STEPS.map(step => (
              <li key={step}>
                <GardenPiece id={`step-${step}`} size={TILE} className={styles.stepTile} />
                <div>
                  <h3 className={styles.subtitle}>{t(`journey.steps.${step}.name`)}</h3>
                  <p>{t(`journey.steps.${step}.line`, names)}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="why-title" className={styles.why}>
        <div className={`${styles.wrap} ${styles.whyGrid}`}>
          <h2 id="why-title" className={styles.title}>
            {t('why.title')}
          </h2>
          <GardenPiece id="tile-plaza" size={TILE} className={styles.sunflower} />
          <ul role="list" className={styles.pillars}>
            {PILLARS.map(pillar => (
              <li key={pillar}>
                <h3 className={styles.subtitle}>{t(`why.${pillar}.title`)}</h3>
                <p>{t(`why.${pillar}.body`, names)}</p>
                {pillar === 'sovereign' && (
                  <p className={styles.names}>{t('why.openness', getOpenSourceSummary())}</p>
                )}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="maker-title" className={styles.maker}>
        <div className={`${styles.wrap} ${styles.split}`}>
          <div>
            <h2 id="maker-title" className={styles.title}>
              {t('maker.title')}
            </h2>
            <p className={styles.intro}>{t('maker.body', names)}</p>
            <ul aria-label={t('maker.servicesLabel')} role="list" className={styles.services}>
              {MAKER_SERVICES.map(service => (
                <li key={service}>{t(`maker.services.${service}`)}</li>
              ))}
            </ul>
            <Link href={getLocalizedUrl('solutions.maker-node', locale)} className={styles.button}>
              {t('maker.cta')}
            </Link>
          </div>
          <GardenTiles tiles={MAKER_TILES} className={styles.cluster} />
        </div>
      </section>

      <section aria-labelledby="final-title" className={styles.final}>
        <div className={styles.wrap}>
          <header className={styles.heading}>
            <h2 id="final-title" className={styles.title}>
              {t('final.title')}
            </h2>
            <p className={styles.intro}>{t('final.body')}</p>
          </header>
          <ul role="list" className={styles.intents}>
            {paths.map(({ id, contactHref }) => (
              <li key={id}>
                <Link href={contactHref}>{t(`routes.${id}.intent`)}</Link>
              </li>
            ))}
          </ul>
          <BookingLauncher attribution={FINAL_BOOKING} target="_blank" className={styles.textLink}>
            {t('final.booking')}
          </BookingLauncher>
        </div>
      </section>
    </div>
  );
}
