import g from '@/components/garden/garden.module.css';
import pv from '@/components/garden/previews.module.css';

const FEATURES = [
  {
    title: 'EC/CONOCER Alignment',
    content: (
      <div className={pv.stack}>
        {[
          'Competency mapping complete',
          'Evaluation criteria defined',
          'Certification path ready',
        ].map(item => (
          <div key={item} className={`${g.status} ${pv.small}`}>
            <span>{item}</span>
          </div>
        ))}
      </div>
    ),
  },
  {
    title: 'DC-3 Certificates',
    content: (
      <div className={pv.stack}>
        <svg
          className={pv.icon}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"
          />
        </svg>
        <p className={pv.small}>DC-3 Template Preview</p>
      </div>
    ),
  },
  {
    title: 'Open Badges 3.0',
    content: (
      <div className={pv.stack}>
        <svg
          className={pv.icon}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M9 12.75L11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 01-1.043 3.296 3.745 3.745 0 01-3.296 1.043A3.745 3.745 0 0112 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 01-3.296-1.043 3.745 3.745 0 01-1.043-3.296A3.745 3.745 0 013 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 011.043-3.296 3.746 3.746 0 013.296-1.043A3.746 3.746 0 0112 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 013.296 1.043 3.746 3.746 0 011.043 3.296A3.745 3.745 0 0121 12z"
          />
        </svg>
      </div>
    ),
  },
];

/** A drawing of Avala's front page, on a sign. Nothing in it moves or responds. */
export function AvalaTaste() {
  return (
    <div
      role="img"
      aria-label="Avala competency-based training platform preview with feature highlights and a link to avala.studio"
      className={pv.preview}
    >
      {/* The product's name, its state and what it is */}
      <div className={pv.stack}>
        <div className={pv.inline}>
          <h3 className={pv.name}>Avala</h3>
          <span className={g.status}>Live</span>
        </div>
        <p>Competency-based training aligned with Mexican standards</p>
      </div>

      {/* Three features, in columns under rules */}
      <div className={`${g.ruledGrid} ${pv.features}`}>
        {FEATURES.map(feature => (
          <div key={feature.title}>
            <h4 className={pv.heading}>{feature.title}</h4>
            {feature.content}
          </div>
        ))}
      </div>

      {/* The product's front door, drawn: it is not a link */}
      <div className={pv.stack}>
        <div className={pv.mockButton}>Open Avala</div>
        <p className={pv.small}>Live at avala.studio</p>
      </div>
    </div>
  );
}
