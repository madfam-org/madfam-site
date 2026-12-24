import { Metadata } from 'next';
import { headers } from 'next/headers';
import { DarkModeScript } from './dark-mode-script';
import { garden } from '@/components/garden/garden-fonts';
import {
  LOCALE_HEADER,
  SEO_DEFAULT_LOCALE,
  SEO_LOCALES,
  SITE_URL,
  type SeoLocale,
} from '@/lib/seo-urls';
import {
  VISITS_BASE,
  VISITS_BEFORE_SEND,
  VISITS_HOOK,
  VISITS_HOSTS,
  VISITS_WEBSITE_ID,
} from '@/lib/visits';
import './globals.css';
import '@/components/garden/garden.css';

// The garden block's colours (`.garden`) and its two typefaces are set on the
// body, so the navigation bar, the footer, every page and anything rendered in
// a portal read the same ones. A page uses them through
// components/garden/garden.module.css.

export const metadata: Metadata = {
  // Resolves the file-based opengraph-image / twitter-image URLs.
  metadataBase: new URL(SITE_URL),
  icons: {
    icon: '/favicon.svg',
    shortcut: '/favicon.svg',
    apple: '/favicon.svg',
  },
};

export const viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#FFFFFF' },
    { media: '(prefers-color-scheme: dark)', color: '#130C20' },
  ],
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const headersList = await headers();
  const nonce = headersList.get('x-nonce') ?? undefined;
  // <html lang> from the locale next-intl resolved for this request (finding
  // C-021); routes outside [locale] (e.g. the root 404) fall back to es.
  const requestLocale = headersList.get(LOCALE_HEADER);
  const lang: SeoLocale = SEO_LOCALES.includes(requestLocale as SeoLocale)
    ? (requestLocale as SeoLocale)
    : SEO_DEFAULT_LOCALE;

  return (
    <html lang={lang} suppressHydrationWarning>
      <head>
        <DarkModeScript nonce={nonce} />
        {/* Visit counting: first-party, self-hosted, no cookie (lib/visits.ts). Both
            tags come from this origin and carry the nonce, so the policy names no
            other host. Off unless this build was given a website id. */}
        {VISITS_WEBSITE_ID && (
          <script nonce={nonce} dangerouslySetInnerHTML={{ __html: VISITS_HOOK }} />
        )}
        {VISITS_WEBSITE_ID && (
          <script
            defer
            src={`${VISITS_BASE}/script.js`}
            data-website-id={VISITS_WEBSITE_ID}
            data-domains={VISITS_HOSTS.join(',')}
            data-do-not-track="true"
            data-before-send={VISITS_BEFORE_SEND}
            nonce={nonce}
          />
        )}
      </head>
      <body className={`garden ${garden} antialiased`}>{children}</body>
    </html>
  );
}
