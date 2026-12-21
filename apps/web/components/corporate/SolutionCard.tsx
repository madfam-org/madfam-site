import Link from 'next/link';
import { useTranslations } from 'next-intl';
import b from '@/components/garden/build.module.css';
import g from '@/components/garden/garden.module.css';
import { siteLink } from '@/lib/ecosystem-links';

interface SolutionCardProps {
  solution: {
    id: string;
    name: string;
    tagline: string;
    description: string;
    /** Accepted and not drawn, as before: the line under the name comes from the translations. */
    badge: string;
    /** Accepted and no longer drawn: the garden block has no per-item accent colour. */
    accent: 'green' | 'copper' | 'teal' | 'blue' | 'purple';
    capabilities: string[];
    products: Array<{
      name: string;
      url: string;
      comingSoon?: boolean;
    }>;
    externalUrl?: string;
    internalUrl?: string;
    comingSoon?: boolean;
  };
}

/**
 * One solution as an item of a list with rules: its name, its tagline and
 * text, its capabilities and products as plain lists, and its link. The list
 * around it draws the rule.
 */
export function SolutionCard({ solution }: SolutionCardProps) {
  const t = useTranslations();
  const href = `/solutions/${solution.id}`;

  return (
    <div className={b.item}>
      <h2 className={g.subtitle}>{solution.name}</h2>
      <p>{t('corporate.badges.byMadfam')}</p>

      {/* Coming soon, as a state */}
      {solution.comingSoon && <p className={g.status}>{t('common.comingSoon')}</p>}

      <p className={b.term}>{solution.tagline}</p>
      <p>{solution.description}</p>

      {/* Capabilities (omitted when a solution lists none) */}
      {solution.capabilities.length > 0 && (
        <div className={b.part}>
          <h3 className={b.partTitle}>{t('corporate.solutions.mainCapabilities')}</h3>
          <ul className={b.features}>
            {solution.capabilities.slice(0, 4).map((capability, index) => (
              <li key={index}>{capability}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Products (omitted when a solution lists none) */}
      {solution.products.length > 0 && (
        <div className={b.part}>
          <h3 className={b.partTitle}>{t('corporate.solutions.mainProducts')}</h3>
          <ul role="list" className={g.labels}>
            {solution.products.slice(0, 3).map((product, index) => (
              <li key={index}>
                {product.name}
                {product.comingSoon && ` ${t('common.comingSoonBrackets')}`}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className={g.actions}>
        {!solution.comingSoon && (solution.internalUrl || !solution.externalUrl) && (
          <Link href={solution.internalUrl || href} className={g.arrowLink}>
            {t('common.viewDetails')}
          </Link>
        )}

        {solution.externalUrl && !solution.comingSoon && (
          <Link
            href={siteLink(solution.externalUrl, 'cta').href}
            target="_blank"
            rel={siteLink(solution.externalUrl, 'cta').rel}
            className={g.arrowLink}
          >
            {solution.internalUrl ? 'Sitio web' : t('common.visitWebsite')}
          </Link>
        )}

        {/* In place of a link while the solution is not open yet; not a control. */}
        {solution.comingSoon && <p>{t('common.comingSoon')}</p>}
      </div>
    </div>
  );
}
