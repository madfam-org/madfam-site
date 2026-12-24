'use client';

import { X } from 'lucide-react';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { useState, useEffect } from 'react';
import s from './shell.module.css';
import g from '@/components/garden/garden.module.css';

/**
 * Cookie notice. It states what the site actually does and asks for nothing.
 *
 * The site's own cookie policy (`/[locale]/cookies`, `cookies` namespace) lists
 * only strictly necessary cookies (the next-intl locale cookie and Cloudflare's
 * bot-management cookie) and preference storage (language, theme). Visits are
 * counted by self-hosted Umami, which sets no cookie and stores nothing in the
 * browser (ruling R41 as amended), and there are no marketing or advertising
 * cookies. So there is nothing to opt in to: no analytics or marketing toggle,
 * no "accept all", and no "by continuing you consent" wording (finding
 * M1-030). If the site ever adds a non-essential cookie, it needs a real
 * opt-in here first, and the policy page updated.
 *
 * This notice is also where the site says, at the point of contact, that
 * visits are counted and how to refuse it. `NOTICE_VERSION` changes whenever
 * that text does, so a returning visitor sees it once more.
 *
 * The dismissal is kept in localStorage under `NOTICE_KEY`. The legacy
 * `cookie-consent` entry, written by the previous banner, recorded "consent"
 * to analytics/marketing cookies that never existed; it is removed on load.
 */
const NOTICE_KEY = 'cookie-notice';
const NOTICE_VERSION = '2026-12-24';
const LEGACY_CONSENT_KEY = 'cookie-consent';

function readStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string | null): void {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
  } catch {
    // Storage blocked (private mode, site data disabled): the notice simply
    // shows again next visit. Nothing else depends on it.
  }
}

export function CookieConsent() {
  const t = useTranslations('cookies');
  const locale = useLocale();
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    writeStorage(LEGACY_CONSENT_KEY, null);
    if (readStorage(NOTICE_KEY) === NOTICE_VERSION) return;
    // Show after a short delay so it does not compete with first paint.
    const timer = window.setTimeout(() => setShowBanner(true), 1000);
    return () => window.clearTimeout(timer);
  }, []);

  const dismiss = () => {
    writeStorage(NOTICE_KEY, NOTICE_VERSION);
    setShowBanner(false);
  };

  if (!showBanner) return null;

  // One sign at the foot of the window: the notice asks for nothing, so it
  // does not cover the page. The full breakdown lives on the cookie policy.
  return (
    <div className={`${g.frame} ${s.notice}`} role="region" aria-label={t('banner.title')}>
      <div className={s.noticeSign}>
        <p>
          {t('banner.description')}{' '}
          {t.rich('footer.text', {
            cookies: chunks => <Link href={`/${locale}/cookies`}>{chunks}</Link>,
            privacy: chunks => <Link href={`/${locale}/privacy`}>{chunks}</Link>,
          })}
        </p>
        <div className={s.noticeActions}>
          <button type="button" onClick={dismiss} className={`${g.button} ${g.buttonLow}`}>
            {t('banner.dismiss')}
          </button>
          <button
            type="button"
            onClick={dismiss}
            className={s.tool}
            aria-label={t('banner.closeAriaLabel')}
          >
            <X aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
