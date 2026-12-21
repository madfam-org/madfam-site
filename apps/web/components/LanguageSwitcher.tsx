'use client';

import { i18nConfig, type Locale } from '@madfam-site/i18n';
import { ChevronDown } from 'lucide-react';
import { useRouter, usePathname } from 'next/navigation';
import { useState, useRef, useEffect } from 'react';
import s from './shell.module.css';
import { translatePathname } from '@/lib/route-translations';

/** The bar shows the language in use by its code; the menu spells each one out. */
export function LanguageSwitcher() {
  const router = useRouter();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Detect locale from pathname
  const pathSegments = pathname.split('/').filter(Boolean);
  const locale =
    pathSegments[0] && i18nConfig.locales.includes(pathSegments[0] as Locale)
      ? pathSegments[0]
      : i18nConfig.defaultLocale;

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape' || !dropdownRef.current?.querySelector('ul')) return;
      setIsOpen(false);
      buttonRef.current?.focus();
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const switchLocale = (newLocale: string) => {
    // Use route translation utility to properly handle route translations
    const newPath = translatePathname(pathname, newLocale);

    router.push(newPath);
    setIsOpen(false);
  };

  const currentLocaleName =
    i18nConfig.localeNames[locale as keyof typeof i18nConfig.localeNames] || locale;

  return (
    <div className={s.item} ref={dropdownRef}>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={s.tool}
        aria-label={`Language switcher: ${currentLocaleName} (${locale.toUpperCase()})`}
        aria-expanded={isOpen}
      >
        <span aria-hidden="true">{locale.toUpperCase()}</span>
        <ChevronDown aria-hidden="true" className={s.chevron} />
      </button>

      {isOpen && (
        <div className={`${s.panel} ${s.panelEnd}`}>
          <ul role="list" className={s.panelLinks}>
            {i18nConfig.locales.map(loc => (
              <li key={loc}>
                <button
                  type="button"
                  onClick={() => switchLocale(loc)}
                  aria-current={locale === loc ? 'true' : undefined}
                  lang={loc}
                >
                  {i18nConfig.localeNames[loc as keyof typeof i18nConfig.localeNames]}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
