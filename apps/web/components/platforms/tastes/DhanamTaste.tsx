'use client';

import { useState } from 'react';
import pv from '@/components/garden/previews.module.css';

const BUDGETS = [
  { label: 'Housing', pct: 60 },
  { label: 'Food', pct: 45 },
  { label: 'Transport', pct: 30 },
];

const CURRENCIES = ['MXN', 'USD', 'BRL'] as const;

/**
 * A drawing of Dhanam's phone dashboard, on a sign the width of a phone. The
 * currency tabs are the one thing a visitor can change: they switch the
 * projected savings. A client component for that reason only.
 */
export function DhanamTaste() {
  const [currency, setCurrency] = useState<(typeof CURRENCIES)[number]>('MXN');

  return (
    <div
      className={`${pv.preview} ${pv.narrow}`}
      // A group, not an image: its currency tabs are real controls.
      role="group"
      aria-label="Dhanam mobile dashboard mockup showing budget tracking and projections"
    >
      {/* Currency tabs */}
      <div className={`${pv.tabs} ${pv.tabsEven}`} role="tablist">
        {CURRENCIES.map(c => (
          <button
            key={c}
            role="tab"
            aria-selected={currency === c}
            onClick={() => setCurrency(c)}
            className={pv.tab}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Monthly Budget: flat bars, black inside a black outline */}
      <div className={pv.fill}>
        <h3 className={pv.heading}>Monthly Budget</h3>
        {BUDGETS.map(b => (
          <div key={b.label} className={pv.meter}>
            <div className={`${pv.row} ${pv.small}`}>
              <span>{b.label}</span>
              <span>{b.pct}%</span>
            </div>
            <div className={pv.track}>
              <div className={pv.bar} style={{ width: `${b.pct}%` }} />
            </div>
          </div>
        ))}
      </div>

      {/* Projection: one 3px black line over thin guides */}
      <div className={pv.fill}>
        <h3 className={pv.heading}>6-Month Projection</h3>
        <div className={pv.chart}>
          <div className={pv.guides} aria-hidden="true">
            {[0, 1, 2, 3].map(i => (
              <div key={i} />
            ))}
          </div>
          <svg
            viewBox="0 0 260 100"
            className={pv.curve}
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M0,80 C40,75 60,50 100,45 C140,40 160,25 200,20 C230,17 250,10 260,8"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        </div>
        {/* Month labels */}
        <div className={pv.months} aria-hidden="true">
          {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'].map(m => (
            <span key={m}>{m}</span>
          ))}
        </div>
      </div>

      {/* Balance: the screen's result, in the gold of the button */}
      <div className={pv.stack}>
        <span className={pv.small}>Projected savings</span>
        <p className={pv.amount}>
          <span className={pv.mark}>
            {currency === 'MXN' ? '$12,400' : currency === 'USD' ? '$720' : 'R$3,600'}
          </span>
        </p>
      </div>
    </div>
  );
}
