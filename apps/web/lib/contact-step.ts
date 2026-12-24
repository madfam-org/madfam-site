import { getLocalizedUrl, i18nConfig } from '@madfam-site/i18n';

/**
 * Whether a click on a link is the step «a contact button was pressed»
 * (`cta_click`, the first of the closed list in lib/visits.ts), and what the
 * step carries.
 *
 * A contact button is any link on this site that leads to this site's contact
 * page. The step carries where the link leads (`contact`) and, when the link
 * names the product the visitor was looking at, that product's slug. It never
 * carries the link's address, its text, or the page it was on: the counting
 * script already knows the page.
 */

const CONTACT_PATHS: ReadonlySet<string> = new Set(
  i18nConfig.locales.map(locale => getLocalizedUrl('contact', locale))
);
const SLUG = /^[a-z0-9][a-z0-9_-]{0,39}$/;

const withoutTrailingSlash = (path: string): string =>
  path.length > 1 ? path.replace(/\/+$/, '') : path;

export const isContactPath = (path: string): boolean =>
  CONTACT_PATHS.has(withoutTrailingSlash(path));

export type ContactStep = { target: 'contact'; product?: string };

/**
 * @param href        the link's address, as written or resolved
 * @param origin      this page's origin
 * @param currentPath this page's path
 * @returns the step's data, or null when the click is not that step
 */
export function contactStep(href: string, origin: string, currentPath: string): ContactStep | null {
  let url: URL;
  try {
    url = new URL(href, origin);
  } catch {
    return null;
  }
  if (url.origin !== origin || !isContactPath(url.pathname)) return null;
  // On the contact page, a link to the contact page is not a step towards it.
  if (isContactPath(currentPath)) return null;

  const product = url.searchParams.get('product');
  return product && SLUG.test(product) ? { target: 'contact', product } : { target: 'contact' };
}
