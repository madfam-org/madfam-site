'use client';

import { ArrowUpRight as ArrowUpRightIcon } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { Badge } from './Badge';
import { siteLink } from '@/lib/ecosystem-links';
import { LifecycleBadge } from '@/components/ecosystem/LifecycleBadge';
import { SDGInlineBadge } from '@/components/SDGBadge';
import type { Platform } from '@/lib/data/platforms';

interface ProductCardProps {
  product: {
    name: string;
    description: string;
    audience: string;
    badge: string;
    lifecycle: Platform['lifecycle'];
    tiers?: string;
    primaryCta: {
      label: string;
      url: string;
      external?: boolean;
      comingSoon?: boolean;
    };
    secondaryCta: {
      label: string;
      url: string;
    };
    features: string[];
    sdgs?: string[];
  };
}

export function ProductCard({ product }: ProductCardProps) {
  const t = useTranslations();
  return (
    <div className="bg-white dark:bg-gray-900 border border-neutral-200 dark:border-gray-800 rounded-xl p-6 hover:border-neutral-300 dark:hover:border-gray-700 transition-colors">
      {/* Header */}
      <div className="mb-6">
        <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
          <h3 className="text-xl font-bold text-neutral-900 dark:text-white">{product.name}</h3>
          <div className="flex flex-wrap items-center gap-2">
            <LifecycleBadge lifecycle={product.lifecycle} />
            {product.tiers && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-leaf/10 text-forest dark:text-leaf border border-leaf/20">
                {product.tiers}
              </span>
            )}
            {product.sdgs && product.sdgs.length > 0 && (
              <SDGInlineBadge count={product.sdgs.length} />
            )}
            <Badge variant="by-madfam">{product.badge}</Badge>
          </div>
        </div>

        <p className="text-neutral-600 text-sm leading-relaxed mb-4 dark:text-neutral-400">
          {product.description}
        </p>

        <div className="bg-neutral-50 rounded-lg p-3 dark:bg-white/5">
          <p className="text-neutral-700 text-sm dark:text-neutral-300">
            <span className="font-medium">{t('corporate.products.idealFor')}</span>{' '}
            {product.audience}
          </p>
        </div>
      </div>

      {/* Features */}
      <div className="mb-6">
        <h4 className="font-semibold text-neutral-900 text-sm mb-3 dark:text-white">
          {t('corporate.products.mainFeatures')}
        </h4>
        <ul className="space-y-2">
          {product.features.map((feature, index) => (
            <li
              key={index}
              className="text-neutral-600 text-sm flex items-start gap-2 dark:text-neutral-400"
            >
              <span className="w-1.5 h-1.5 bg-blue-400 rounded-full mt-2 flex-shrink-0" />
              {feature}
            </li>
          ))}
        </ul>
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        {product.primaryCta.external ? (
          <Link
            href={siteLink(product.primaryCta.url, 'cta').href}
            target="_blank"
            rel={siteLink(product.primaryCta.url, 'cta').rel}
            className="flex-1 px-4 py-2 bg-neutral-900 text-white rounded-lg text-center text-sm font-medium hover:bg-neutral-800 transition-colors flex items-center justify-center gap-2 dark:bg-pearl dark:text-obsidian dark:hover:bg-white"
          >
            {product.primaryCta.label}
            <ArrowUpRightIcon className="w-4 h-4" />
          </Link>
        ) : (
          <Link
            href={product.primaryCta.url}
            className="flex-1 px-4 py-2 bg-neutral-900 text-white rounded-lg text-center text-sm font-medium hover:bg-neutral-800 transition-colors dark:bg-pearl dark:text-obsidian dark:hover:bg-white"
          >
            {product.primaryCta.label}
          </Link>
        )}

        <Link
          href={product.secondaryCta.url}
          className="px-4 py-2 border border-neutral-300 text-neutral-700 rounded-lg text-sm font-medium hover:bg-neutral-50 transition-colors dark:border-gray-700 dark:text-neutral-300 dark:hover:bg-white/5"
        >
          {product.secondaryCta.label}
        </Link>
      </div>
    </div>
  );
}
