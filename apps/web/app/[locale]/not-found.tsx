import { getLocalizedUrl, type Locale } from '@madfam-site/i18n';
import type { Metadata } from 'next';
import Link from 'next/link';
import { getLocale, getTranslations } from 'next-intl/server';
import g from '@/components/garden/garden.module.css';
import { PageHead } from '@/components/garden/PageHead';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('notFound');
  return { title: `${t('title')} — MADFAM`, robots: { index: false, follow: true } };
}

/**
 * The localized 404. Rendered inside `app/[locale]/layout.tsx`, so it keeps the
 * site header and footer; its copy is the `notFound` block of the system bundle
 * (es/en/pt).
 */
export default async function NotFound() {
  const t = await getTranslations('notFound');
  const locale = (await getLocale()) as Locale;

  const links = [
    { href: getLocalizedUrl('products', locale), label: t('products') },
    { href: getLocalizedUrl('about', locale), label: t('about') },
    { href: getLocalizedUrl('contact', locale), label: t('contact') },
  ];

  return (
    <div className={g.page}>
      <PageHead
        ground="paper"
        titleId="not-found-title"
        title={t('title')}
        lead={t('description')}
        tile="tile-plaza"
        tileSign="404"
        tileSignHidden
      >
        <Link href={`/${locale}`} className={g.button}>
          {t('goHome')}
        </Link>
        <nav aria-label={t('helpfulLinks')}>
          <ul role="list" className={g.actions}>
            {links.map(link => (
              <li key={link.href}>
                <Link href={link.href} className={g.arrowLink}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </PageHead>
    </div>
  );
}
