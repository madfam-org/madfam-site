'use client';

// "Encuentra tu escalón" — the public self-selector.
// Mirrors the AssessmentClient pattern (question ids + mapped options → a scored
// recommendation → CTAs). Two questions map a visitor to a band + a size, then
// the pure `recommendRung` engine (lib/data/value-ladder) returns the smallest
// rung that does the job, its price STATE, and the two CTAs. Honesty rule: the
// rung above is offered as an option, never a default.
//
// The price shown here is whatever the registry states (ruling R9). Today the
// registry ratifies no price for any tier, so this renders the pending sentence.
// It never renders a number this component made up, and never «TBD».

import { useState } from 'react';
import g from '@/components/garden/garden.module.css';
import ladder from '@/components/garden/ladder.module.css';
import {
  recommendRung,
  LADDER_DISCOVERY_CALL_URL,
  NEED_OPTIONS,
  SIZE_OPTIONS,
  type NeedId,
  type SizeId,
  type BandId,
  type TierPricing,
} from '@/lib/data/value-ladder';
import { outboundRel } from '@/lib/ecosystem-links';

export interface ValueLadderSelectorStrings {
  eyebrow: string;
  title: string;
  subtitle: string;
  step: string; // "Paso {current} de {total}" — {current}/{total} substituted client-side
  needQuestion: string;
  sizeQuestion: string;
  needs: Record<NeedId, string>;
  sizes: Record<SizeId, string>;
  bands: Record<BandId, string>;
  bandTaglines: Record<BandId, string>;
  /** Wording for a tier the registry has not priced. */
  pricePending: string;
  resultHeading: string;
  resultRecommended: string; // "Te recomendamos"
  grantsLabel: string;
  bands_grants: Record<BandId, string>;
  upsellLabel: string; // "¿Necesitas más? Sube un escalón:"
  ctaSelfServe: string;
  ctaDiscoveryCall: string;
  ctaExplore: string; // secondary link to the full ladder
  restart: string;
  back: string;
}

interface ValueLadderSelectorProps {
  strings: ValueLadderSelectorStrings;
  /** Anchor id of the full ladder section, for the "explore" secondary CTA. */
  ladderAnchor: string;
}

type Stage = 'need' | 'size' | 'result';

export function ValueLadderSelector({ strings, ladderAnchor }: ValueLadderSelectorProps) {
  const [stage, setStage] = useState<Stage>('need');
  const [need, setNeed] = useState<NeedId | null>(null);
  const [size, setSize] = useState<SizeId | null>(null);

  const formatStep = (current: number) =>
    strings.step.replace('{current}', String(current)).replace('{total}', '2');

  const reset = () => {
    setStage('need');
    setNeed(null);
    setSize(null);
  };

  // ── Stage: need ────────────────────────────────────────────────────────────
  if (stage === 'need') {
    return (
      <div className={ladder.selector}>
        <SelectorProgress label={formatStep(1)} percent={0} />
        <fieldset>
          <legend className={ladder.question}>{strings.needQuestion}</legend>
          <div className={g.choices}>
            {NEED_OPTIONS.map(opt => (
              <button
                key={opt.id}
                type="button"
                className={g.choice}
                onClick={() => {
                  setNeed(opt.id);
                  setStage('size');
                }}
              >
                {strings.needs[opt.id]}
              </button>
            ))}
          </div>
        </fieldset>
      </div>
    );
  }

  // ── Stage: size ────────────────────────────────────────────────────────────
  if (stage === 'size' && need) {
    return (
      <div className={ladder.selector}>
        <SelectorProgress label={formatStep(2)} percent={50} />
        <fieldset>
          <legend className={ladder.question}>{strings.sizeQuestion}</legend>
          <div className={g.choices}>
            {SIZE_OPTIONS.map(sz => (
              <button
                key={sz}
                type="button"
                className={g.choice}
                onClick={() => {
                  setSize(sz);
                  setStage('result');
                }}
              >
                {strings.sizes[sz]}
              </button>
            ))}
          </div>
        </fieldset>
        <button type="button" className={g.textLink} onClick={() => setStage('need')}>
          ← {strings.back}
        </button>
      </div>
    );
  }

  // ── Stage: result ──────────────────────────────────────────────────────────
  if (stage === 'result' && need && size) {
    const rec = recommendRung(need, size);
    // `rec.href` is the product's own front door on a self-serve rung (ruling
    // CX-1); on every other rung it is the discovery call rendered below.
    const showSelfServe = rec.motion === 'self-serve';
    const selfServeHref = showSelfServe ? rec.href : undefined;

    // The result is a title, its lines and its links. The section's one gold
    // button is the main action: the self-serve link when there is one,
    // otherwise the discovery call.
    return (
      <div className={ladder.selector}>
        <h3 className={g.subtitle}>
          {strings.resultRecommended} {strings.bands[rec.band]}
        </h3>
        <p>{strings.bandTaglines[rec.band]}</p>

        <p className={ladder.price}>{renderPricing(rec.pricing, strings.pricePending)}</p>

        <div>
          <p className={g.names}>{strings.grantsLabel}</p>
          <p>{strings.bands_grants[rec.band]}</p>
        </div>

        {/* CTAs */}
        <div className={g.actions}>
          {showSelfServe && selfServeHref && (
            <a
              href={selfServeHref}
              target="_blank"
              rel={outboundRel(selfServeHref)}
              className={g.button}
            >
              {strings.ctaSelfServe}
            </a>
          )}
          <a
            href={LADDER_DISCOVERY_CALL_URL}
            target="_blank"
            rel={outboundRel(LADDER_DISCOVERY_CALL_URL)}
            className={showSelfServe ? g.textLink : g.button}
          >
            {strings.ctaDiscoveryCall}
          </a>
        </div>

        {/* Upsell — an option, never a default (honesty rule §3.4) */}
        {rec.upsellBand && (
          <div className={ladder.upsell}>
            <p>{strings.upsellLabel}</p>
            <a href={`#${ladderAnchor}`} className={g.textLink}>
              {strings.bands[rec.upsellBand]} — {strings.bandTaglines[rec.upsellBand]}
            </a>
          </div>
        )}

        <div className={g.actions}>
          <button type="button" className={g.textLink} onClick={reset}>
            ↺ {strings.restart}
          </button>
          <a href={`#${ladderAnchor}`} className={g.textLink}>
            {strings.ctaExplore} →
          </a>
        </div>
      </div>
    );
  }

  return null;
}

/**
 * A price the registry states, or the pending sentence. There is no third
 * branch: this component has no number of its own to fall back to.
 */
function renderPricing(pricing: TierPricing, pending: string): string {
  if (pricing.state === 'pending') return pending;
  return `${new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: pricing.currency,
    maximumFractionDigits: 0,
  }).format(pricing.amount)}`;
}

function SelectorProgress({ label, percent }: { label: string; percent: number }) {
  return (
    <div className={ladder.progress}>
      <span>{label}</span>
      <div
        className={ladder.track}
        role="progressbar"
        aria-label={label}
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className={ladder.fill} style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}
