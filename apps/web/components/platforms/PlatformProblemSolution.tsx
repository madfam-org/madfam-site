'use client';

import { useTranslations } from 'next-intl';
import g from '@/components/garden/garden.module.css';

interface PlatformProblemSolutionProps {
  i18nKey: string;
}

/** The challenge and the solution, side by side on the lilac ground. */
export function PlatformProblemSolution({ i18nKey }: PlatformProblemSolutionProps) {
  const t = useTranslations('platforms');

  return (
    <section
      data-section="problem-solution"
      className={g.lilac}
      aria-labelledby="problem-heading solution-heading"
    >
      <div className={`${g.wrap} ${g.items}`}>
        <div>
          <h2 id="problem-heading" className={g.title}>
            {t('shared.sections.problem')}
          </h2>
          <p>{t(`${i18nKey}.problem`)}</p>
        </div>

        <div>
          <h2 id="solution-heading" className={g.title}>
            {t('shared.sections.solution')}
          </h2>
          <p>{t(`${i18nKey}.solution`)}</p>
        </div>
      </div>
    </section>
  );
}
