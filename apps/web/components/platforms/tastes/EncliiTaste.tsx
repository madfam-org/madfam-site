import pv from '@/components/garden/previews.module.css';

// R13/R9 (C-005): the "monthly cost for a 12-developer team" price comparison
// that sat beside this terminal is gone — no hand-typed prices off the
// value-ladder surface, and no infrastructure cost line on public pages.
const DEPLOY_STEPS = [
  '$ enclii deploy --prod',
  'Building container...',
  'Pushing image (23 MB)...',
  'Deploying to production...',
  'Health check passed',
  'Live at https://app.example.com',
];

/**
 * A drawing of a deploy in Enclii's terminal: black monospace text on a sign.
 * Every line is shown at once; nothing types itself or blinks.
 */
export function EncliiTaste() {
  return (
    <div
      className={`${pv.preview} ${pv.medium}`}
      role="img"
      aria-label="Animated deploy terminal showing Enclii deployment steps"
    >
      <p className={`${pv.code} ${pv.windowTitle}`}>terminal</p>
      <div className={pv.code}>
        {DEPLOY_STEPS.map((step, i) => (
          <div key={step}>
            {i === DEPLOY_STEPS.length - 1 ? (
              // The deploy's result, in the gold of the button.
              <span className={pv.mark}>
                <span aria-hidden="true">&#10003; </span>
                {step}
              </span>
            ) : (
              step
            )}
          </div>
        ))}
        <div className={pv.cursorLine}>_</div>
      </div>
    </div>
  );
}
