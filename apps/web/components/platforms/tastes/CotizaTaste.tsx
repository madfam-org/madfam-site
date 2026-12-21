import g from '@/components/garden/garden.module.css';
import pv from '@/components/garden/previews.module.css';

const STEPS = [
  {
    label: 'Upload',
    icon: (
      <svg
        className={pv.iconSmall}
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m6.75 12l-3-3m0 0l-3 3m3-3v6m-1.5-15H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"
        />
      </svg>
    ),
    content: (
      <>
        <span className={`${g.label} ${pv.mono}`}>gear-bracket.stl</span>
        <p className={pv.small}>12.4 MB</p>
      </>
    ),
  },
  {
    label: 'Material',
    icon: (
      <svg
        className={pv.iconSmall}
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M21 7.5l-9-5.25L3 7.5m18 0l-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9"
        />
      </svg>
    ),
    content: (
      <>
        <span className={g.label}>PETG</span>
        <p className={pv.small}>PLA, ABS, Nylon</p>
      </>
    ),
  },
  {
    label: 'Process',
    icon: (
      <svg
        className={pv.iconSmall}
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M11.42 15.17l-5.1-3.06a1.5 1.5 0 010-2.58l5.1-3.06a1.5 1.5 0 011.58 0l5.1 3.06a1.5 1.5 0 010 2.58l-5.1 3.06a1.5 1.5 0 01-1.58 0z"
        />
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 22.5V15" />
      </svg>
    ),
    content: (
      <>
        <span className={g.label}>FDM 3D Printing</span>
        <p className={pv.small}>CNC, Laser</p>
      </>
    ),
  },
  {
    label: 'Price',
    icon: (
      <svg
        className={pv.iconSmall}
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
    ),
    content: (
      <>
        <span className={`${pv.mark} ${pv.amount}`}>$23.50</span>
        <span className={g.label}>Instant quote</span>
      </>
    ),
  },
];

/** A drawing of Cotiza's four steps, in order under rules, on a sign. Nothing in it moves or responds. */
export function CotizaTaste() {
  return (
    <div
      role="img"
      aria-label="Cotiza automated quoting flow: upload file, select material, choose process, receive instant price"
      className={pv.preview}
    >
      <ol role="list" className={`${g.ruledGrid} ${pv.steps}`}>
        {STEPS.map(step => (
          <li key={step.label}>
            <div className={pv.inline}>
              <span aria-hidden="true">{step.icon}</span>
              <span className={pv.heading}>{step.label}</span>
            </div>
            {step.content}
          </li>
        ))}
      </ol>
    </div>
  );
}
