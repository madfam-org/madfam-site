'use client';

import { useState } from 'react';
import g from '@/components/garden/garden.module.css';
import pv from '@/components/garden/previews.module.css';

const DESIGNS = [
  { name: 'Hex Vase', creator: 'maria_3d', downloads: 1240 },
  { name: 'Lattice Shelf', creator: 'taller_mx', downloads: 890 },
  { name: 'Gear Box', creator: 'fab_studio', downloads: 2100 },
  { name: 'Wave Lamp', creator: 'luz_lab', downloads: 670 },
  { name: 'Snap Joint', creator: 'open_mech', downloads: 1560 },
  { name: 'Tile Module', creator: 'parametrik', downloads: 430 },
];

const PARAMS = [
  { label: 'Height', min: 20, max: 200, unit: 'mm', initial: 120 },
  { label: 'Width', min: 10, max: 150, unit: 'mm', initial: 80 },
  { label: 'Wall Thickness', min: 0.4, max: 4, unit: 'mm', initial: 1.6 },
];

/**
 * A drawing of Yantra4D's gallery beside its parameter sliders, on one sign.
 * The sliders are the one thing a visitor can change: they move the values
 * shown. A client component for that reason only.
 */
export function Yantra4DTaste() {
  const [params, setParams] = useState(PARAMS.map(p => p.initial));

  function handleSlider(index: number, value: number) {
    setParams(prev => {
      const next = [...prev];
      next[index] = value;
      return next;
    });
  }

  return (
    <div className={`${pv.preview} ${pv.parts} ${pv.partsWide}`}>
      {/* Design gallery: each design's shape in black line, under a rule */}
      <div>
        <div className={pv.gallery}>
          {DESIGNS.map(d => (
            <div key={d.name}>
              <svg
                className={pv.drawing}
                viewBox="0 0 120 80"
                fill="none"
                stroke="currentColor"
                strokeWidth={3}
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="38" y="18" width="44" height="44" rx="6" transform="rotate(45 60 40)" />
                <circle cx="60" cy="40" r="12" />
              </svg>
              <p className={pv.heading}>{d.name}</p>
              <p className={pv.small}>by {d.creator}</p>
              <p className={pv.small}>{d.downloads.toLocaleString()} downloads</p>
            </div>
          ))}
        </div>
      </div>

      {/* Parameter sliders */}
      <div className={pv.fill}>
        <div>
          <h3 className={pv.heading}>Customize</h3>
          <p className={pv.small}>Adjust parameters to generate your variant</p>
        </div>

        {PARAMS.map((p, i) => (
          <div key={p.label}>
            <div className={pv.row}>
              <label htmlFor={`param-${i}`} className={pv.heading}>
                {p.label}
              </label>
              <span className={pv.heading}>
                {params[i]}
                <span className={pv.unit}>{p.unit}</span>
              </span>
            </div>
            <input
              id={`param-${i}`}
              type="range"
              min={p.min}
              max={p.max}
              step={p.max <= 4 ? 0.1 : 1}
              value={params[i]}
              onChange={e => handleSlider(i, parseFloat(e.target.value))}
              className={pv.slider}
            />
            <div className={`${pv.row} ${pv.small}`}>
              <span>
                {p.min}
                {p.unit}
              </span>
              <span>
                {p.max}
                {p.unit}
              </span>
            </div>
          </div>
        ))}

        <button
          type="button"
          className={`${g.button} ${pv.wide}`}
          onClick={() => {}}
          aria-label="Export STL (mockup, no action)"
        >
          Export STL
        </button>
        <p className={pv.small}>Preview only -- full export on the platform</p>
      </div>
    </div>
  );
}
