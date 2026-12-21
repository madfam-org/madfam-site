import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { getLocalizedUrl, type Locale } from '@madfam-site/i18n';
import { MembershipWaitlist } from '@/components/ecosystem/MembershipWaitlist';
import { PlatformGrid } from '@/components/ecosystem/PlatformGrid';
import s from '@/components/garden/ecosystem.module.css';
import g from '@/components/garden/garden.module.css';
import { GardenTiles, type PlacedTile } from '@/components/garden/GardenArt';
import { PageHead } from '@/components/garden/PageHead';

// R29 (coherence audit 2026-09-23): the Free / Pro / Member comparison matrix
// that sat here advertised a membership that "unlocks Pro on all platforms".
// The membership has no registry or Dhanam entry, so the matrix, its values and
// the price card are gone; the page keeps a waitlist block.

// ─── FAQ Data ─────────────────────────────────────────────────────────────────

const FAQ_KEYS = ['q1', 'q2', 'q3', 'q4'] as const;

const MAKER_SERVICES = ['printing', 'cnc', 'laser', 'assembly'] as const;

/** The Maker Node's machines, as on the home. */
const MAKER_TILES: PlacedTile[] = [
  { id: 'tile-printer', column: 0, row: 0 },
  { id: 'tile-mill', column: 1, row: 1 },
  { id: 'tile-laser', column: 2, row: 0 },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function ChevronDownIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2.5}
      aria-hidden="true"
      focusable="false"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
  );
}

// ─── Component ────────────────────────────────────────────────────────────────

/**
 * The ecosystem page as a garden block. A server component: each question of
 * the FAQ opens with the browser's own disclosure (`details`), and the shared
 * name keeps one open at a time, so no script is needed.
 */
export function EcosystemPage() {
  const t = useTranslations('ecosystem');
  const locale = useLocale() as Locale;
  const membershipHref = `${getLocalizedUrl('contact', locale)}?intent=ecosystem-membership`;

  return (
    <div className={g.page}>
      {/* ── 1. Head ───────────────────────────────────────────────────────── */}
      <PageHead
        ground="meadow"
        titleId="ecosystem-hero-heading"
        title={t('hero.title')}
        lead={t('hero.subtitle')}
        tile="tile-greenhouse"
        tileSign={t('hero.badge')}
      >
        <div className={g.actions}>
          <Link href={membershipHref} className={g.button}>
            {t('hero.ctaPrimary')}
          </Link>
          <Link href={getLocalizedUrl('products', locale)} className={g.textLink}>
            {t('hero.ctaSecondary')}
          </Link>
        </div>
      </PageHead>

      {/* ── 2. Every platform ─────────────────────────────────────────────── */}
      <section
        data-section="platform-grid"
        aria-labelledby="platform-grid-heading"
        className={g.paper}
      >
        <div className={g.wrap}>
          <PlatformGrid title={t('platformGrid.title')} titleId="platform-grid-heading" />
        </div>
      </section>

      {/* ── 3. Membership waitlist ────────────────────────────────────────── */}
      <section data-section="pricing" aria-labelledby="pricing-heading" className={g.meadow}>
        <div className={`${g.wrap} ${g.split}`}>
          <div>
            <h2 id="pricing-heading" className={g.title}>
              {t('pricing.title')}
            </h2>
            <p className={g.intro}>{t('pricing.subtitle')}</p>
          </div>
          <MembershipWaitlist />
        </div>
      </section>

      {/* ── 4. Maker Node ─────────────────────────────────────────────────── */}
      <section data-section="maker-node" aria-labelledby="maker-node-heading" className={g.forest}>
        <div className={`${g.wrap} ${g.split}`}>
          <div className={s.makerText}>
            <h2 id="maker-node-heading" className={g.title}>
              {t('makerNode.title')}
            </h2>
            <p className={`${g.label} ${s.inlineLabel}`}>{t('makerNode.badge')}</p>
            <p className={g.intro}>{t('makerNode.description')}</p>
            <p>{t('makerNode.description2')}</p>

            <div className={s.soon} role="note" aria-label={t('makerNode.discountCalloutLabel')}>
              <p className={g.status}>{t('makerNode.discountHeadline')}</p>
              <p>{t('makerNode.discountBody')}</p>
            </div>

            <Link href={getLocalizedUrl('solutions.maker-node', locale)} className={g.button}>
              {t('makerNode.cta')}
            </Link>
          </div>

          <div className={s.makerArt}>
            <GardenTiles tiles={MAKER_TILES} className={g.cluster} />
            <ul
              role="list"
              aria-label={t('makerNode.servicesLabel')}
              className={`${g.ruledGrid} ${s.services}`}
            >
              {MAKER_SERVICES.map(key => (
                <li key={key}>
                  <h3 className={g.subtitle}>{t(`makerNode.services.${key}.name`)}</h3>
                  <p>{t(`makerNode.services.${key}.detail`)}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ── 5. FAQ ────────────────────────────────────────────────────────── */}
      <section data-section="faq" aria-labelledby="faq-heading" className={g.paper}>
        <div className={g.wrap}>
          <header className={g.heading}>
            <h2 id="faq-heading" className={g.title}>
              {t('faq.title')}
            </h2>
            <p className={g.intro}>{t('faq.subtitle')}</p>
          </header>

          <ul role="list" aria-label={t('faq.title')} className={`${g.ruled} ${s.faq}`}>
            {FAQ_KEYS.map(key => (
              <li key={key}>
                <details name="ecosystem-faq">
                  <summary id={`faq-item-${key}`} className={s.question}>
                    <span>{t(`faq.items.${key}.question`)}</span>
                    <ChevronDownIcon className={s.chevron} />
                  </summary>
                  <p id={`faq-panel-${key}`} className={s.answer}>
                    {t(`faq.items.${key}.answer`)}
                  </p>
                </details>
              </li>
            ))}
          </ul>

          {/* More questions nudge */}
          <p className={g.note}>
            {t('faq.moreQuestions')}{' '}
            <Link href={getLocalizedUrl('contact', locale)} className={g.inlineLink}>
              {t('faq.contactLink')}
            </Link>
          </p>
        </div>
      </section>

      {/* ── 6. The way out ────────────────────────────────────────────────── */}
      <section data-section="final-cta" aria-labelledby="final-cta-heading" className={g.gold}>
        <div className={g.wrap}>
          <header className={g.heading}>
            <h2 id="final-cta-heading" className={g.title}>
              {t('cta.title')}
            </h2>
            <p className={g.intro}>{t('cta.subtitle')}</p>
          </header>
          <ul role="list" className={g.ways}>
            <li>
              <Link href={membershipHref}>{t('cta.primaryButton')}</Link>
            </li>
            <li>
              <Link href={getLocalizedUrl('products', locale)}>{t('cta.secondaryButton')}</Link>
            </li>
          </ul>
          <p>{t('cta.disclaimer')}</p>
        </div>
      </section>
    </div>
  );
}
