import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { BookingLauncher } from '@/components/booking/BookingLauncher';
import contact from '@/components/garden/contact.module.css';
import g from '@/components/garden/garden.module.css';
import { PageHead } from '@/components/garden/PageHead';
import { cardAttribution } from '@/lib/kalya-embed';
import { localizedAlternates } from '@/lib/seo';
import { DEFAULT_OG_IMAGE } from '@/lib/seo-urls';
import { TEAM_CARDS, cardCopy, findTeamCard } from '@/lib/team-cards';

export const dynamicParams = false;

export function generateStaticParams() {
  return TEAM_CARDS.map(card => ({ person: card.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; person: string }>;
}): Promise<Metadata> {
  const { locale, person } = await params;
  const card = findTeamCard(person);
  if (!card) return {};
  const title = `${card.name} · MADFAM`;
  const description = `${cardCopy(locale).description}: ${card.name}`;
  return {
    title,
    description,
    alternates: localizedAlternates(locale, `/c/${card.slug}`),
    openGraph: { title, description, type: 'profile', images: [DEFAULT_OG_IMAGE] },
    // A person's card is reached by QR, not by search.
    robots: { index: false, follow: true },
  };
}

export default async function TeamCardPage({
  params,
}: {
  params: Promise<{ locale: string; person: string }>;
}) {
  const { locale, person } = await params;
  const card = findTeamCard(person);
  if (!card) notFound();
  const t = cardCopy(locale);

  // The card in the garden block: the person's name as the page's title on the
  // gold ground of getting in touch, and their links as a list with rules. Gold
  // takes links, never the gold button.
  return (
    <div className={g.page}>
      <PageHead
        ground="gold"
        titleId="card-name"
        title={card.name}
        lead={card.title ?? 'Innovaciones MADFAM'}
        tile="tile-kiosk"
      >
        {card.title && <p>Innovaciones MADFAM</p>}

        <ul role="list" className={`${g.ways} ${contact.cardWays}`}>
          <li>
            <a href={`/c/${card.slug}.vcf`} download={`${card.slug}.vcf`}>
              {t.saveContact}
            </a>
          </li>
          <li>
            {/* Opens this teammate's own Kalya event type in-page; the href (bookingUrl) is the fallback. */}
            <BookingLauncher
              attribution={cardAttribution(card.slug)}
              eventType={card.bookingEventType}
              dialogTitle={t.bookTitle.replace('{name}', card.givenName)}
              dialogSubtitle={t.bookSubtitle}
            >
              {t.book}
            </BookingLauncher>
          </li>
          {card.linkedin && (
            <li>
              <a href={card.linkedin} rel="noopener">
                {t.linkedin}
              </a>
            </li>
          )}
          <li>
            <a href={`mailto:${card.email}`}>
              <span className={contact.wayText}>
                <span>{t.email}</span>
                <span className={contact.address}>{card.email}</span>
              </span>
            </a>
          </li>
        </ul>

        <div className={g.actions}>
          <a
            href={`/${locale}/c/${card.slug}/qr`}
            className={g.textLink}
            aria-label={`${t.present}: ${card.shortLink}`}
          >
            {card.shortLink}
          </a>
          <a href={`/${locale}`} className={g.textLink}>
            {t.site}
          </a>
        </div>
      </PageHead>
    </div>
  );
}
