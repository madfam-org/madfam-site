import g from './garden.module.css';

/**
 * What a page shows while it loads: the page ground with still bars where its
 * title and its first list will be. Nothing here moves by itself.
 */
export function GardenLoading() {
  return (
    <div className={g.page} aria-busy="true">
      <section className={g.paper}>
        <div className={g.wrap} aria-hidden="true">
          <div className={`${g.bar} ${g.barTitle}`} />
          <div className={`${g.bar} ${g.barLead}`} />
          <ul role="list" className={`${g.ruledGrid} ${g.bars}`}>
            {[0, 1, 2].map(item => (
              <li key={item}>
                <div className={`${g.bar} ${g.barName}`} />
                <div className={g.bar} />
                <div className={`${g.bar} ${g.barShort}`} />
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
