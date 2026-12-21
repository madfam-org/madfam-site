import g from '@/components/garden/garden.module.css';
import pv from '@/components/garden/previews.module.css';

const MATERIALS = [
  { name: 'PLA', range: '$15 - 25', width: 50 },
  { name: 'PETG', range: '$20 - 35', width: 65 },
  { name: 'ABS', range: '$18 - 30', width: 58 },
  { name: 'Resin', range: '$35 - 70', width: 85 },
  { name: 'Nylon', range: '$40 - 80', width: 100 },
];

/** The figure the vendor count used to count up to; it is shown as it is. */
const VENDOR_COUNT = 1247;

/**
 * A drawing of Forge Sight's price index and vendor count, on one sign. The
 * bars are flat and the count is shown whole; nothing moves.
 */
export function ForgeSightTaste() {
  return (
    <div className={`${pv.preview} ${pv.parts} ${pv.partsWide}`}>
      {/* Bar chart */}
      <div className={pv.fill}>
        <div>
          <h3 className={pv.heading}>Material Price Index</h3>
          <p className={pv.small}>Per-kg pricing across tracked vendors (LATAM)</p>
        </div>

        <div className={pv.barChart}>
          {MATERIALS.map(mat => (
            <div key={mat.name} className={pv.barRow}>
              <span className={pv.heading}>{mat.name}</span>
              <div className={`${pv.track} ${pv.trackTall}`}>
                <div className={pv.bar} style={{ width: `${mat.width}%` }} />
              </div>
              <span className={`${pv.barValue} ${pv.small}`}>{mat.range}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Vendor count */}
      <div className={pv.stack}>
        <div
          className={pv.count}
          role="group"
          aria-label={`${VENDOR_COUNT.toLocaleString()} vendors tracked`}
        >
          {VENDOR_COUNT.toLocaleString()}
          <span>+</span>
        </div>
        <p>vendors tracked</p>
        <div className={pv.labelRow}>
          {['MX', 'CO', 'BR', 'AR', 'CL'].map(code => (
            <span key={code} className={`${g.label} ${pv.labelSmall}`}>
              {code}
            </span>
          ))}
        </div>
        <p className={pv.small}>Updated daily across 5 LATAM markets</p>
      </div>
    </div>
  );
}
