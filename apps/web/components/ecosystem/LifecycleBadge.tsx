'use client';

import { useTranslations } from 'next-intl';
import { Badge } from '@/components/corporate/Badge';
import { lifecycleLabelKey, type Platform } from '@/lib/data/platforms';

/**
 * A product's status, from the registry's lifecycle (ruling R59). Every card
 * that shows a product uses this, so a status is never typed and never differs
 * between two pages.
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
    <Badge variant="program" className={className}>
      <span className="sr-only">{t('shared.lifecycleName')}: </span>
      {t(lifecycleLabelKey({ lifecycle }))}
    </Badge>
  );
}
