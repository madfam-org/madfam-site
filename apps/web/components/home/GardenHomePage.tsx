import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { getLocalizedUrl, type Locale } from '@madfam-site/i18n';
import styles from './home.module.css';
import { BookingLauncher } from '@/components/booking/BookingLauncher';
import g from '@/components/garden/garden.module.css';
import { GardenPiece, GardenTiles, placeIn, type PlacedTile } from '@/components/garden/GardenArt';
import { HOUSE, TILE, TOWN, type Piece } from '@/components/garden/garden-geometry';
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
    <div className={g.page}>
      <section aria-labelledby="home-title" className={`${g.sky} ${styles.hero}`}>
        <div className={`${g.wrap} ${styles.heroGrid}`}>
          <div className={styles.heroText}>
            <h1 id="home-title" className={g.display}>
              {t('hero.title')}
            </h1>
            <p className={g.lead}>{t('hero.body')}</p>
            <div className={`${g.actions} ${styles.actions}`}>
              <Link href={pathTo('ecosystem')} className={g.button}>
                {t('hero.explore')}
              </Link>
              <Link href={pathTo('build')} className={g.textLink}>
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
                      <span className={`${g.sign} ${styles.sign}`}>{t(`routes.${id}.title`)}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
            <GardenPiece id="town-front" size={TOWN} className={styles.front} />
          </nav>
        </div>
      </section>

      <section aria-labelledby="routes-title" className={g.paper}>
        <div className={g.wrap}>
          <header className={g.heading}>
            <h2 id="routes-title" className={g.title}>
              {t('routes.title')}
            </h2>
            <p className={g.intro}>{t('routes.intro')}</p>
          </header>
          <ul role="list" className={styles.routeList}>
            {paths.map(({ id, href }) => (
              <li key={id}>
                <GardenPiece id={HOUSES[id].town} size={HOUSE} className={styles.routeHouse} />
                <div>
                  <h3 className={g.subtitle}>{t(`routes.${id}.title`)}</h3>
                  <p>{t(`routes.${id}.body`)}</p>
                  {id === 'platform' && (
                    <p className={g.names}>
                      {live(READY)
                        .map(platform => platform.name)
                        .join(' · ')}
                    </p>
                  )}
                  <Link href={href} className={g.arrowLink}>
                    {t(`routes.${id}.cta`)}
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="production-title" className={g.gold}>
        <div className={g.wrap}>
          <header className={g.heading}>
            <h2 id="production-title" className={g.title}>
              {t('production.title')}
            </h2>
            <p className={g.intro}>{t('production.intro')}</p>
          </header>
          <ul role="list" className={styles.proof}>
            {live(PROOF).map(platform => (
              <li key={platform.slug}>
                <h3 className={g.subtitle}>
                  {platform.externalUrl ? (
                    <a {...siteLink(platform.externalUrl, 'cta')}>{platform.name}</a>
                  ) : (
                    platform.name
                  )}
                </h3>
                <p>{tPlatforms(`${platform.slug}.tagline`)}</p>
                <p className={g.status}>{tPlatforms(lifecycleLabelKey(platform))}</p>
              </li>
            ))}
          </ul>
          <p className={g.note}>{t('production.note')}</p>
        </div>
      </section>

      <section aria-labelledby="ecosystem-title" className={g.meadow}>
        <div className={`${g.wrap} ${g.split}`}>
          <GardenTiles tiles={GROUPS.map(group => group.tile)} className={g.cluster} />
          <div>
            <h2 id="ecosystem-title" className={g.title}>
              {t('ecosystem.title')}
            </h2>
            <p className={g.intro}>{t('ecosystem.intro', { count: PLATFORMS.length })}</p>
            <dl className={styles.groups}>
              {GROUPS.map(({ id }) => (
                <div key={id}>
                  <dt className={g.subtitle}>{t(`ecosystem.groups.${id}.name`)}</dt>
                  <dd>{t(`ecosystem.groups.${id}.line`)}</dd>
                </div>
              ))}
            </dl>
            <Link href={getLocalizedUrl('products', locale)} className={g.button}>
              {t('ecosystem.cta')}
            </Link>
          </div>
        </div>
      </section>

      <section aria-labelledby="journey-title" className={g.paper}>
        <div className={g.wrap}>
          <header className={g.heading}>
            <h2 id="journey-title" className={g.title}>
              {t('journey.title')}
            </h2>
            <p className={g.intro}>{t('journey.intro')}</p>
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
                  <h3 className={g.subtitle}>{t(`journey.steps.${step}.name`)}</h3>
                  <p>{t(`journey.steps.${step}.line`, names)}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="why-title" className={g.lilac}>
        <div className={`${g.wrap} ${styles.whyGrid}`}>
          <h2 id="why-title" className={g.title}>
            {t('why.title')}
          </h2>
          <GardenPiece id="tile-plaza" size={TILE} className={styles.sunflower} />
          <ul role="list" className={styles.pillars}>
            {PILLARS.map(pillar => (
              <li key={pillar}>
                <h3 className={g.subtitle}>{t(`why.${pillar}.title`)}</h3>
                <p>{t(`why.${pillar}.body`, names)}</p>
                {pillar === 'sovereign' && (
                  <p className={g.names}>{t('why.openness', getOpenSourceSummary())}</p>
                )}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="maker-title" className={g.forest}>
        <div className={`${g.wrap} ${g.split}`}>
          <div>
            <h2 id="maker-title" className={g.title}>
              {t('maker.title')}
            </h2>
            <p className={g.intro}>{t('maker.body', names)}</p>
            <ul
              aria-label={t('maker.servicesLabel')}
              role="list"
              className={`${g.labels} ${styles.services}`}
            >
              {MAKER_SERVICES.map(service => (
                <li key={service}>{t(`maker.services.${service}`)}</li>
              ))}
            </ul>
            <Link href={getLocalizedUrl('solutions.maker-node', locale)} className={g.button}>
              {t('maker.cta')}
            </Link>
          </div>
          <GardenTiles tiles={MAKER_TILES} className={`${g.cluster} ${styles.makerTiles}`} />
        </div>
      </section>

      <section aria-labelledby="final-title" className={g.gold}>
        <div className={g.wrap}>
          <header className={g.heading}>
            <h2 id="final-title" className={g.title}>
              {t('final.title')}
            </h2>
            <p className={g.intro}>{t('final.body')}</p>
          </header>
          <ul role="list" className={g.ways}>
            {paths.map(({ id, contactHref }) => (
              <li key={id}>
                <Link href={contactHref}>{t(`routes.${id}.intent`)}</Link>
              </li>
            ))}
          </ul>
          <BookingLauncher attribution={FINAL_BOOKING} target="_blank" className={g.textLink}>
            {t('final.booking')}
          </BookingLauncher>
        </div>
      </section>
    </div>
  );
}
