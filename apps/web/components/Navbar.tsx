'use client';

import { getLocalizedUrl, type Locale } from '@madfam-site/i18n';
import { ChevronDown, Menu, X } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useTranslations, useLocale } from 'next-intl';
import {
  useState,
  useEffect,
  useCallback,
  useRef,
  type FocusEvent,
  type KeyboardEvent,
} from 'react';
import { DarkModeToggle } from './DarkModeToggle';
import { LanguageSwitcher } from './LanguageSwitcher';
import s from './shell.module.css';
import g from '@/components/garden/garden.module.css';
import { cn } from '@/components/ui/utils';
import { PLATFORMS, LAYERS, isComingSoon } from '@/lib/data/platforms';

interface NavItem {
  name: string;
  href?: string;
  dropdown?: DropdownSection[];
}

interface DropdownSection {
  title: string;
  items: { name: string; href: string }[];
}

/** Past this point the bar hides while the page scrolls down and returns when it scrolls up. */
const HIDE_AFTER = 300;
const SCROLL_STEP = 10;
/** A menu list longer than this is set in two columns, so the sign stays low. */
const LONG_LIST = 8;

/**
 * The navigation bar: a strip of the page ground with a black rule under it.
 * Its menus are signs that hang from it. Fixed to the top of the window.
 */
export function Navbar() {
  const t = useTranslations('common.nav');
  const locale = useLocale() as Locale;

  const [isHidden, setIsHidden] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const dropdownTimeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const triggers = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    let last = window.scrollY;
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const current = window.scrollY;
        if (current <= HIDE_AFTER) setIsHidden(false);
        else if (current - last > SCROLL_STEP) setIsHidden(true);
        else if (last - current > SCROLL_STEP) setIsHidden(false);
        last = current;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.cancelAnimationFrame(frame);
    };
  }, []);

  const primaryNavigation: NavItem[] = [
    {
      name: t('platforms') || 'Platforms',
      dropdown: LAYERS.map(layer => ({
        title: `${layer.key.charAt(0).toUpperCase()}${layer.key.slice(1)}`,
        items: PLATFORMS.filter(p => p.layer === layer.key).map(p => ({
          name: p.name + (isComingSoon(p) ? ' *' : ''),
          href: isComingSoon(p)
            ? getLocalizedUrl('products', locale)
            : p.hasDetailPage
              ? `/${locale}/platforms/${p.slug}`
              : p.externalUrl || getLocalizedUrl('products', locale),
        })),
      })),
    },
    {
      name: t('makerNode') || 'Maker Node',
      href: getLocalizedUrl('solutions.maker-node', locale),
    },
    {
      name: t('ecosystem') || 'Ecosystem',
      href: getLocalizedUrl('ecosystem', locale),
    },
    {
      name: t('company') || 'Company',
      dropdown: [
        {
          title: '',
          items: [
            { name: t('about') || 'About Us', href: getLocalizedUrl('about', locale) },
            { name: 'MADFAM Co-Labs', href: getLocalizedUrl('solutions.colabs', locale) },
            { name: t('impact') || 'Impact', href: getLocalizedUrl('impact', locale) },
            { name: t('careers') || 'Careers', href: getLocalizedUrl('careers', locale) },
            { name: t('contact') || 'Contact', href: getLocalizedUrl('contact', locale) },
          ],
        },
      ],
    },
  ];

  const handleDropdownEnter = useCallback((name: string) => {
    if (dropdownTimeout.current) clearTimeout(dropdownTimeout.current);
    setActiveDropdown(name);
  }, []);

  const handleDropdownLeave = useCallback(() => {
    dropdownTimeout.current = setTimeout(() => setActiveDropdown(null), 150);
  }, []);

  const handleDropdownKeyDown = useCallback(
    (event: KeyboardEvent, itemName: string) => {
      switch (event.key) {
        case 'Enter':
        case ' ':
          event.preventDefault();
          setActiveDropdown(prev => (prev === itemName ? null : itemName));
          break;
        case 'Escape':
          event.preventDefault();
          setActiveDropdown(null);
          break;
        case 'ArrowDown':
          event.preventDefault();
          if (activeDropdown !== itemName) setActiveDropdown(itemName);
          break;
        case 'ArrowUp':
          event.preventDefault();
          setActiveDropdown(null);
          break;
      }
    },
    [activeDropdown]
  );

  // Escape closes an open menu from anywhere inside it and hands focus back to its button.
  useEffect(() => {
    if (!activeDropdown) return;
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      triggers.current[activeDropdown]?.focus();
      setActiveDropdown(null);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [activeDropdown]);

  /** A menu closes when focus leaves it and its button. */
  const handleItemBlur = (event: FocusEvent<HTMLElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setActiveDropdown(null);
  };

  // Close the phone menu when the language changes.
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [locale]);

  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <nav className={cn(g.frame, g.paper, s.bar, isHidden && !mobileMenuOpen && s.barHidden)}>
      <div className={cn(g.wrap, s.barInner)}>
        <Link href={`/${locale}`} className={s.brand}>
          <Image
            src="/assets/brand/madfam-logo.svg"
            alt=""
            width={44}
            height={44}
            priority
            className={s.mark}
          />
          <span className={s.wordmark}>MADFAM</span>
        </Link>

        <div className={s.desk}>
          <ul role="list" className={s.links}>
            {primaryNavigation.map(item =>
              item.dropdown ? (
                <li
                  key={item.name}
                  className={s.item}
                  onMouseEnter={() => handleDropdownEnter(item.name)}
                  onMouseLeave={handleDropdownLeave}
                  onBlur={handleItemBlur}
                >
                  <button
                    type="button"
                    ref={node => {
                      triggers.current[item.name] = node;
                    }}
                    className={s.link}
                    onClick={() =>
                      setActiveDropdown(prev => (prev === item.name ? null : item.name))
                    }
                    onKeyDown={event => handleDropdownKeyDown(event, item.name)}
                    aria-expanded={activeDropdown === item.name}
                    aria-label={`${item.name} menu`}
                  >
                    {item.name}
                    <ChevronDown aria-hidden="true" className={s.chevron} />
                  </button>

                  {activeDropdown === item.name && (
                    <div className={cn(s.panel, item.dropdown.length > 1 && s.panelWide)}>
                      {item.dropdown.map(section => (
                        <div key={section.title}>
                          {section.title && <p className={s.panelTitle}>{section.title}</p>}
                          <ul
                            role="list"
                            className={cn(
                              s.panelLinks,
                              section.items.length > LONG_LIST && s.panelLong
                            )}
                          >
                            {section.items.map(subItem => (
                              <li key={subItem.name}>
                                <Link href={subItem.href} onClick={() => setActiveDropdown(null)}>
                                  {subItem.name}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  )}
                </li>
              ) : (
                <li key={item.name}>
                  <Link href={item.href || '#'} className={s.link}>
                    {item.name}
                  </Link>
                </li>
              )
            )}
          </ul>

          <div className={s.calls}>
            <div className={s.tools}>
              <LanguageSwitcher />
              <DarkModeToggle />
            </div>
            <Link href={getLocalizedUrl('products', locale)} className={cn(g.textLink, s.quiet)}>
              {t('explorePlatforms') || 'Explore Platforms'}
            </Link>
            <Link href={getLocalizedUrl('ecosystem', locale)} className={cn(g.button, g.buttonLow)}>
              {t('joinEcosystem') || 'Join the Ecosystem'}
            </Link>
          </div>
        </div>

        <button
          type="button"
          className={cn(s.tool, s.menuButton)}
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label={mobileMenuOpen ? t('closeMenu') : t('openMenu')}
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
      </div>

      {mobileMenuOpen && (
        <div className={cn(g.paper, s.sheet)}>
          <div className={cn(g.wrap, s.sheetInner)}>
            {primaryNavigation.map(item =>
              item.dropdown ? (
                <div key={item.name} className={s.sheetGroup}>
                  <p className={s.sheetTitle}>{item.name}</p>
                  {item.dropdown.map(section => (
                    <div key={section.title}>
                      {section.title && <p className={s.sheetSub}>{section.title}</p>}
                      <ul role="list" className={s.sheetLinks}>
                        {section.items.map(subItem => (
                          <li key={subItem.name}>
                            <Link href={subItem.href} onClick={closeMobileMenu}>
                              {subItem.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              ) : (
                <Link
                  key={item.name}
                  href={item.href || '#'}
                  className={s.sheetLink}
                  onClick={closeMobileMenu}
                >
                  {item.name}
                </Link>
              )
            )}

            <div className={s.sheetCalls}>
              <Link
                href={getLocalizedUrl('products', locale)}
                className={g.textLink}
                onClick={closeMobileMenu}
              >
                {t('explorePlatforms') || 'Explore Platforms'}
              </Link>
              <Link
                href={getLocalizedUrl('ecosystem', locale)}
                className={g.button}
                onClick={closeMobileMenu}
              >
                {t('joinEcosystem') || 'Join the Ecosystem'}
              </Link>
              <div className={s.sheetTools}>
                <LanguageSwitcher />
                <DarkModeToggle />
              </div>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}

// Export LuxuryNavbar as an alias for backward compatibility
export { Navbar as LuxuryNavbar };
