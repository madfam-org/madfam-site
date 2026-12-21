import { getLocalizedUrl, type Locale } from '@madfam-site/i18n';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import g from '@/components/garden/garden.module.css';
import { GardenTiles, type PlacedTile } from '@/components/garden/GardenArt';
import m from '@/components/garden/maker.module.css';
import { PageHead } from '@/components/garden/PageHead';
import { getPlatformBySlug } from '@/lib/data/platforms';
import { siteLink } from '@/lib/ecosystem-links';

// ─── Static Data ──────────────────────────────────────────────────────────────

const SERVICES = ['printing', 'cnc', 'laser'] as const;

/** The three machines of the services, joined as on the home's Maker Node section. */
const SERVICE_TILES: PlacedTile[] = [
  { id: 'tile-printer', column: 0, row: 0 },
  { id: 'tile-mill', column: 1, row: 1 },
  { id: 'tile-laser', column: 2, row: 0 },
];

/** The steps in order; the list numbers them. */
const WORKFLOW_STEPS = [
  { key: 'design', platform: 'Yantra4D' },
  { key: 'quote', platform: 'Cotiza' },
  { key: 'fabricate', platform: 'Maker Node' },
  { key: 'track', platform: 'Pravara MES' },
] as const;

const ECOSYSTEM_CONNECTIONS = [
  { name: 'Yantra4D', descriptionKey: 'yantra4d' },
  { name: 'Cotiza', descriptionKey: 'cotiza' },
  { name: 'Pravara MES', descriptionKey: 'pravara' },
  { name: 'Enclii', descriptionKey: 'enclii' },
] as const;

// ─── Component ────────────────────────────────────────────────────────────────

// Quote requests go to Cotiza (the registry's quoting product), not the contact form.
const QUOTE_LINK = siteLink(
  getPlatformBySlug('cotiza-studio')?.externalUrl ?? 'https://cotiza.studio',
  'cta'
);

/** The Maker Node's page as a garden block: a server component, nothing in it runs in the browser. */
export function MakerNodePage() {
  const t = useTranslations('ecosystem.makerNodePage');
  const locale = useLocale() as Locale;
  const projectHref = `${getLocalizedUrl('contact', locale)}?intent=build-with-madfam`;

  return (
    <div className={g.page}>
      {/* ── 1. Head: the place's name hangs on the tile as its sign ───────── */}
      <PageHead
        ground="forest"
        titleId="hero-heading"
        title={t('hero.title')}
        lead={t('hero.subtitle')}
        tile="step-make"
        tileSign={t('hero.badge')}
      >
        <div className={g.actions}>
          <a href={QUOTE_LINK.href} target="_blank" rel={QUOTE_LINK.rel} className={g.button}>
            {t('cta.primary')}
          </a>
          <Link href={projectHref} className={g.textLink}>
            {t('cta.secondary')}
          </Link>
        </div>
      </PageHead>

      {/* ── 2. Services ───────────────────────────────────────────────────── */}
      <section aria-labelledby="services-heading" className={g.paper}>
        <div className={g.wrap}>
          <div className={`${g.split} ${m.servicesHead}`}>
            <h2 id="services-heading" className={g.title}>
              {t('services.title')}
            </h2>
            <GardenTiles tiles={SERVICE_TILES} className={`${g.cluster} ${m.machines}`} />
          </div>
          <ul role="list" className={`${g.ruledGrid} ${m.services}`}>
            {SERVICES.map(key => (
              <li key={key}>
                <h3 className={g.subtitle}>{t(`services.${key}.title`)}</h3>
                <p>{t(`services.${key}.description`)}</p>
                <p className={m.materials}>
                  <span className={g.names}>Materials</span>
                  <span>{t(`services.${key}.materials`)}</span>
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── 3. Integrated Workflow ────────────────────────────────────────── */}
      <section aria-labelledby="workflow-heading" className={g.forest}>
        <div className={g.wrap}>
          <header className={g.heading}>
            <h2 id="workflow-heading" className={g.title}>
              {t('workflow.title')}
            </h2>
            <p className={g.intro}>{t('workflow.subtitle')}</p>
          </header>
          <ol
            role="list"
            aria-label="Fabrication workflow pipeline"
            className={`${g.ruledGrid} ${m.steps}`}
          >
            {WORKFLOW_STEPS.map(({ key, platform }) => (
              <li key={key}>
                <h3 className={g.subtitle}>{t(`workflow.steps.${key}.title`)}</h3>
                <p>{t(`workflow.steps.${key}.description`)}</p>
                <p className={g.label}>{platform}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── 4. Ecosystem Integration ──────────────────────────────────────── */}
      <section aria-labelledby="ecosystem-heading" className={g.meadow}>
        <div className={g.wrap}>
          <header className={g.heading}>
            <h2 id="ecosystem-heading" className={g.title}>
              {t('ecosystem.title')}
            </h2>
            <p className={g.intro}>{t('ecosystem.subtitle')}</p>
          </header>

          <ul role="list" className={g.ruledGrid}>
            {ECOSYSTEM_CONNECTIONS.map(({ name }) => (
              <li key={name}>
                <h3 className={g.subtitle}>{name}</h3>
                <p>Connected via MADFAM ecosystem</p>
              </li>
            ))}
          </ul>

          {/* Ecosystem member benefit */}
          <div className={m.benefit}>
            <p className={g.label}>Ecosystem Member Benefit</p>
            <p>{t('ecosystem.memberBenefit')}</p>
            <Link href={getLocalizedUrl('ecosystem', locale)} className={g.arrowLink}>
              Join Ecosystem
            </Link>
          </div>
        </div>
      </section>

      {/* ── 5. The way out ────────────────────────────────────────────────── */}
      <section aria-labelledby="final-cta-heading" className={g.gold}>
        <div className={g.wrap}>
          <header className={g.heading}>
            <h2 id="final-cta-heading" className={g.title}>
              {t('cta.title')}
            </h2>
            <p className={g.intro}>{t('cta.subtitle')}</p>
          </header>
          <ul role="list" className={g.ways}>
            <li>
              <a href={QUOTE_LINK.href} target="_blank" rel={QUOTE_LINK.rel}>
                {t('cta.primary')}
              </a>
            </li>
            <li>
              <Link href={projectHref}>{t('cta.secondary')}</Link>
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
}
