import Link from 'next/link';
import g from '@/components/garden/garden.module.css';
import { PageHead } from '@/components/garden/PageHead';

/**
 * The application-wide 404, for URLs that match no route at all.
 *
 * IT RENDERS INSIDE `app/layout.tsx`. That is the whole contract of the App
 * Router's root `not-found.tsx`, and it is what this file used to get wrong: it
 * returned its own `<html><body>` wrapper, so every 404 the site served came
 * back with an `<html>` inside an `<html>` and a `<body>` inside a `<body>`.
 * Only the root layout may emit those tags.
 *
 * There is no i18n here on purpose. This boundary sits ABOVE `app/[locale]`, so
 * no `NextIntlClientProvider` is mounted and there is no locale in the URL to
 * read one from — a `useTranslations` call here would throw. Localized 404s are
 * `app/[locale]/not-found.tsx`, which renders inside the locale layout with the
 * provider in scope.
 */
export default function NotFound() {
  return (
    <main className={g.page}>
      <PageHead
        ground="paper"
        titleId="not-found-title"
        title="Page Not Found"
        lead="The page you're looking for doesn't exist or has been moved."
        tile="tile-plaza"
        tileSign="404"
      >
        <Link href="/" className={g.button}>
          Return Home
        </Link>
      </PageHead>
    </main>
  );
}
