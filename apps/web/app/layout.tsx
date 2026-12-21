import { Metadata } from 'next';
import { headers } from 'next/headers';
import { DarkModeScript } from './dark-mode-script';
import { garden } from '@/components/garden/garden-fonts';
import { BrandThemeProvider } from '@/components/ui';
import { PLAUSIBLE_HOST } from '@/lib/plausible';
import {
  LOCALE_HEADER,
  SEO_DEFAULT_LOCALE,
  SEO_LOCALES,
  SITE_URL,
  type SeoLocale,
} from '@/lib/seo-urls';
import './globals.css';
import '@/components/garden/garden.css';

// The garden block's colours (`.garden`) and its two typefaces are set on the
// body, so the navigation bar, the footer, every page and anything rendered in
// a portal read the same ones. A page uses them through
// components/garden/garden.module.css; a page still in the earlier style is not
// changed by them.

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
  const plausibleHost = PLAUSIBLE_HOST;

  return (
    <html lang={lang} suppressHydrationWarning>
      <head>
        <DarkModeScript nonce={nonce} />
        {process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN && (
          <script
            defer
            data-domain={process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN}
            src={`${plausibleHost}/js/script.js`}
            nonce={nonce}
          />
        )}
        {process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN && (
          <script
            nonce={nonce}
            dangerouslySetInnerHTML={{
              __html:
                `window.__PLAUSIBLE_DOMAIN__="${process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN}";` +
                `window.__PLAUSIBLE_HOST__="${plausibleHost}";`,
            }}
          />
        )}
      </head>
      <body
        className={`garden ${garden} font-body antialiased bg-white dark:bg-obsidian text-obsidian dark:text-pearl transition-colors`}
      >
        <BrandThemeProvider defaultBrandMode="solarpunk-legacy" defaultColorMode="light">
          {children}
        </BrandThemeProvider>
      </body>
    </html>
  );
}
