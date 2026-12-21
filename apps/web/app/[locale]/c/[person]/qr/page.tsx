import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import contact from '@/components/garden/contact.module.css';
import g from '@/components/garden/garden.module.css';
import { localizedAlternates } from '@/lib/seo';
import { TEAM_CARDS, appName, cardCopy, findTeamCard, qrSrc } from '@/lib/team-cards';

export const dynamicParams = false;

export function generateStaticParams() {
  return TEAM_CARDS.map(card => ({ person: card.slug }));
}

/**
 * Presenter mode: the teammate's own phone shows this to the person in front of
 * them. It is also the installable home-screen app (manifest + Apple meta live
 * here, not on the card, so a visitor who saves the card does not get someone
 * else's QR). The app opens madfam.io directly, so presenting never logs a
 * marca scan; only the visitor's scan of the QR does.
 */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; person: string }>;
}): Promise<Metadata> {
  const { locale, person } = await params;
  const card = findTeamCard(person);
  if (!card) return {};
  return {
    title: `${card.name} · MADFAM`,
    alternates: localizedAlternates(locale, `/c/${card.slug}/qr`),
    robots: { index: false, follow: false },
    manifest: `/c/${card.slug}/manifest.webmanifest`,
    icons: { icon: '/favicon.svg', apple: '/c/icons/apple-touch-icon.png' },
    appleWebApp: { capable: true, title: appName(card), statusBarStyle: 'black-translucent' },
  };
}

export default async function TeamCardPresenterPage({
  params,
}: {
  params: Promise<{ locale: string; person: string }>;
}) {
  const { locale, person } = await params;
  const card = findTeamCard(person);
  if (!card) notFound();
  const t = cardCopy(locale);

  return (
    <div className={g.page}>
      {/* Covers the site chrome (navbar z-50): presenting is a full-screen moment. */}
      <section aria-labelledby="card-name" className={`${g.gold} ${contact.present}`}>
        <div className={contact.brand}>
          {/* eslint-disable-next-line @next/next/no-img-element -- static brand SVG */}
          <img
            src="/assets/brand/madfam-logo.svg"
            alt=""
            width={36}
            height={36}
            className={contact.brandMark}
          />
          <span>MADFAM</span>
        </div>

        <div className={contact.qrSign}>
          {/* eslint-disable-next-line @next/next/no-img-element -- crisp static QR SVG; next/image would rasterise it */}
          <img
            src={qrSrc(card)}
            alt={card.shortLink}
            width={320}
            height={320}
            className={contact.qr}
          />
        </div>

        <h1 id="card-name" className={contact.presentName}>
          {card.name}
        </h1>
        <p className={contact.presentTitle}>
          {card.title ? `${card.title} · MADFAM` : 'Innovaciones MADFAM'}
        </p>

        <span className={`${g.label} ${contact.shortLink}`}>{card.shortLink}</span>
        <p className={contact.scanHint}>{t.scanHint}</p>

        <a href={`/${locale}/c/${card.slug}`} className={`${g.textLink} ${contact.presentLink}`}>
          {t.viewCard}
        </a>
      </section>
    </div>
  );
}
