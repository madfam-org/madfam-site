import { useTranslations } from 'next-intl';
import g from '@/components/garden/garden.module.css';
import { lifecycleLabelKey, type Platform } from '@/lib/data/platforms';

/**
 * A product's status, from the registry's lifecycle (ruling R59): a hexagon and
 * the word, never colour alone. Every page that shows a product uses this, so a
 * status is never typed and never differs between two pages.
 */
export function LifecycleBadge({
  lifecycle,
  className,
}: {
  lifecycle: Platform['lifecycle'];
  className?: string;
}) {
  const t = useTranslations('platforms');

  return (
    <span className={className ? `${g.status} ${className}` : g.status}>
      <span className="sr-only">{t('shared.lifecycleName')}: </span>
      {t(lifecycleLabelKey({ lifecycle }))}
    </span>
  );
}
