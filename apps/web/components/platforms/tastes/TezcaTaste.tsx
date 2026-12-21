import g from '@/components/garden/garden.module.css';
import pv from '@/components/garden/previews.module.css';

const RESULTS = [
  {
    id: 'NOM-001-STPS-2008',
    description: 'Buildings, premises and areas in work centers',
    badge: 'STPS',
  },
  {
    id: 'NOM-035-STPS-2018',
    description: 'Psychosocial risk factors at work',
    badge: 'STPS',
  },
  {
    id: 'Ley Federal del Trabajo',
    description: 'Federal Labor Law',
    badge: 'Congress',
  },
];

const FORMATS = ['PDF', 'DOCX', 'JSON'];

/**
 * A drawing of a search in Tezca, on a sign: the search field, then the
 * results between rules. Nothing in it moves or responds.
 */
export function TezcaTaste() {
  return (
    <div
      role="img"
      aria-label="Tezca regulatory search interface showing search results for Mexican laws and norms"
      className={pv.preview}
    >
      {/* Search field, drawn */}
      <div className={pv.field}>
        <svg
          className={pv.iconSmall}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2.5}
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>
        <span>Search Mexican laws and norms...</span>
      </div>

      {/* Results */}
      <div className={g.ruled}>
        {RESULTS.map(result => (
          <div key={result.id} className={pv.fill}>
            <div className={pv.row}>
              <h4 className={pv.heading}>{result.id}</h4>
              <span className={`${g.label} ${pv.labelSmall}`}>{result.badge}</span>
            </div>
            <p className={pv.small}>{result.description}</p>
            <div className={pv.labelRow}>
              {FORMATS.map(fmt => (
                <span key={fmt} className={`${g.label} ${pv.labelSmall}`}>
                  {fmt}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* A corpus-size counter used to sit here. It was hand-set and wrong;
          the ecosystem registry carries no such number, so nothing is
          published until it does (R11, 2026-09-04 coherence programme). */}
    </div>
  );
}
