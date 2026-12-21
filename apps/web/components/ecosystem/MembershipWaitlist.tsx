// The Ecosystem Membership block — a waitlist, not a price card.
//
// Ruling R29 (coherence audit 2026-09-23): no membership price card, no
// monthly/annual toggle, no "Pro on all platforms" claim; keep a waitlist
// line. The membership exists in neither the registry nor Dhanam, so there is
// no price or entitlement to render (R9: prices only on the value-ladder
// surface, from the registry). Ruling MH-10 (2026-10-01): R29 overrides the
// deck §5.4 benefit list — the membership is one waitlist sentence, with no
// benefits, anywhere on the site.
//
// In the garden block it is not a card: a title, its sentence, one button and
// its note, under a rule. A server component: nothing here needs the browser.

import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { getLocalizedUrl, type Locale } from '@madfam-site/i18n';
import s from '@/components/garden/ecosystem.module.css';
import g from '@/components/garden/garden.module.css';

export function MembershipWaitlist() {
  const t = useTranslations('ecosystem.pricing');
  const locale = useLocale() as Locale;

  return (
    <div className={s.waitlist}>
      <h3 className={g.subtitle}>{t('membershipTitle')}</h3>
      <p>{t('subtitle')}</p>
      <Link
        href={`${getLocalizedUrl('contact', locale)}?intent=ecosystem-membership`}
        className={g.button}
      >
        {t('cta')}
      </Link>
      <p>{t('waitlistNote')}</p>
    </div>
  );
}
