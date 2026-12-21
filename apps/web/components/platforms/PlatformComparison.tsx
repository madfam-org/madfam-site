'use client';

import { useTranslations } from 'next-intl';
import c from '@/components/garden/catalogue.module.css';
import g from '@/components/garden/garden.module.css';
import type { Ground } from '@/components/garden/PageHead';
import type { Platform } from '@/lib/data/platforms';

interface PlatformComparisonProps {
  platform: Platform;
  i18nKey: string;
  ground?: Ground;
}

/**
 * The comparison table. From 40rem it is a table with rules; on a phone the
 * same rows are a stacked list. The platform's own column (the second) is bold,
 * and its header carries the status hexagon: it is never marked by colour.
 */
export function PlatformComparison({ i18nKey, ground = 'paper' }: PlatformComparisonProps) {
  const t = useTranslations('platforms');

  const headers = t.raw(`${i18nKey}.comparison.headers`) as string[];
  const rows = t.raw(`${i18nKey}.comparison.rows`) as Record<string, string[]>;
  const rowEntries = Object.entries(rows);

  return (
    <section data-section="comparison" className={g[ground]} aria-labelledby="comparison-heading">
      <div className={g.wrap}>
        <h2 id="comparison-heading" className={`${g.title} ${g.heading}`}>
          {t(`${i18nKey}.comparison.title`)}
        </h2>

        {/* From 40rem: the table */}
        <div className={c.tableWrap}>
          <table className={c.table}>
            <thead>
              <tr>
                {headers.map((header, i) => (
                  <th key={i} scope="col" className={i === 1 ? c.own : undefined}>
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rowEntries.map(([key, values]) => (
                <tr key={key}>
                  {values.map((cell, i) =>
                    i === 0 ? (
                      <th key={i} scope="row">
                        {cell}
                      </th>
                    ) : (
                      <td key={i} className={i === 1 ? c.own : undefined}>
                        {cell}
                      </td>
                    )
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* On a phone: one item per row */}
        <ul role="list" className={`${g.ruled} ${c.stack}`}>
          {rowEntries.map(([key, values]) => (
            <li key={key}>
              <p className={g.names}>{values[0]}</p>
              <dl>
                {headers.slice(1).map((header, i) => (
                  <div key={i}>
                    <dt>{header}</dt>
                    <dd className={i === 0 ? c.own : undefined}>{values[i + 1]}</dd>
                  </div>
                ))}
              </dl>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
